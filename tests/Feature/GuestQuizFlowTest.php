<?php

use App\Enums\AttemptStatus;
use App\Enums\QuestionType;
use App\Enums\QuizStatus;
use App\Models\Category;
use App\Models\Option;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use Inertia\Testing\AssertableInertia as Assert;

function createPublishedQuizWithQuestion(bool $allowGuest = true, QuizStatus $status = QuizStatus::Published): array
{
    $category = Category::factory()->create();
    $quiz = Quiz::factory()->create([
        'category_id' => $category->id,
        'status' => $status,
        'allow_guest' => $allowGuest,
        'passing_score' => 50,
    ]);

    $question = Question::factory()->create([
        'quiz_id' => $quiz->id,
        'type' => QuestionType::SingleChoice,
        'points' => 2,
        'explanation' => 'Secret explanation',
    ]);

    $correctOption = Option::factory()->correct()->create([
        'question_id' => $question->id,
        'option_text' => 'Right answer',
        'order' => 1,
    ]);

    $wrongOption = Option::factory()->create([
        'question_id' => $question->id,
        'option_text' => 'Wrong answer',
        'order' => 2,
    ]);

    return [$quiz, $question, $correctOption, $wrongOption];
}

test('guests can browse home, quizzes catalog, and leaderboard', function () {
    [$quiz] = createPublishedQuizWithQuestion();

    $this->get(route('home'))->assertOk();
    $this->get(route('quizzes.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('quizzes/index')
            ->has('quizzes.data', 1)
        );
    $this->get(route('quizzes.show', $quiz->slug))->assertOk();
    $this->get(route('leaderboard'))->assertOk();
});

test('guests cannot view unpublished draft quizzes', function () {
    [$draftQuiz] = createPublishedQuizWithQuestion(true, QuizStatus::Draft);

    $this->get(route('quizzes.show', $draftQuiz->slug))->assertForbidden();
});

test('guests can start, play without leaking answers, submit, and review a quiz', function () {
    [$quiz, $question, $correctOption] = createPublishedQuizWithQuestion(true);

    $startResponse = $this->post(route('quizzes.start', $quiz->slug), [
        'guest_name' => 'Alex Guest',
    ]);

    $attempt = QuizAttempt::query()->firstOrFail();
    $startResponse->assertRedirect(route('attempts.show', $attempt->uuid));
    expect($attempt->guest_name)->toBe('Alex Guest')
        ->and($attempt->user_id)->toBeNull();

    // Verify in-progress payload never leaks is_correct or explanation
    $this->get(route('attempts.show', $attempt->uuid))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('attempts/take')
            ->has('questions', 1)
            ->missing('questions.0.explanation')
            ->missing('questions.0.options.0.is_correct')
        );

    $this->patchJson(route('attempts.progress', $attempt->uuid), [
        'answers' => [$question->id => [$correctOption->id]],
    ])->assertOk()->assertJson(['saved' => true]);

    $submitResponse = $this->post(route('attempts.submit', $attempt->uuid), [
        'answers' => [$question->id => [$correctOption->id]],
    ]);

    $submitResponse->assertRedirect(route('attempts.result', $attempt->uuid));

    $attempt->refresh();
    expect($attempt->status)->toBe(AttemptStatus::Completed)
        ->and($attempt->score)->toBe(2)
        ->and($attempt->max_score)->toBe(2)
        ->and($attempt->percentage)->toBe(100.0)
        ->and($attempt->passed)->toBeTrue();

    $this->get(route('attempts.result', $attempt->uuid))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('attempts/result')
            ->where('attempt.passed', true)
            ->where('breakdown.0.explanation', 'Secret explanation')
        );
});

test('guests are redirected to login when starting a members-only quiz', function () {
    [$quiz] = createPublishedQuizWithQuestion(false);

    $this->post(route('quizzes.start', $quiz->slug))
        ->assertRedirect(route('login'));
});

test('guests cannot access another guest attempt from a different session', function () {
    [$quiz] = createPublishedQuizWithQuestion(true);
    $otherAttempt = QuizAttempt::factory()->guest('Other')->create([
        'quiz_id' => $quiz->id,
    ]);

    $this->get(route('attempts.show', $otherAttempt->uuid))->assertForbidden();
    $this->post(route('attempts.submit', $otherAttempt->uuid))->assertForbidden();
    $this->get(route('attempts.result', $otherAttempt->uuid))->assertForbidden();
});
