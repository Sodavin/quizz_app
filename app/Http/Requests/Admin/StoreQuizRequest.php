<?php

namespace App\Http\Requests\Admin;

use App\Enums\QuizDifficulty;
use App\Enums\QuizStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreQuizRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:150'],
            'category_id' => ['nullable', 'integer', Rule::exists('categories', 'id')],
            'description' => ['nullable', 'string', 'max:2000'],
            'difficulty' => ['required', Rule::enum(QuizDifficulty::class)],
            'status' => ['required', Rule::in([QuizStatus::Draft->value, QuizStatus::Archived->value])],
            'time_limit_minutes' => ['nullable', 'integer', 'min:1', 'max:240'],
            'passing_score' => ['required', 'integer', 'min:1', 'max:100'],
            'max_attempts' => ['nullable', 'integer', 'min:1', 'max:50'],
            'shuffle_questions' => ['boolean'],
            'shuffle_options' => ['boolean'],
            'show_correct_answers' => ['boolean'],
            'allow_guest' => ['boolean'],
        ];
    }
}
