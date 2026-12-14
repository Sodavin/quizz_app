<?php

namespace App\Http\Controllers;

use App\Http\Requests\StartQuizAttemptRequest;
use App\Http\Requests\SubmitQuizAttemptRequest;
use App\Models\AttemptAnswer;
use App\Models\Option;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Services\QuizAttemptService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class QuizAttemptController extends Controller
{
    public function start(
        StartQuizAttemptRequest $request,
        Quiz $quiz,
        QuizAttemptService $attemptService,
    ): RedirectResponse {
        $user = $request->user();

        if ($user === null && ! $quiz->allow_guest) {
            return redirect()->route('login');
        }

        $attempt = $attemptService->startAttempt(
            $quiz,
            $user,
            $request->validated('guest_name'),
            $request,
        );

        return to_route('attempts.show', $attempt);
    }

    public function show(
        Request $request,
        QuizAttempt $attempt,
        QuizAttemptService $attemptService,
    ): Response|RedirectResponse {
        if (! $attemptService->canAccessAttempt($attempt, $request->user(), $request)) {
            abort(403, 'You do not have access to this quiz attempt.');
        }

        if ($attempt->isFinished()) {
            return to_route('attempts.result', $attempt);
        }

        if ($attempt->hasExpired()) {
            $attemptService->submitAttempt($attempt, [], true);

            return to_route('attempts.result', $attempt);
        }

        $attempt->load(['quiz.category:id,name,slug,color', 'quiz.questions.options', 'answers']);

        $questionsById = $attempt->quiz->questions->keyBy('id');
        $orderedIds = $attempt->question_order ?: $attempt->quiz->questions->pluck('id')->all();

        $questions = collect($orderedIds)
            ->map(fn (int $id) => $questionsById->get($id))
            ->filter()
            ->values()
            ->map(function (Question $question) use ($attempt): array {
                $options = $question->options;

                if ($attempt->quiz->shuffle_options) {
                    $options = $options->sortBy(
                        fn (Option $option) => crc32($attempt->uuid.'-'.$question->id.'-'.$option->id),
                    )->values();
                }

                return [
                    'id' => $question->id,
                    'question_text' => $question->question_text,
                    'type' => $question->type->value,
                    'points' => $question->points,
                    'options' => $options->map(fn (Option $option) => [
                        'id' => $option->id,
                        'option_text' => $option->option_text,
                    ])->values()->all(),
                ];
            })
            ->all();

        $savedAnswers = $attempt->answers
            ->mapWithKeys(fn ($answer) => [$answer->question_id => $answer->selected_option_ids ?? []])
            ->all();

        return Inertia::render('attempts/take', [
            'attempt' => [
                'uuid' => $attempt->uuid,
                'status' => $attempt->status->value,
                'guest_name' => $attempt->guest_name,
                'started_at' => $attempt->started_at->toIso8601String(),
                'expires_at' => $attempt->expires_at?->toIso8601String(),
                'remaining_seconds' => $attempt->expires_at !== null
                    ? max(0, (int) now()->diffInSeconds($attempt->expires_at, false))
                    : null,
            ],
            'quiz' => [
                'id' => $attempt->quiz->id,
                'title' => $attempt->quiz->title,
                'slug' => $attempt->quiz->slug,
                'difficulty' => $attempt->quiz->difficulty->value,
                'time_limit_minutes' => $attempt->quiz->time_limit_minutes,
                'passing_score' => $attempt->quiz->passing_score,
                'category' => $attempt->quiz->category,
            ],
            'questions' => $questions,
            'savedAnswers' => $savedAnswers,
        ]);
    }

    public function saveProgress(
        SubmitQuizAttemptRequest $request,
        QuizAttempt $attempt,
        QuizAttemptService $attemptService,
    ): JsonResponse {
        if (! $attemptService->canAccessAttempt($attempt, $request->user(), $request)) {
            abort(403, 'You do not have access to this quiz attempt.');
        }

        if ($attempt->isFinished() || $attempt->hasExpired()) {
            if (! $attempt->isFinished() && $attempt->hasExpired()) {
                $attemptService->submitAttempt($attempt, $request->validated('answers') ?? [], true);
            }

            return response()->json([
                'finished' => true,
                'redirect' => route('attempts.result', $attempt),
            ]);
        }

        $attemptService->saveProgress($attempt, $request->validated('answers') ?? []);

        return response()->json(['saved' => true]);
    }

    public function submit(
        SubmitQuizAttemptRequest $request,
        QuizAttempt $attempt,
        QuizAttemptService $attemptService,
    ): RedirectResponse {
        if (! $attemptService->canAccessAttempt($attempt, $request->user(), $request)) {
            abort(403, 'You do not have access to this quiz attempt.');
        }

        $attemptService->submitAttempt(
            $attempt,
            $request->validated('answers') ?? [],
            (bool) $request->validated('timed_out', false),
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Quiz submitted! Here are your results.',
        ]);

        return to_route('attempts.result', $attempt);
    }

    public function result(
        Request $request,
        QuizAttempt $attempt,
        QuizAttemptService $attemptService,
    ): Response|RedirectResponse {
        $user = $request->user();

        if (! $attemptService->canAccessAttempt($attempt, $user, $request) && ! ($user?->isAdmin() ?? false)) {
            abort(403, 'You do not have access to this quiz result.');
        }

        if (! $attempt->isFinished()) {
            return to_route('attempts.show', $attempt);
        }

        $attempt->load(['quiz.category:id,name,slug,color', 'quiz.questions.options', 'answers', 'user:id,name']);

        $answersByQuestion = $attempt->answers->keyBy('question_id');
        $questionsById = $attempt->quiz->questions->keyBy('id');
        $orderedIds = $attempt->question_order ?: $attempt->quiz->questions->pluck('id')->all();

        $showCorrect = $attempt->quiz->show_correct_answers || ($user?->isAdmin() ?? false);

        $breakdown = collect($orderedIds)
            ->map(fn (int $id) => $questionsById->get($id))
            ->filter()
            ->values()
            ->map(function (Question $question) use ($answersByQuestion, $showCorrect): array {
                /** @var AttemptAnswer|null $answer */
                $answer = $answersByQuestion->get($question->id);
                $selectedIds = $answer !== null ? ($answer->selected_option_ids ?? []) : [];

                return [
                    'id' => $question->id,
                    'question_text' => $question->question_text,
                    'type' => $question->type->value,
                    'points' => $question->points,
                    'points_earned' => $answer !== null ? $answer->points_earned : 0,
                    'is_correct' => $answer !== null ? $answer->is_correct : false,
                    'explanation' => $showCorrect ? $question->explanation : null,
                    'selected_option_ids' => $selectedIds,
                    'options' => $question->options->map(fn (Option $option) => [
                        'id' => $option->id,
                        'option_text' => $option->option_text,
                        'is_correct' => $showCorrect ? $option->is_correct : null,
                    ])->values()->all(),
                ];
            })
            ->all();

        $correctCount = collect($breakdown)->where('is_correct', true)->count();

        return Inertia::render('attempts/result', [
            'attempt' => [
                'uuid' => $attempt->uuid,
                'status' => $attempt->status->value,
                'player_name' => $attempt->user_id !== null ? $attempt->user->name : ($attempt->guest_name ?? 'Guest Player'),
                'is_guest' => $attempt->user_id === null,
                'score' => $attempt->score,
                'max_score' => $attempt->max_score,
                'percentage' => $attempt->percentage,
                'passed' => $attempt->passed,
                'time_spent_seconds' => $attempt->time_spent_seconds,
                'completed_at' => $attempt->completed_at?->toIso8601String(),
                'correct_count' => $correctCount,
                'total_questions' => count($breakdown),
            ],
            'quiz' => [
                'id' => $attempt->quiz->id,
                'title' => $attempt->quiz->title,
                'slug' => $attempt->quiz->slug,
                'difficulty' => $attempt->quiz->difficulty->value,
                'passing_score' => $attempt->quiz->passing_score,
                'show_correct_answers' => $showCorrect,
                'category' => $attempt->quiz->category,
            ],
            'breakdown' => $breakdown,
        ]);
    }
}
