<?php

namespace App\Http\Controllers;

use App\Enums\AttemptStatus;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LeaderboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $quizSlug = $request->string('quiz')->trim()->toString();

        $quizzes = Quiz::query()
            ->published()
            ->orderBy('title')
            ->get(['id', 'title', 'slug']);

        $selectedQuiz = $quizSlug !== ''
            ? $quizzes->firstWhere('slug', $quizSlug)
            : null;

        $entries = QuizAttempt::query()
            ->whereIn('status', [AttemptStatus::Completed, AttemptStatus::TimedOut])
            ->whereHas('quiz', fn ($q) => $q->published())
            ->when($selectedQuiz !== null, fn ($q) => $q->where('quiz_id', $selectedQuiz->id))
            ->with(['quiz:id,title,slug', 'user:id,name'])
            ->orderByDesc('percentage')
            ->orderByDesc('score')
            ->orderBy('time_spent_seconds')
            ->take(25)
            ->get()
            ->map(fn (QuizAttempt $attempt, int $index) => [
                'rank' => $index + 1,
                'id' => $attempt->id,
                'player_name' => $attempt->user_id !== null ? $attempt->user->name : ($attempt->guest_name ?? 'Guest Player'),
                'is_guest' => $attempt->user_id === null,
                'quiz_title' => $attempt->quiz->title,
                'quiz_slug' => $attempt->quiz->slug,
                'score' => $attempt->score,
                'max_score' => $attempt->max_score,
                'percentage' => $attempt->percentage,
                'passed' => $attempt->passed,
                'time_spent_seconds' => $attempt->time_spent_seconds,
                'completed_at' => $attempt->completed_at?->toIso8601String(),
            ]);

        return Inertia::render('leaderboard', [
            'entries' => $entries,
            'quizzes' => $quizzes,
            'selectedQuizSlug' => $selectedQuiz !== null ? $selectedQuiz->slug : '',
        ]);
    }
}
