<?php

namespace App\Http\Controllers;

use App\Enums\AttemptStatus;
use App\Models\Category;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $categories = Category::query()
            ->withCount(['quizzes' => fn ($query) => $query->published()])
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'description', 'color']);

        $featuredQuizzes = Quiz::query()
            ->published()
            ->with('category:id,name,slug,color')
            ->withCount('questions')
            ->withSum('questions', 'points')
            ->withCount(['attempts' => fn ($query) => $query->whereIn('status', [AttemptStatus::Completed, AttemptStatus::TimedOut])])
            ->latest('published_at')
            ->take(6)
            ->get();

        $stats = [
            'publishedQuizzes' => Quiz::query()->published()->count(),
            'categoriesCount' => Category::query()->count(),
            'completedAttempts' => QuizAttempt::query()
                ->whereIn('status', [AttemptStatus::Completed, AttemptStatus::TimedOut])
                ->count(),
        ];

        return Inertia::render('welcome', [
            'categories' => $categories,
            'featuredQuizzes' => $featuredQuizzes,
            'stats' => $stats,
        ]);
    }
}
