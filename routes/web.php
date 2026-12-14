<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AttemptController as AdminAttemptController;
use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\QuestionController as AdminQuestionController;
use App\Http\Controllers\Admin\QuizController as AdminQuizController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LeaderboardController;
use App\Http\Controllers\MyAttemptsController;
use App\Http\Controllers\QuizAttemptController;
use App\Http\Controllers\QuizController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/quizzes', [QuizController::class, 'index'])->name('quizzes.index');
Route::get('/quizzes/{quiz:slug}', [QuizController::class, 'show'])->name('quizzes.show');
Route::post('/quizzes/{quiz:slug}/start', [QuizAttemptController::class, 'start'])->name('quizzes.start');

Route::get('/attempts/{attempt:uuid}', [QuizAttemptController::class, 'show'])->name('attempts.show');
Route::patch('/attempts/{attempt:uuid}/progress', [QuizAttemptController::class, 'saveProgress'])->name('attempts.progress');
Route::post('/attempts/{attempt:uuid}/submit', [QuizAttemptController::class, 'submit'])->name('attempts.submit');
Route::get('/attempts/{attempt:uuid}/result', [QuizAttemptController::class, 'result'])->name('attempts.result');

Route::get('/leaderboard', LeaderboardController::class)->name('leaderboard');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('my-attempts', MyAttemptsController::class)->name('my-attempts');
});

Route::middleware(['auth', 'verified', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', AdminDashboardController::class)->name('dashboard');

        Route::resource('categories', AdminCategoryController::class)
            ->only(['index', 'store', 'update', 'destroy']);

        Route::resource('quizzes', AdminQuizController::class)
            ->except(['show']);

        Route::post('quizzes/{quiz}/questions', [AdminQuestionController::class, 'store'])
            ->name('quizzes.questions.store');
        Route::post('quizzes/{quiz}/questions/reorder', [AdminQuestionController::class, 'reorder'])
            ->name('quizzes.questions.reorder');
        Route::patch('quizzes/{quiz}/questions/{question}', [AdminQuestionController::class, 'update'])
            ->scopeBindings()
            ->name('quizzes.questions.update');
        Route::delete('quizzes/{quiz}/questions/{question}', [AdminQuestionController::class, 'destroy'])
            ->scopeBindings()
            ->name('quizzes.questions.destroy');

        Route::get('attempts', [AdminAttemptController::class, 'index'])->name('attempts.index');
        Route::delete('attempts/{attempt}', [AdminAttemptController::class, 'destroy'])->name('attempts.destroy');

        Route::get('users', [AdminUserController::class, 'index'])->name('users.index');
        Route::patch('users/{user}', [AdminUserController::class, 'update'])->name('users.update');
        Route::delete('users/{user}', [AdminUserController::class, 'destroy'])->name('users.destroy');
    });

require __DIR__.'/settings.php';
