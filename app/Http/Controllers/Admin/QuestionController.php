<?php

namespace App\Http\Controllers\Admin;

use App\Enums\QuizStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpsertQuestionRequest;
use App\Models\Option;
use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class QuestionController extends Controller
{
    public function store(UpsertQuestionRequest $request, Quiz $quiz): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($quiz, $validated): void {
            $nextOrder = ((int) $quiz->questions()->max('order')) + 1;

            $question = $quiz->questions()->create([
                'question_text' => $validated['question_text'],
                'type' => $validated['type'],
                'points' => $validated['points'],
                'explanation' => $validated['explanation'] ?? null,
                'order' => $nextOrder,
            ]);

            foreach ($validated['options'] as $index => $optionData) {
                $question->options()->create([
                    'option_text' => $optionData['option_text'],
                    'is_correct' => (bool) $optionData['is_correct'],
                    'order' => $index + 1,
                ]);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Question added.']);

        return to_route('admin.quizzes.edit', $quiz);
    }

    public function update(UpsertQuestionRequest $request, Quiz $quiz, Question $question): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($question, $validated): void {
            $question->update([
                'question_text' => $validated['question_text'],
                'type' => $validated['type'],
                'points' => $validated['points'],
                'explanation' => $validated['explanation'] ?? null,
            ]);

            $question->options()->delete();

            foreach ($validated['options'] as $index => $optionData) {
                Option::create([
                    'question_id' => $question->id,
                    'option_text' => $optionData['option_text'],
                    'is_correct' => (bool) $optionData['is_correct'],
                    'order' => $index + 1,
                ]);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Question updated.']);

        return to_route('admin.quizzes.edit', $quiz);
    }

    public function destroy(Quiz $quiz, Question $question): RedirectResponse
    {
        $question->delete();

        if ($quiz->questions()->count() === 0 && $quiz->status === QuizStatus::Published) {
            $quiz->update(['status' => QuizStatus::Draft]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Question deleted.']);

        return to_route('admin.quizzes.edit', $quiz);
    }

    public function reorder(Request $request, Quiz $quiz): RedirectResponse
    {
        $validated = $request->validate([
            'question_ids' => ['required', 'array', 'min:1'],
            'question_ids.*' => ['integer'],
        ]);

        DB::transaction(function () use ($quiz, $validated): void {
            foreach ($validated['question_ids'] as $index => $questionId) {
                $quiz->questions()
                    ->where('id', (int) $questionId)
                    ->update(['order' => $index + 1]);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Question order updated.']);

        return to_route('admin.quizzes.edit', $quiz);
    }
}
