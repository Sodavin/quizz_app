<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AttemptStatus;
use App\Enums\QuizStatus;
use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function __invoke(): Response
    {
        $finishedAttempts = QuizAttempt::query()
            ->whereIn('status', [AttemptStatus::Completed, AttemptStatus::TimedOut]);

        $totalFinished = (clone $finishedAttempts)->count();
        $passedCount = (clone $finishedAttempts)->where('passed', true)->count();

        $stats = [
            'totalQuizzes' => Quiz::query()->count(),
            'publishedQuizzes' => Quiz::query()->where('status', QuizStatus::Published)->count(),
            'totalQuestions' => Question::query()->count(),
            'totalCategories' => Category::query()->count(),
            'totalUsers' => User::query()->count(),
            'totalAttempts' => $totalFinished,
            'guestAttempts' => (clone $finishedAttempts)->whereNull('user_id')->count(),
            'passRate' => $totalFinished > 0 ? round(($passedCount / $totalFinished) * 100, 1) : 0.0,
        ];

        $recentAttempts = QuizAttempt::query()
            ->with(['quiz:id,title,slug', 'user:id,name'])
            ->latest('started_at')
            ->take(8)
            ->get()
            ->map(fn (QuizAttempt $attempt) => [
                'id' => $attempt->id,
                'uuid' => $attempt->uuid,
                'player_name' => $attempt->user_id !== null ? $attempt->user->name : ($attempt->guest_name ?? 'Guest Player'),
                'is_guest' => $attempt->user_id === null,
                'quiz_title' => $attempt->quiz->title,
                'status' => $attempt->status->value,
                'score' => $attempt->score,
                'max_score' => $attempt->max_score,
                'percentage' => $attempt->percentage,
                'passed' => $attempt->passed,
                'started_at' => $attempt->started_at->toIso8601String(),
            ]);

        $popularQuizzes = Quiz::query()
            ->with('category:id,name,color')
            ->withCount(['questions', 'attempts'])
            ->orderByDesc('attempts_count')
            ->take(5)
            ->get();

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
            'recentAttempts' => $recentAttempts,
            'popularQuizzes' => $popularQuizzes,
        ]);
    }
}
