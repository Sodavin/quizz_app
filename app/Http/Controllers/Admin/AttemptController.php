<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AttemptStatus;
use App\Http\Controllers\Controller;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AttemptController extends Controller
{
    public function index(Request $request): Response
    {
        $quizId = $request->integer('quiz_id');
        $status = $request->string('status')->trim()->toString();
        $type = $request->string('type')->trim()->toString();

        $attempts = QuizAttempt::query()
            ->with(['quiz:id,title,slug', 'user:id,name,email'])
            ->when($quizId > 0, fn ($q) => $q->where('quiz_id', $quizId))
            ->when(
                in_array($status, array_column(AttemptStatus::cases(), 'value'), true),
                fn ($q) => $q->where('status', $status),
            )
            ->when($type === 'guest', fn ($q) => $q->whereNull('user_id'))
            ->when($type === 'user', fn ($q) => $q->whereNotNull('user_id'))
            ->latest('started_at')
            ->paginate(15)
            ->withQueryString();

        $quizzes = Quiz::query()->orderBy('title')->get(['id', 'title']);

        return Inertia::render('admin/attempts/index', [
            'attempts' => $attempts,
            'quizzes' => $quizzes,
            'filters' => [
                'quiz_id' => $quizId > 0 ? (string) $quizId : '',
                'status' => $status,
                'type' => $type,
            ],
        ]);
    }

    public function destroy(QuizAttempt $attempt): RedirectResponse
    {
        $attempt->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Attempt deleted.']);

        return to_route('admin.attempts.index');
    }
}
