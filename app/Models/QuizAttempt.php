<?php

namespace App\Models;

use App\Enums\AttemptStatus;
use Database\Factories\QuizAttemptFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $uuid
 * @property int $quiz_id
 * @property int|null $user_id
 * @property string|null $guest_name
 * @property string|null $guest_token
 * @property AttemptStatus $status
 * @property array<int, int>|null $question_order
 * @property int $score
 * @property int $max_score
 * @property float $percentage
 * @property bool $passed
 * @property Carbon $started_at
 * @property Carbon|null $expires_at
 * @property Carbon|null $completed_at
 * @property int $time_spent_seconds
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $user
 * @property-read Quiz $quiz
 */
#[Fillable([
    'uuid',
    'quiz_id',
    'user_id',
    'guest_name',
    'guest_token',
    'status',
    'question_order',
    'score',
    'max_score',
    'percentage',
    'passed',
    'started_at',
    'expires_at',
    'completed_at',
    'time_spent_seconds',
])]
class QuizAttempt extends Model
{
    /** @use HasFactory<QuizAttemptFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::creating(function (QuizAttempt $attempt): void {
            if (empty($attempt->uuid)) {
                $attempt->uuid = (string) Str::uuid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => AttemptStatus::class,
            'question_order' => 'array',
            'score' => 'integer',
            'max_score' => 'integer',
            'percentage' => 'float',
            'passed' => 'boolean',
            'started_at' => 'datetime',
            'expires_at' => 'datetime',
            'completed_at' => 'datetime',
            'time_spent_seconds' => 'integer',
        ];
    }

    public function isFinished(): bool
    {
        return $this->status !== AttemptStatus::InProgress;
    }

    public function hasExpired(): bool
    {
        return $this->expires_at !== null && now()->greaterThanOrEqualTo($this->expires_at);
    }

    /**
     * @return BelongsTo<Quiz, $this>
     */
    public function quiz(): BelongsTo
    {
        return $this->belongsTo(Quiz::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<AttemptAnswer, $this>
     */
    public function answers(): HasMany
    {
        return $this->hasMany(AttemptAnswer::class);
    }
}
