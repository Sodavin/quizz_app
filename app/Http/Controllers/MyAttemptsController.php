<?php

namespace App\Http\Controllers;

use App\Enums\AttemptStatus;
use App\Models\QuizAttempt;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MyAttemptsController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $status = $request->string('status')->trim()->toString();

        $attempts = QuizAttempt::query()
            ->where('user_id', $request->user()->id)
            ->with('quiz:id,title,slug,difficulty,passing_score')
            ->when(
                in_array($status, array_column(AttemptStatus::cases(), 'value'), true),
                fn ($q) => $q->where('status', $status),
            )
            ->latest('started_at')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('my-attempts', [
            'attempts' => $attempts,
            'filters' => [
                'status' => $status,
            ],
        ]);
    }
}
