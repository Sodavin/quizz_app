import { router, useForm } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    CheckCircle2,
    Pencil,
    Plus,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { questionTypeLabels } from '@/lib/quiz-helpers';
import {
    destroy as destroyQuestion,
    reorder as reorderQuestions,
    store as storeQuestion,
    update as updateQuestion,
} from '@/routes/admin/quizzes/questions';
import type { QuestionType, QuizQuestion } from '@/types';

type DraftOption = {
    option_text: string;
    is_correct: boolean;
};

const defaultOptionsForType = (type: QuestionType): DraftOption[] => {
    if (type === 'true_false') {
        return [
            { option_text: 'True', is_correct: true },
            { option_text: 'False', is_correct: false },
        ];
    }

    return [
        { option_text: '', is_correct: true },
        { option_text: '', is_correct: false },
        { option_text: '', is_correct: false },
        { option_text: '', is_correct: false },
    ];
};

export function QuestionBuilder({
    quizId,
    questions,
}: {
    quizId: number;
    questions: QuizQuestion[];
}) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState<QuizQuestion | null>(
        null,
    );

    const form = useForm<{
        question_text: string;
        type: QuestionType;
        points: string;
        explanation: string;
        options: DraftOption[];
    }>({
        question_text: '',
        type: 'single_choice',
        points: '1',
        explanation: '',
        options: defaultOptionsForType('single_choice'),
    });

    const openCreate = () => {
        setEditingQuestion(null);
        form.clearErrors();
        form.setData({
            question_text: '',
            type: 'single_choice',
            points: '1',
            explanation: '',
            options: defaultOptionsForType('single_choice'),
        });
        setDialogOpen(true);
    };

    const openEdit = (question: QuizQuestion) => {
        setEditingQuestion(question);
        form.clearErrors();
        form.setData({
            question_text: question.question_text,
            type: question.type,
            points: String(question.points),
            explanation: question.explanation ?? '',
            options: question.options.map((o) => ({
                option_text: o.option_text,
                is_correct: Boolean(o.is_correct),
            })),
        });
        setDialogOpen(true);
    };

    const handleTypeChange = (type: QuestionType) => {
        if (type === 'true_false') {
            form.setData({
                ...form.data,
                type,
                options: defaultOptionsForType('true_false'),
            });
            return;
        }

        const nextOptions =
            form.data.type === 'true_false'
                ? defaultOptionsForType(type)
                : form.data.options;

        if (type === 'single_choice') {
            let foundCorrect = false;
            const normalized = nextOptions.map((opt) => {
                if (opt.is_correct && !foundCorrect) {
                    foundCorrect = true;
                    return opt;
                }
                return { ...opt, is_correct: false };
            });
            form.setData({ ...form.data, type, options: normalized });
            return;
        }

        form.setData({ ...form.data, type, options: nextOptions });
    };

    const toggleOptionCorrect = (index: number, checked: boolean) => {
        const updated = form.data.options.map((opt, idx) => {
            if (form.data.type === 'multiple_choice') {
                return idx === index ? { ...opt, is_correct: checked } : opt;
            }
            return { ...opt, is_correct: idx === index };
        });
        form.setData('options', updated);
    };

    const updateOptionText = (index: number, text: string) => {
        const updated = form.data.options.map((opt, idx) =>
            idx === index ? { ...opt, option_text: text } : opt,
        );
        form.setData('options', updated);
    };

    const addOption = () => {
        if (form.data.options.length >= 8) {
            return;
        }
        form.setData('options', [
            ...form.data.options,
            { option_text: '', is_correct: false },
        ]);
    };

    const removeOption = (index: number) => {
        if (form.data.options.length <= 2) {
            return;
        }
        form.setData(
            'options',
            form.data.options.filter((_, idx) => idx !== index),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        form.transform((data) => ({
            ...data,
            points: Number(data.points),
        }));

        if (editingQuestion) {
            form.patch(
                updateQuestion.url({
                    quiz: quizId,
                    question: editingQuestion.id,
                }),
                {
                    preserveScroll: true,
                    onSuccess: () => setDialogOpen(false),
                },
            );
        } else {
            form.post(storeQuestion.url(quizId), {
                preserveScroll: true,
                onSuccess: () => setDialogOpen(false),
            });
        }
    };

    const handleDelete = (questionId: number) => {
        if (!window.confirm('Delete this question?')) {
            return;
        }

        router.delete(
            destroyQuestion.url({ quiz: quizId, question: questionId }),
            { preserveScroll: true },
        );
    };

    const moveQuestion = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= questions.length) {
            return;
        }

        const reordered = [...questions];
        const [moved] = reordered.splice(index, 1);
        reordered.splice(target, 0, moved);

        router.post(
            reorderQuestions.url(quizId),
            { question_ids: reordered.map((q) => q.id) },
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Card>
                <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle>Questions ({questions.length})</CardTitle>
                        <CardDescription>
                            Add single choice, multi-select, or true/false
                            questions. At least 1 question is required to
                            publish.
                        </CardDescription>
                    </div>
                    <Button onClick={openCreate}>
                        <Plus className="size-4" />
                        Add Question
                    </Button>
                </CardHeader>

                <CardContent className="space-y-4">
                    {questions.length === 0 ? (
                        <div className="rounded-xl border border-dashed py-12 text-center">
                            <p className="font-medium">No questions yet</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Click "Add Question" to build your quiz.
                            </p>
                        </div>
                    ) : (
                        questions.map((question, idx) => (
                            <div
                                key={question.id}
                                className="rounded-xl border bg-card p-4"
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="space-y-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant="secondary">
                                                Q{idx + 1}
                                            </Badge>
                                            <Badge variant="outline">
                                                {
                                                    questionTypeLabels[
                                                        question.type
                                                    ]
                                                }
                                            </Badge>
                                            <Badge variant="outline">
                                                {question.points}{' '}
                                                {question.points === 1
                                                    ? 'pt'
                                                    : 'pts'}
                                            </Badge>
                                        </div>
                                        <p className="font-medium">
                                            {question.question_text}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            disabled={idx === 0}
                                            onClick={() =>
                                                moveQuestion(idx, -1)
                                            }
                                            title="Move up"
                                        >
                                            <ArrowUp className="size-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            disabled={
                                                idx === questions.length - 1
                                            }
                                            onClick={() => moveQuestion(idx, 1)}
                                            title="Move down"
                                        >
                                            <ArrowDown className="size-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => openEdit(question)}
                                            title="Edit question"
                                        >
                                            <Pencil className="size-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                                handleDelete(question.id)
                                            }
                                            title="Delete question"
                                            className="text-destructive hover:text-destructive"
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                </div>

                                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {question.options.map((opt) => (
                                        <div
                                            key={opt.id}
                                            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                                                opt.is_correct
                                                    ? 'border-emerald-500/40 bg-emerald-500/10 font-medium text-emerald-800 dark:text-emerald-200'
                                                    : 'border-border bg-muted/20 text-muted-foreground'
                                            }`}
                                        >
                                            <span>{opt.option_text}</span>
                                            {opt.is_correct && (
                                                <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {question.explanation && (
                                    <p className="mt-3 text-xs text-muted-foreground">
                                        <span className="font-semibold text-foreground">
                                            Explanation:{' '}
                                        </span>
                                        {question.explanation}
                                    </p>
                                )}
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingQuestion ? 'Edit Question' : 'Add Question'}
                        </DialogTitle>
                        <DialogDescription>
                            Configure the question prompt, type, points, and
                            correct answer option(s).
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Question Type</Label>
                                <Select
                                    value={form.data.type}
                                    onValueChange={(val) =>
                                        handleTypeChange(val as QuestionType)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="single_choice">
                                            Single Choice (1 correct)
                                        </SelectItem>
                                        <SelectItem value="multiple_choice">
                                            Multiple Choice (1+ correct)
                                        </SelectItem>
                                        <SelectItem value="true_false">
                                            True / False
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.type} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="points">Points</Label>
                                <Input
                                    id="points"
                                    type="number"
                                    min={1}
                                    max={100}
                                    value={form.data.points}
                                    onChange={(e) =>
                                        form.setData('points', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={form.errors.points} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="question_text">Question Text</Label>
                            <textarea
                                id="question_text"
                                rows={2}
                                value={form.data.question_text}
                                onChange={(e) =>
                                    form.setData(
                                        'question_text',
                                        e.target.value,
                                    )
                                }
                                placeholder="Enter the question prompt..."
                                required
                                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                            />
                            <InputError message={form.errors.question_text} />
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label>Answer Options (check correct)</Label>
                                {form.data.type !== 'true_false' &&
                                    form.data.options.length < 8 && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={addOption}
                                        >
                                            <Plus className="size-3.5" />
                                            Add Option
                                        </Button>
                                    )}
                            </div>

                            <div className="space-y-2">
                                {form.data.options.map((opt, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-center gap-2"
                                    >
                                        <Checkbox
                                            checked={opt.is_correct}
                                            onCheckedChange={(checked) =>
                                                toggleOptionCorrect(
                                                    idx,
                                                    Boolean(checked),
                                                )
                                            }
                                            aria-label={`Mark option ${idx + 1} as correct`}
                                        />
                                        <Input
                                            value={opt.option_text}
                                            onChange={(e) =>
                                                updateOptionText(
                                                    idx,
                                                    e.target.value,
                                                )
                                            }
                                            placeholder={`Option ${idx + 1}`}
                                            readOnly={
                                                form.data.type === 'true_false'
                                            }
                                            required
                                        />
                                        {form.data.type !== 'true_false' &&
                                            form.data.options.length > 2 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() =>
                                                        removeOption(idx)
                                                    }
                                                >
                                                    <Trash2 className="size-4 text-muted-foreground" />
                                                </Button>
                                            )}
                                    </div>
                                ))}
                            </div>
                            <InputError message={form.errors.options} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="explanation">
                                Explanation (optional, shown on result review)
                            </Label>
                            <textarea
                                id="explanation"
                                rows={2}
                                value={form.data.explanation}
                                onChange={(e) =>
                                    form.setData('explanation', e.target.value)
                                }
                                placeholder="Why is this answer correct?"
                                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                            />
                            <InputError message={form.errors.explanation} />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing
                                    ? 'Saving...'
                                    : editingQuestion
                                      ? 'Update Question'
                                      : 'Add Question'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
