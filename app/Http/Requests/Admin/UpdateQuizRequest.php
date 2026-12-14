<?php

namespace App\Http\Requests\Admin;

use App\Enums\QuizDifficulty;
use App\Enums\QuizStatus;
use App\Models\Quiz;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateQuizRequest extends FormRequest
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
            'status' => ['required', Rule::enum(QuizStatus::class)],
            'time_limit_minutes' => ['nullable', 'integer', 'min:1', 'max:240'],
            'passing_score' => ['required', 'integer', 'min:1', 'max:100'],
            'max_attempts' => ['nullable', 'integer', 'min:1', 'max:50'],
            'shuffle_questions' => ['boolean'],
            'shuffle_options' => ['boolean'],
            'show_correct_answers' => ['boolean'],
            'allow_guest' => ['boolean'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($this->string('status')->toString() !== QuizStatus::Published->value) {
                    return;
                }

                /** @var Quiz|null $quiz */
                $quiz = $this->route('quiz');

                if ($quiz !== null && $quiz->questions()->count() === 0) {
                    $validator->errors()->add('status', 'Add at least one question before publishing this quiz.');
                }
            },
        ];
    }
}
