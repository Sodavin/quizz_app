<?php

namespace App\Http\Controllers;

use App\Enums\AttemptStatus;
use App\Enums\QuizDifficulty;
use App\Models\Category;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Services\QuizAttemptService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class QuizController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $categorySlug = $request->string('category')->trim()->toString();
        $difficulty = $request->string('difficulty')->trim()->toString();
        $access = $request->string('access')->trim()->toString();
        $sort = $request->string('sort')->trim()->toString();

        $query = Quiz::query()
            ->published()
            ->with('category:id,name,slug,color')
            ->withCount('questions')
            ->withSum('questions', 'points')
            ->withCount(['attempts' => fn ($q) => $q->whereIn('status', [AttemptStatus::Completed, AttemptStatus::TimedOut])]);

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($categorySlug !== '') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        if (in_array($difficulty, array_column(QuizDifficulty::cases(), 'value'), true)) {
            $query->where('difficulty', $difficulty);
        }

        if ($access === 'guest') {
            $query->where('allow_guest', true);
        } elseif ($access === 'members') {
            $query->where('allow_guest', false);
        }

        match ($sort) {
            'popular' => $query->orderByDesc('attempts_count'),
            'shortest' => $query->orderBy('questions_count'),
            default => $query->latest('published_at'),
        };

        $quizzes = $query->paginate(9)->withQueryString();

        $categories = Category::query()
            ->withCount(['quizzes' => fn ($q) => $q->published()])
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'color']);

        return Inertia::render('quizzes/index', [
            'quizzes' => $quizzes,
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'category' => $categorySlug,
                'difficulty' => $difficulty,
                'access' => $access,
                'sort' => $sort ?: 'newest',
            ],
        ]);
    }

    public function show(Request $request, Quiz $quiz, QuizAttemptService $attemptService): Response
    {
        Gate::authorize('view', $quiz);

        $quiz->load('category:id,name,slug,color')
            ->loadCount('questions')
            ->loadSum('questions', 'points');

        $user = $request->user();
        $activeAttempt = $attemptService->findActiveAttempt($quiz, $user, $request);

        $userAttemptsCount = 0;
        $userBestAttempt = null;

        if ($user !== null) {
            $userAttemptsCount = QuizAttempt::query()
                ->where('quiz_id', $quiz->id)
                ->where('user_id', $user->id)
                ->whereIn('status', [AttemptStatus::Completed, AttemptStatus::TimedOut])
                ->count();

            $userBestAttempt = QuizAttempt::query()
                ->where('quiz_id', $quiz->id)
                ->where('user_id', $user->id)
                ->whereIn('status', [AttemptStatus::Completed, AttemptStatus::TimedOut])
                ->orderByDesc('percentage')
                ->orderBy('time_spent_seconds')
                ->first(['id', 'uuid', 'score', 'max_score', 'percentage', 'passed', 'time_spent_seconds', 'completed_at']);
        }

        $leaderboard = QuizAttempt::query()
            ->where('quiz_id', $quiz->id)
            ->whereIn('status', [AttemptStatus::Completed, AttemptStatus::TimedOut])
            ->with('user:id,name')
            ->orderByDesc('percentage')
            ->orderBy('time_spent_seconds')
            ->take(10)
            ->get(['id', 'quiz_id', 'user_id', 'guest_name', 'score', 'max_score', 'percentage', 'passed', 'time_spent_seconds', 'completed_at'])
            ->map(fn (QuizAttempt $attempt) => [
                'id' => $attempt->id,
                'player_name' => $attempt->user_id !== null ? $attempt->user->name : ($attempt->guest_name ?? 'Guest Player'),
                'is_guest' => $attempt->user_id === null,
                'score' => $attempt->score,
                'max_score' => $attempt->max_score,
                'percentage' => $attempt->percentage,
                'passed' => $attempt->passed,
                'time_spent_seconds' => $attempt->time_spent_seconds,
                'completed_at' => $attempt->completed_at?->toIso8601String(),
            ]);

        $canStart = $quiz->questions_count > 0
            && ($user !== null || $quiz->allow_guest)
            && ($user === null || $quiz->max_attempts === null || $userAttemptsCount < $quiz->max_attempts);

        return Inertia::render('quizzes/show', [
            'quiz' => $quiz,
            'activeAttemptUuid' => $activeAttempt?->uuid,
            'userAttemptsCount' => $userAttemptsCount,
            'userBestAttempt' => $userBestAttempt,
            'canStart' => $canStart,
            'leaderboard' => $leaderboard,
        ]);
    }
}
