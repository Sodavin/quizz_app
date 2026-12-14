<?php

namespace Database\Factories;

use App\Enums\QuizDifficulty;
use App\Enums\QuizStatus;
use App\Models\Category;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Quiz>
 */
class QuizFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->unique()->sentence(4);

        return [
            'category_id' => Category::factory(),
            'created_by' => User::factory()->admin(),
            'title' => $title,
            'slug' => Str::slug($title).'-'.Str::random(5),
            'description' => fake()->paragraph(),
            'difficulty' => fake()->randomElement(QuizDifficulty::cases()),
            'status' => QuizStatus::Published,
            'time_limit_minutes' => 10,
            'passing_score' => 70,
            'max_attempts' => null,
            'shuffle_questions' => false,
            'shuffle_options' => false,
            'show_correct_answers' => true,
            'allow_guest' => true,
            'published_at' => now(),
        ];
    }

    public function draft(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => QuizStatus::Draft,
            'published_at' => null,
        ]);
    }

    public function membersOnly(): static
    {
        return $this->state(fn (array $attributes) => [
            'allow_guest' => false,
        ]);
    }
}
