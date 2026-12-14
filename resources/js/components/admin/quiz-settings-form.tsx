import { useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Category, Quiz, QuizDifficulty, QuizStatus } from '@/types';

type OptionItem = { value: string; label: string };

type QuizSettingsFormProps = {
    quiz?: Quiz;
    categories: Pick<Category, 'id' | 'name'>[];
    difficulties: OptionItem[];
    statuses?: OptionItem[];
    submitUrl: string;
    method: 'post' | 'patch';
    submitLabel: string;
};

export function QuizSettingsForm({
    quiz,
    categories,
    difficulties,
    statuses,
    submitUrl,
    method,
    submitLabel,
}: QuizSettingsFormProps) {
    const form = useForm({
        title: quiz?.title ?? '',
        category_id: quiz?.category_id ? String(quiz.category_id) : '',
        description: quiz?.description ?? '',
        difficulty: (quiz?.difficulty ?? 'medium') as QuizDifficulty,
        status: (quiz?.status ?? 'draft') as QuizStatus,
        time_limit_minutes:
            quiz?.time_limit_minutes !== null &&
            quiz?.time_limit_minutes !== undefined
                ? String(quiz.time_limit_minutes)
                : '',
        passing_score: String(quiz?.passing_score ?? 70),
        max_attempts:
            quiz?.max_attempts !== null && quiz?.max_attempts !== undefined
                ? String(quiz.max_attempts)
                : '',
        shuffle_questions: quiz?.shuffle_questions ?? false,
        shuffle_options: quiz?.shuffle_options ?? false,
        show_correct_answers: quiz?.show_correct_answers ?? true,
        allow_guest: quiz?.allow_guest ?? true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        form.transform((data) => ({
            ...data,
            category_id: data.category_id ? Number(data.category_id) : null,
            time_limit_minutes: data.time_limit_minutes
                ? Number(data.time_limit_minutes)
                : null,
            passing_score: Number(data.passing_score),
            max_attempts: data.max_attempts ? Number(data.max_attempts) : null,
        }));

        if (method === 'patch') {
            form.patch(submitUrl, { preserveScroll: true });
        } else {
            form.post(submitUrl);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="title">Quiz Title</Label>
                    <Input
                        id="title"
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        placeholder="e.g., Laravel Security & Validation"
                        required
                    />
                    <InputError message={form.errors.title} />
                </div>

                <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                        value={form.data.category_id || 'none'}
                        onValueChange={(val) =>
                            form.setData(
                                'category_id',
                                val === 'none' ? '' : val,
                            )
                        }
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">Uncategorized</SelectItem>
                            {categories.map((cat) => (
                                <SelectItem key={cat.id} value={String(cat.id)}>
                                    {cat.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={form.errors.category_id} />
                </div>

                <div className="space-y-2">
                    <Label>Difficulty</Label>
                    <Select
                        value={form.data.difficulty}
                        onValueChange={(val) =>
                            form.setData('difficulty', val as QuizDifficulty)
                        }
                    >
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {difficulties.map((d) => (
                                <SelectItem key={d.value} value={d.value}>
                                    {d.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={form.errors.difficulty} />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <textarea
                        id="description"
                        rows={3}
                        value={form.data.description}
                        onChange={(e) =>
                            form.setData('description', e.target.value)
                        }
                        placeholder="Explain what learners will be tested on..."
                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                    />
                    <InputError message={form.errors.description} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="passing_score">Passing Score (%)</Label>
                    <Input
                        id="passing_score"
                        type="number"
                        min={1}
                        max={100}
                        value={form.data.passing_score}
                        onChange={(e) =>
                            form.setData('passing_score', e.target.value)
                        }
                        required
                    />
                    <InputError message={form.errors.passing_score} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="time_limit_minutes">
                        Time Limit (minutes, blank = untimed)
                    </Label>
                    <Input
                        id="time_limit_minutes"
                        type="number"
                        min={1}
                        max={240}
                        value={form.data.time_limit_minutes}
                        onChange={(e) =>
                            form.setData('time_limit_minutes', e.target.value)
                        }
                        placeholder="No time limit"
                    />
                    <InputError message={form.errors.time_limit_minutes} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="max_attempts">
                        Max Member Attempts (blank = unlimited)
                    </Label>
                    <Input
                        id="max_attempts"
                        type="number"
                        min={1}
                        max={50}
                        value={form.data.max_attempts}
                        onChange={(e) =>
                            form.setData('max_attempts', e.target.value)
                        }
                        placeholder="Unlimited"
                    />
                    <InputError message={form.errors.max_attempts} />
                </div>

                {statuses && (
                    <div className="space-y-2">
                        <Label>Publication Status</Label>
                        <Select
                            value={form.data.status}
                            onValueChange={(val) =>
                                form.setData('status', val as QuizStatus)
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {statuses.map((s) => (
                                    <SelectItem key={s.value} value={s.value}>
                                        {s.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={form.errors.status} />
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border bg-muted/20 p-4 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                    <Checkbox
                        checked={form.data.allow_guest}
                        onCheckedChange={(checked) =>
                            form.setData('allow_guest', Boolean(checked))
                        }
                    />
                    <span>Allow guests to play without signing in</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                    <Checkbox
                        checked={form.data.show_correct_answers}
                        onCheckedChange={(checked) =>
                            form.setData(
                                'show_correct_answers',
                                Boolean(checked),
                            )
                        }
                    />
                    <span>Show correct answers & explanations on results</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                    <Checkbox
                        checked={form.data.shuffle_questions}
                        onCheckedChange={(checked) =>
                            form.setData('shuffle_questions', Boolean(checked))
                        }
                    />
                    <span>Shuffle question order per attempt</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                    <Checkbox
                        checked={form.data.shuffle_options}
                        onCheckedChange={(checked) =>
                            form.setData('shuffle_options', Boolean(checked))
                        }
                    />
                    <span>Shuffle answer options per attempt</span>
                </label>
            </div>

            <div className="flex justify-end">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Saving...' : submitLabel}
                </Button>
            </div>
        </form>
    );
}
