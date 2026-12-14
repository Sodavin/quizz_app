<?php

use App\Enums\AttemptStatus;
use App\Enums\QuestionType;
use App\Enums\QuizStatus;
use App\Models\Option;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('authenticated user can complete members-only quiz with multi-select and true/false grading', function () {
    $user = User::factory()->create();
    $quiz = Quiz::factory()->membersOnly()->create([
        'status' => QuizStatus::Published,
        'passing_score' => 60,
        'max_attempts' => 1,
    ]);

    // Q1: Multiple choice (2 pts) - requires exact match
    $q1 = Question::factory()->create([
        'quiz_id' => $quiz->id,
        'type' => QuestionType::MultipleChoice,
        'points' => 2,
    ]);
    $q1c1 = Option::factory()->correct()->create(['question_id' => $q1->id, 'order' => 1]);
    $q1c2 = Option::factory()->correct()->create(['question_id' => $q1->id, 'order' => 2]);
    $q1w1 = Option::factory()->create(['question_id' => $q1->id, 'order' => 3]);

    // Q2: True/False (1 pt)
    $q2 = Question::factory()->create([
        'quiz_id' => $quiz->id,
        'type' => QuestionType::TrueFalse,
        'points' => 1,
    ]);
    $q2c = Option::factory()->correct()->create(['question_id' => $q2->id, 'option_text' => 'True', 'order' => 1]);
    Option::factory()->create(['question_id' => $q2->id, 'option_text' => 'False', 'order' => 2]);

    $this->actingAs($user);

    $this->post(route('quizzes.start', $quiz->slug))->assertRedirect();
    $attempt = QuizAttempt::query()->where('user_id', $user->id)->firstOrFail();

    // Answer Q1 partially wrong (selected one correct + one wrong) and Q2 right
    $this->post(route('attempts.submit', $attempt->uuid), [
        'answers' => [
            $q1->id => [$q1c1->id, $q1w1->id],
            $q2->id => [$q2c->id],
        ],
    ])->assertRedirect(route('attempts.result', $attempt->uuid));

    $attempt->refresh();
    expect($attempt->score)->toBe(1)
        ->and($attempt->max_score)->toBe(3)
        ->and($attempt->passed)->toBeFalse();

    // Max attempts reached (1/1)
    $this->post(route('quizzes.start', $quiz->slug))
        ->assertSessionHasErrors('quiz');

    // Can view dashboard & my-attempts
    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('stats.totalAttempts', 1)
        );

    $this->get(route('my-attempts'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('my-attempts')
            ->has('attempts.data', 1)
        );
});

test('user cannot access another user attempt', function () {
    $owner = User::factory()->create();
    $other = User::factory()->create();
    $attempt = QuizAttempt::factory()->create(['user_id' => $owner->id]);

    $this->actingAs($other)
        ->get(route('attempts.show', $attempt->uuid))
        ->assertForbidden();
});

test('expired timed attempt is automatically marked timed out', function () {
    $user = User::factory()->create();
    $quiz = Quiz::factory()->create(['time_limit_minutes' => 5]);
    $question = Question::factory()->create(['quiz_id' => $quiz->id, 'points' => 1]);
    Option::factory()->correct()->create(['question_id' => $question->id]);

    $attempt = QuizAttempt::factory()->create([
        'quiz_id' => $quiz->id,
        'user_id' => $user->id,
        'status' => AttemptStatus::InProgress,
        'started_at' => now()->subMinutes(10),
        'expires_at' => now()->subMinutes(5),
    ]);

    $this->actingAs($user)
        ->get(route('attempts.show', $attempt->uuid))
        ->assertRedirect(route('attempts.result', $attempt->uuid));

    expect($attempt->fresh()->status)->toBe(AttemptStatus::TimedOut);
});
