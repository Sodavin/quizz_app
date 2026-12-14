<?php

namespace App\Http\Requests\Admin;

use App\Enums\QuestionType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpsertQuestionRequest extends FormRequest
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
            'question_text' => ['required', 'string', 'max:2000'],
            'type' => ['required', Rule::enum(QuestionType::class)],
            'points' => ['required', 'integer', 'min:1', 'max:100'],
            'explanation' => ['nullable', 'string', 'max:2000'],
            'options' => ['required', 'array', 'min:2', 'max:8'],
            'options.*.option_text' => ['required', 'string', 'max:500'],
            'options.*.is_correct' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $options = $this->array('options');
                $correctCount = collect($options)
                    ->filter(fn (mixed $option): bool => is_array($option) && ($option['is_correct'] ?? false) === true)
                    ->count();

                if ($correctCount === 0) {
                    $validator->errors()->add('options', 'Select at least one correct answer option.');

                    return;
                }

                $type = $this->string('type')->toString();

                if (in_array($type, [QuestionType::SingleChoice->value, QuestionType::TrueFalse->value], true) && $correctCount !== 1) {
                    $validator->errors()->add('options', 'Single choice and True/False questions must have exactly one correct answer.');
                }

                if ($type === QuestionType::TrueFalse->value && count($options) !== 2) {
                    $validator->errors()->add('options', 'True/False questions must have exactly two options.');
                }
            },
        ];
    }
}
