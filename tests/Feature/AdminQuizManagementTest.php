<?php

use App\Enums\QuizDifficulty;
use App\Enums\QuizStatus;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;

test('non-admin users are forbidden from admin routes', function () {
    $user = User::factory()->create();

    $this->actingAs($user);

    $this->get(route('admin.dashboard'))->assertForbidden();
    $this->get(route('admin.categories.index'))->assertForbidden();
    $this->get(route('admin.quizzes.index'))->assertForbidden();
    $this->get(route('admin.users.index'))->assertForbidden();
    $this->get(route('admin.attempts.index'))->assertForbidden();
});

test('admin can manage categories, quizzes, questions, and publish rules', function () {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin);

    // Category CRUD
    $this->post(route('admin.categories.store'), [
        'name' => 'DevOps & Cloud',
        'description' => 'Containers and CI/CD.',
        'color' => 'sky',
    ])->assertRedirect(route('admin.categories.index'));

    $category = Category::query()->where('name', 'DevOps & Cloud')->firstOrFail();

    // Create Quiz as draft
    $this->post(route('admin.quizzes.store'), [
        'title' => 'Docker Fundamentals',
        'category_id' => $category->id,
        'description' => 'Containers basics',
        'difficulty' => QuizDifficulty::Easy->value,
        'status' => QuizStatus::Draft->value,
        'time_limit_minutes' => 10,
        'passing_score' => 70,
        'shuffle_questions' => false,
        'shuffle_options' => false,
        'show_correct_answers' => true,
        'allow_guest' => true,
    ])->assertRedirect();

    $quiz = Quiz::query()->where('title', 'Docker Fundamentals')->firstOrFail();

    // Cannot publish quiz without questions
    $this->patch(route('admin.quizzes.update', $quiz->id), [
        'title' => $quiz->title,
        'category_id' => $category->id,
        'description' => $quiz->description,
        'difficulty' => QuizDifficulty::Easy->value,
        'status' => QuizStatus::Published->value,
        'passing_score' => 70,
    ])->assertSessionHasErrors('status');

    // Add question
    $this->post(route('admin.quizzes.questions.store', $quiz->id), [
        'question_text' => 'Which command lists running containers?',
        'type' => 'single_choice',
        'points' => 2,
        'explanation' => '`docker ps` lists running containers.',
        'options' => [
            ['option_text' => 'docker ps', 'is_correct' => true],
            ['option_text' => 'docker ls-run', 'is_correct' => false],
        ],
    ])->assertRedirect(route('admin.quizzes.edit', $quiz->id));

    expect($quiz->questions()->count())->toBe(1);

    // Now publish succeeds
    $this->patch(route('admin.quizzes.update', $quiz->id), [
        'title' => $quiz->title,
        'category_id' => $category->id,
        'description' => $quiz->description,
        'difficulty' => QuizDifficulty::Easy->value,
        'status' => QuizStatus::Published->value,
        'passing_score' => 70,
    ])->assertRedirect(route('admin.quizzes.edit', $quiz->id));

    expect($quiz->fresh()->status)->toBe(QuizStatus::Published);
});

test('admin can manage users and attempts but cannot demote or delete self', function () {
    $admin = User::factory()->admin()->create();
    $member = User::factory()->create();
    $attempt = QuizAttempt::factory()->completed()->create(['user_id' => $member->id]);

    $this->actingAs($admin);

    $this->get(route('admin.dashboard'))->assertOk();
    $this->get(route('admin.users.index'))->assertOk();
    $this->get(route('admin.attempts.index'))->assertOk();

    // Promote member
    $this->patch(route('admin.users.update', $member->id), [
        'role' => UserRole::Admin->value,
    ])->assertRedirect(route('admin.users.index'));
    expect($member->fresh()->role)->toBe(UserRole::Admin);

    // Cannot demote self
    $this->patch(route('admin.users.update', $admin->id), [
        'role' => UserRole::User->value,
    ])->assertRedirect(route('admin.users.index'));
    expect($admin->fresh()->role)->toBe(UserRole::Admin);

    // Cannot delete self
    $this->delete(route('admin.users.destroy', $admin->id))
        ->assertRedirect(route('admin.users.index'));
    expect(User::find($admin->id))->not->toBeNull();

    // Can delete an attempt
    $this->delete(route('admin.attempts.destroy', $attempt->id))
        ->assertRedirect(route('admin.attempts.index'));
    expect(QuizAttempt::find($attempt->id))->toBeNull();
});
