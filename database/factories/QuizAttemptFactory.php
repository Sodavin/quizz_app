<?php

namespace Database\Factories;

use App\Enums\AttemptStatus;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<QuizAttempt>
 */
class QuizAttemptFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'uuid' => (string) Str::uuid(),
            'quiz_id' => Quiz::factory(),
            'user_id' => User::factory(),
            'guest_name' => null,
            'guest_token' => null,
            'status' => AttemptStatus::InProgress,
            'question_order' => [],
            'score' => 0,
            'max_score' => 0,
            'percentage' => 0,
            'passed' => false,
            'started_at' => now(),
            'expires_at' => null,
            'completed_at' => null,
            'time_spent_seconds' => 0,
        ];
    }

    public function completed(int $score = 8, int $maxScore = 10): static
    {
        $percentage = $maxScore > 0 ? round(($score / $maxScore) * 100, 2) : 0;

        return $this->state(fn (array $attributes) => [
            'status' => AttemptStatus::Completed,
            'score' => $score,
            'max_score' => $maxScore,
            'percentage' => $percentage,
            'passed' => $percentage >= 70,
            'completed_at' => now(),
            'time_spent_seconds' => 120,
        ]);
    }

    public function guest(string $name = 'Guest Player'): static
    {
        return $this->state(fn (array $attributes) => [
            'user_id' => null,
            'guest_name' => $name,
            'guest_token' => Str::random(40),
        ]);
    }
}
