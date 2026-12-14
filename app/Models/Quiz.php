<?php

namespace App\Models;

use App\Enums\QuizDifficulty;
use App\Enums\QuizStatus;
use Database\Factories\QuizFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int|null $category_id
 * @property int $created_by
 * @property string $title
 * @property string $slug
 * @property string|null $description
 * @property QuizDifficulty $difficulty
 * @property QuizStatus $status
 * @property int|null $time_limit_minutes
 * @property int $passing_score
 * @property int|null $max_attempts
 * @property bool $shuffle_questions
 * @property bool $shuffle_options
 * @property bool $show_correct_answers
 * @property bool $allow_guest
 * @property Carbon|null $published_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'category_id',
    'created_by',
    'title',
    'slug',
    'description',
    'difficulty',
    'status',
    'time_limit_minutes',
    'passing_score',
    'max_attempts',
    'shuffle_questions',
    'shuffle_options',
    'show_correct_answers',
    'allow_guest',
    'published_at',
])]
class Quiz extends Model
{
    /** @use HasFactory<QuizFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'difficulty' => QuizDifficulty::class,
            'status' => QuizStatus::class,
            'time_limit_minutes' => 'integer',
            'passing_score' => 'integer',
            'max_attempts' => 'integer',
            'shuffle_questions' => 'boolean',
            'shuffle_options' => 'boolean',
            'show_correct_answers' => 'boolean',
            'allow_guest' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    /**
     * @param  Builder<Quiz>  $query
     * @return Builder<Quiz>
     */
    #[Scope]
    protected function published(Builder $query): Builder
    {
        return $query->where('status', QuizStatus::Published);
    }

    /**
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return HasMany<Question, $this>
     */
    public function questions(): HasMany
    {
        return $this->hasMany(Question::class)->orderBy('order')->orderBy('id');
    }

    /**
     * @return HasMany<QuizAttempt, $this>
     */
    public function attempts(): HasMany
    {
        return $this->hasMany(QuizAttempt::class);
    }
}
