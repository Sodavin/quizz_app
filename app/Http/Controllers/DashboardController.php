<?php

namespace App\Http\Controllers;

use App\Enums\AttemptStatus;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $finishedQuery = QuizAttempt::query()
            ->where('user_id', $user->id)
            ->whereIn('status', [AttemptStatus::Completed, AttemptStatus::TimedOut]);

        $totalAttempts = (clone $finishedQuery)->count();
        $passedAttempts = (clone $finishedQuery)->where('passed', true)->count();
        $avgPercentage = $totalAttempts > 0 ? round((float) (clone $finishedQuery)->avg('percentage'), 1) : 0.0;
        $bestPercentage = $totalAttempts > 0 ? round((float) (clone $finishedQuery)->max('percentage'), 1) : 0.0;

        $inProgressAttempts = QuizAttempt::query()
            ->where('user_id', $user->id)
            ->where('status', AttemptStatus::InProgress)
            ->with('quiz:id,title,slug,time_limit_minutes')
            ->latest('started_at')
            ->take(3)
            ->get();

        $recentAttempts = QuizAttempt::query()
            ->where('user_id', $user->id)
            ->whereIn('status', [AttemptStatus::Completed, AttemptStatus::TimedOut])
            ->with('quiz:id,title,slug,difficulty')
            ->latest('completed_at')
            ->take(5)
            ->get();

        $recommendedQuizzes = Quiz::query()
            ->published()
            ->with('category:id,name,slug,color')
            ->withCount('questions')
            ->latest('published_at')
            ->take(4)
            ->get();

        return Inertia::render('dashboard', [
            'stats' => [
                'totalAttempts' => $totalAttempts,
                'passedAttempts' => $passedAttempts,
                'passRate' => $totalAttempts > 0 ? round(($passedAttempts / $totalAttempts) * 100, 1) : 0.0,
                'avgScore' => $avgPercentage,
                'bestScore' => $bestPercentage,
            ],
            'inProgressAttempts' => $inProgressAttempts,
            'recentAttempts' => $recentAttempts,
            'recommendedQuizzes' => $recommendedQuizzes,
        ]);
    }
}
