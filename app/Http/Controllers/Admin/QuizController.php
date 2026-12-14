<?php

namespace App\Http\Controllers\Admin;

use App\Enums\QuizDifficulty;
use App\Enums\QuizStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreQuizRequest;
use App\Http\Requests\Admin\UpdateQuizRequest;
use App\Models\Category;
use App\Models\Quiz;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class QuizController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $status = $request->string('status')->trim()->toString();
        $categoryId = $request->integer('category_id');

        $quizzes = Quiz::query()
            ->with(['category:id,name,color', 'creator:id,name'])
            ->withCount(['questions', 'attempts'])
            ->when($search !== '', fn ($q) => $q->where('title', 'like', "%{$search}%"))
            ->when(
                in_array($status, array_column(QuizStatus::cases(), 'value'), true),
                fn ($q) => $q->where('status', $status),
            )
            ->when($categoryId > 0, fn ($q) => $q->where('category_id', $categoryId))
            ->latest('updated_at')
            ->paginate(12)
            ->withQueryString();

        $categories = Category::query()->orderBy('name')->get(['id', 'name']);

        return Inertia::render('admin/quizzes/index', [
            'quizzes' => $quizzes,
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'category_id' => $categoryId > 0 ? (string) $categoryId : '',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/quizzes/create', [
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'difficulties' => array_map(
                fn (QuizDifficulty $d) => ['value' => $d->value, 'label' => $d->label()],
                QuizDifficulty::cases(),
            ),
        ]);
    }

    public function store(StoreQuizRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $quiz = Quiz::create([
            ...$validated,
            'created_by' => $request->user()->id,
            'slug' => $this->uniqueSlug($validated['title']),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Quiz created! Now add questions below before publishing.',
        ]);

        return to_route('admin.quizzes.edit', $quiz);
    }

    public function edit(Quiz $quiz): Response
    {
        $quiz->load(['questions.options', 'category:id,name'])
            ->loadCount('attempts');

        return Inertia::render('admin/quizzes/edit', [
            'quiz' => $quiz,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'difficulties' => array_map(
                fn (QuizDifficulty $d) => ['value' => $d->value, 'label' => $d->label()],
                QuizDifficulty::cases(),
            ),
            'statuses' => array_map(
                fn (QuizStatus $s) => ['value' => $s->value, 'label' => $s->label()],
                QuizStatus::cases(),
            ),
        ]);
    }

    public function update(UpdateQuizRequest $request, Quiz $quiz): RedirectResponse
    {
        $validated = $request->validated();
        $isPublishing = $validated['status'] === QuizStatus::Published->value;

        $quiz->update([
            ...$validated,
            'slug' => $this->uniqueSlug($validated['title'], $quiz->id),
            'published_at' => $isPublishing
                ? ($quiz->published_at ?? now())
                : ($validated['status'] === QuizStatus::Draft->value ? null : $quiz->published_at),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Quiz settings updated.']);

        return to_route('admin.quizzes.edit', $quiz);
    }

    public function destroy(Quiz $quiz): RedirectResponse
    {
        $quiz->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Quiz deleted.']);

        return to_route('admin.quizzes.index');
    }

    private function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'quiz';
        $slug = $base;
        $counter = 2;

        while (
            Quiz::query()
                ->where('slug', $slug)
                ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
