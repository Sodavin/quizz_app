<?php

namespace App\Services;

use App\Enums\AttemptStatus;
use App\Enums\QuizStatus;
use App\Models\AttemptAnswer;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class QuizAttemptService
{
    public const GUEST_TOKEN_SESSION_KEY = 'quiz_guest_token';

    public function getOrCreateGuestToken(Request $request): string
    {
        $token = $request->session()->get(self::GUEST_TOKEN_SESSION_KEY);

        if (! is_string($token) || $token === '') {
            $token = Str::random(40);
            $request->session()->put(self::GUEST_TOKEN_SESSION_KEY, $token);
        }

        return $token;
    }

    public function getGuestToken(Request $request): ?string
    {
        $token = $request->session()->get(self::GUEST_TOKEN_SESSION_KEY);

        return is_string($token) && $token !== '' ? $token : null;
    }

    public function canAccessAttempt(QuizAttempt $attempt, ?User $user, Request $request): bool
    {
        if ($user !== null && $attempt->user_id === $user->id) {
            return true;
        }

        if ($attempt->user_id === null && $attempt->guest_token !== null) {
            $sessionToken = $this->getGuestToken($request);

            return $sessionToken !== null && hash_equals($attempt->guest_token, $sessionToken);
        }

        return false;
    }

    public function findActiveAttempt(Quiz $quiz, ?User $user, Request $request): ?QuizAttempt
    {
        $query = QuizAttempt::query()
            ->where('quiz_id', $quiz->id)
            ->where('status', AttemptStatus::InProgress);

        if ($user !== null) {
            $query->where('user_id', $user->id);
        } else {
            $guestToken = $this->getGuestToken($request);

            if ($guestToken === null) {
                return null;
            }

            $query->where('guest_token', $guestToken);
        }

        /** @var QuizAttempt|null $attempt */
        $attempt = $query->latest('id')->first();

        if ($attempt !== null && $attempt->hasExpired()) {
            $this->submitAttempt($attempt, [], true);

            return null;
        }

        return $attempt;
    }

    public function startAttempt(Quiz $quiz, ?User $user, ?string $guestName, Request $request): QuizAttempt
    {
        if ($quiz->status !== QuizStatus::Published) {
            abort(403, 'This quiz is not available.');
        }

        if ($user === null && ! $quiz->allow_guest) {
            abort(403, 'Please sign in to take this quiz.');
        }

        $quiz->loadMissing('questions');

        if ($quiz->questions->isEmpty()) {
            throw ValidationException::withMessages([
                'quiz' => 'This quiz does not have any questions yet.',
            ]);
        }

        $existing = $this->findActiveAttempt($quiz, $user, $request);
        if ($existing !== null) {
            return $existing;
        }

        if ($user !== null && $quiz->max_attempts !== null) {
            $completedCount = QuizAttempt::query()
                ->where('quiz_id', $quiz->id)
                ->where('user_id', $user->id)
                ->whereIn('status', [AttemptStatus::Completed, AttemptStatus::TimedOut])
                ->count();

            if ($completedCount >= $quiz->max_attempts) {
                throw ValidationException::withMessages([
                    'quiz' => "You have reached the maximum of {$quiz->max_attempts} attempt(s) for this quiz.",
                ]);
            }
        }

        $questionIds = $quiz->questions->pluck('id')->values()->all();
        if ($quiz->shuffle_questions) {
            shuffle($questionIds);
        }

        $guestToken = $user === null ? $this->getOrCreateGuestToken($request) : null;
        $maxScore = (int) $quiz->questions->sum('points');
        $startedAt = now();
        $expiresAt = $quiz->time_limit_minutes !== null
            ? $startedAt->copy()->addMinutes($quiz->time_limit_minutes)
            : null;

        return QuizAttempt::create([
            'uuid' => (string) Str::uuid(),
            'quiz_id' => $quiz->id,
            'user_id' => $user?->id,
            'guest_name' => $user === null ? ($guestName !== null && trim($guestName) !== '' ? trim($guestName) : 'Guest Player') : null,
            'guest_token' => $guestToken,
            'status' => AttemptStatus::InProgress,
            'question_order' => $questionIds,
            'max_score' => $maxScore,
            'started_at' => $startedAt,
            'expires_at' => $expiresAt,
        ]);
    }

    /**
     * @param  array<int|string, array<int, int|string>>  $answersMap
     */
    public function saveProgress(QuizAttempt $attempt, array $answersMap): void
    {
        if ($attempt->isFinished()) {
            return;
        }

        $attempt->loadMissing('quiz.questions.options');
        $questionsById = $attempt->quiz->questions->keyBy('id');

        DB::transaction(function () use ($attempt, $answersMap, $questionsById): void {
            foreach ($answersMap as $questionId => $optionIds) {
                $question = $questionsById->get((int) $questionId);

                if ($question === null) {
                    continue;
                }

                $validOptionIds = $question->options->pluck('id')->all();
                $selectedIds = collect($optionIds)
                    ->map(fn ($id) => (int) $id)
                    ->filter(fn (int $id) => in_array($id, $validOptionIds, true))
                    ->unique()
                    ->values()
                    ->all();

                AttemptAnswer::updateOrCreate(
                    [
                        'quiz_attempt_id' => $attempt->id,
                        'question_id' => $question->id,
                    ],
                    [
                        'selected_option_ids' => $selectedIds,
                    ],
                );
            }
        });
    }

    /**
     * @param  array<int|string, array<int, int|string>>  $answersMap
     */
    public function submitAttempt(QuizAttempt $attempt, array $answersMap, bool $timedOut = false): QuizAttempt
    {
        if ($attempt->isFinished()) {
            return $attempt;
        }

        $attempt->loadMissing(['quiz.questions.options', 'answers']);

        if ($answersMap !== []) {
            $this->saveProgress($attempt, $answersMap);
            $attempt->load('answers');
        }

        return DB::transaction(function () use ($attempt, $timedOut): QuizAttempt {
            $savedAnswers = $attempt->answers->keyBy('question_id');
            $totalScore = 0;
            $maxScore = 0;

            /** @var Question $question */
            foreach ($attempt->quiz->questions as $question) {
                $maxScore += $question->points;

                /** @var AttemptAnswer|null $answer */
                $answer = $savedAnswers->get($question->id);
                $selectedIds = $answer !== null ? ($answer->selected_option_ids ?? []) : [];
                sort($selectedIds);

                $correctIds = $question->options
                    ->where('is_correct', true)
                    ->pluck('id')
                    ->map(fn ($id) => (int) $id)
                    ->sort()
                    ->values()
                    ->all();

                $isCorrect = $selectedIds !== [] && $selectedIds === $correctIds;
                $pointsEarned = $isCorrect ? $question->points : 0;
                $totalScore += $pointsEarned;

                AttemptAnswer::updateOrCreate(
                    [
                        'quiz_attempt_id' => $attempt->id,
                        'question_id' => $question->id,
                    ],
                    [
                        'selected_option_ids' => $selectedIds,
                        'is_correct' => $isCorrect,
                        'points_earned' => $pointsEarned,
                    ],
                );
            }

            $completedAt = now();
            $isTimedOut = $timedOut || $attempt->hasExpired();
            $effectiveCompletedAt = ($isTimedOut && $attempt->expires_at !== null && $completedAt->greaterThan($attempt->expires_at))
                ? $attempt->expires_at
                : $completedAt;

            $timeSpentSeconds = max(0, (int) $attempt->started_at->diffInSeconds($effectiveCompletedAt));
            $percentage = $maxScore > 0 ? round(($totalScore / $maxScore) * 100, 2) : 0.0;
            $passed = $percentage >= $attempt->quiz->passing_score;

            $attempt->update([
                'status' => $isTimedOut ? AttemptStatus::TimedOut : AttemptStatus::Completed,
                'score' => $totalScore,
                'max_score' => $maxScore,
                'percentage' => $percentage,
                'passed' => $passed,
                'completed_at' => $effectiveCompletedAt,
                'time_spent_seconds' => $timeSpentSeconds,
            ]);

            return $attempt->fresh(['quiz', 'answers']);
        });
    }
}
