import { Head, router } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    Flag,
    Send,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatTimer, questionTypeLabels } from '@/lib/quiz-helpers';
import {
    progress as saveAttemptProgress,
    submit as submitAttempt,
} from '@/routes/attempts';
import type { Category, QuestionType, QuizDifficulty } from '@/types';

type PlayerQuestion = {
    id: number;
    question_text: string;
    type: QuestionType;
    points: number;
    options: {
        id: number;
        option_text: string;
    }[];
};

type TakeProps = {
    attempt: {
        uuid: string;
        status: string;
        guest_name: string | null;
        started_at: string;
        expires_at: string | null;
        remaining_seconds: number | null;
    };
    quiz: {
        id: number;
        title: string;
        slug: string;
        difficulty: QuizDifficulty;
        time_limit_minutes: number | null;
        passing_score: number;
        category: Category | null;
    };
    questions: PlayerQuestion[];
    savedAnswers: Record<number, number[]>;
};

export default function AttemptTake({
    attempt,
    quiz,
    questions,
    savedAnswers,
}: TakeProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number[]>>(() => {
        const initial: Record<number, number[]> = {};
        for (const q of questions) {
            initial[q.id] = savedAnswers[q.id] ?? [];
        }
        return initial;
    });
    const [flagged, setFlagged] = useState<Record<number, boolean>>({});
    const [remainingSeconds, setRemainingSeconds] = useState<number | null>(
        attempt.remaining_seconds,
    );
    const [submitting, setSubmitting] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>(
        'idle',
    );
    const hasAutoSubmitted = useRef(false);
    const answersRef = useRef(answers);
    answersRef.current = answers;

    const currentQuestion = questions[currentIndex];

    const answeredCount = useMemo(
        () => questions.filter((q) => (answers[q.id] ?? []).length > 0).length,
        [questions, answers],
    );

    const unansweredCount = questions.length - answeredCount;

    const doSubmit = useCallback(
        (timedOut = false) => {
            if (hasAutoSubmitted.current && timedOut) {
                return;
            }
            if (timedOut) {
                hasAutoSubmitted.current = true;
            }

            setSubmitting(true);
            setConfirmOpen(false);

            router.post(
                submitAttempt.url(attempt.uuid),
                {
                    answers: answersRef.current,
                    timed_out: timedOut,
                },
                {
                    onFinish: () => setSubmitting(false),
                },
            );
        },
        [attempt.uuid],
    );

    // Countdown timer if quiz has a time limit
    useEffect(() => {
        if (remainingSeconds === null) {
            return;
        }

        if (remainingSeconds <= 0) {
            doSubmit(true);
            return;
        }

        const interval = window.setInterval(() => {
            setRemainingSeconds((prev) => {
                if (prev === null) {
                    return null;
                }
                if (prev <= 1) {
                    window.clearInterval(interval);
                    doSubmit(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => window.clearInterval(interval);
    }, [remainingSeconds === null, doSubmit]);

    // Auto-save progress debounced
    const persistProgress = useCallback(
        async (nextAnswers: Record<number, number[]>) => {
            try {
                setSaveState('saving');
                const csrfToken = document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content');

                const res = await fetch(saveAttemptProgress.url(attempt.uuid), {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                    },
                    body: JSON.stringify({ answers: nextAnswers }),
                });

                if (res.ok) {
                    const data = (await res.json()) as {
                        finished?: boolean;
                        redirect?: string;
                    };
                    if (data.finished && data.redirect) {
                        router.visit(data.redirect);
                        return;
                    }
                    setSaveState('saved');
                }
            } catch {
                setSaveState('idle');
            }
        },
        [attempt.uuid],
    );

    const selectOption = (question: PlayerQuestion, optionId: number) => {
        setAnswers((prev) => {
            const current = prev[question.id] ?? [];
            let updated: number[];

            if (question.type === 'multiple_choice') {
                updated = current.includes(optionId)
                    ? current.filter((id) => id !== optionId)
                    : [...current, optionId];
            } else {
                updated = [optionId];
            }

            const next = { ...prev, [question.id]: updated };
            void persistProgress(next);
            return next;
        });
    };

    const toggleFlag = (questionId: number) => {
        setFlagged((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
    };

    if (!currentQuestion) {
        return null;
    }

    const selectedForCurrent = answers[currentQuestion.id] ?? [];
    const progressPct = Math.round((answeredCount / questions.length) * 100);
    const isLowTime = remainingSeconds !== null && remainingSeconds <= 60;

    return (
        <>
            <Head title={`Playing: ${quiz.title}`} />

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-6 flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold">{quiz.title}</h1>
                            {attempt.guest_name && (
                                <Badge variant="secondary">
                                    Playing as {attempt.guest_name}
                                </Badge>
                            )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            {answeredCount} of {questions.length} answered (
                            {progressPct}%)
                            {saveState === 'saving' && ' · Saving...'}
                            {saveState === 'saved' && ' · Progress saved'}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {remainingSeconds !== null && (
                            <div
                                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold ${
                                    isLowTime
                                        ? 'animate-pulse border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                        : 'bg-muted/50 text-foreground'
                                }`}
                            >
                                <Clock className="size-4" />
                                {formatTimer(remainingSeconds)}
                            </div>
                        )}

                        <Button
                            onClick={() => setConfirmOpen(true)}
                            disabled={submitting}
                        >
                            <Send className="size-4" />
                            Finish & Submit
                        </Button>
                    </div>
                </div>

                <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                    />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                    <div className="lg:col-span-3">
                        <Card>
                            <CardHeader className="space-y-3 border-b">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="secondary">
                                            Question {currentIndex + 1} of{' '}
                                            {questions.length}
                                        </Badge>
                                        <Badge variant="outline">
                                            {
                                                questionTypeLabels[
                                                    currentQuestion.type
                                                ]
                                            }
                                        </Badge>
                                        <Badge variant="outline">
                                            {currentQuestion.points}{' '}
                                            {currentQuestion.points === 1
                                                ? 'pt'
                                                : 'pts'}
                                        </Badge>
                                    </div>

                                    <Button
                                        type="button"
                                        variant={
                                            flagged[currentQuestion.id]
                                                ? 'secondary'
                                                : 'ghost'
                                        }
                                        size="sm"
                                        onClick={() =>
                                            toggleFlag(currentQuestion.id)
                                        }
                                    >
                                        <Flag
                                            className={`size-4 ${
                                                flagged[currentQuestion.id]
                                                    ? 'fill-amber-500 text-amber-500'
                                                    : ''
                                            }`}
                                        />
                                        {flagged[currentQuestion.id]
                                            ? 'Flagged'
                                            : 'Flag'}
                                    </Button>
                                </div>

                                <CardTitle className="text-xl leading-relaxed">
                                    {currentQuestion.question_text}
                                </CardTitle>
                                {currentQuestion.type === 'multiple_choice' && (
                                    <p className="text-xs text-muted-foreground">
                                        Select all options that apply.
                                    </p>
                                )}
                            </CardHeader>

                            <CardContent className="space-y-3 pt-6">
                                {currentQuestion.options.map(
                                    (option, optIdx) => {
                                        const isSelected =
                                            selectedForCurrent.includes(
                                                option.id,
                                            );
                                        const letter = String.fromCharCode(
                                            65 + optIdx,
                                        );

                                        return (
                                            <button
                                                key={option.id}
                                                type="button"
                                                onClick={() =>
                                                    selectOption(
                                                        currentQuestion,
                                                        option.id,
                                                    )
                                                }
                                                className={`flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition-all ${
                                                    isSelected
                                                        ? 'border-primary bg-primary/10 ring-2 ring-primary/20'
                                                        : 'border-border hover:border-primary/40 hover:bg-muted/40'
                                                }`}
                                            >
                                                <span
                                                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg border text-sm font-semibold ${
                                                        isSelected
                                                            ? 'border-primary bg-primary text-primary-foreground'
                                                            : 'border-border bg-background text-muted-foreground'
                                                    }`}
                                                >
                                                    {letter}
                                                </span>
                                                <span className="flex-1 text-sm font-medium sm:text-base">
                                                    {option.option_text}
                                                </span>
                                                {isSelected && (
                                                    <CheckCircle2 className="size-5 shrink-0 text-primary" />
                                                )}
                                            </button>
                                        );
                                    },
                                )}
                            </CardContent>

                            <CardFooter className="flex items-center justify-between border-t pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={currentIndex === 0}
                                    onClick={() =>
                                        setCurrentIndex((i) =>
                                            Math.max(0, i - 1),
                                        )
                                    }
                                >
                                    <ChevronLeft className="size-4" />
                                    Previous
                                </Button>

                                {currentIndex < questions.length - 1 ? (
                                    <Button
                                        type="button"
                                        onClick={() =>
                                            setCurrentIndex((i) =>
                                                Math.min(
                                                    questions.length - 1,
                                                    i + 1,
                                                ),
                                            )
                                        }
                                    >
                                        Next
                                        <ChevronRight className="size-4" />
                                    </Button>
                                ) : (
                                    <Button
                                        type="button"
                                        onClick={() => setConfirmOpen(true)}
                                        disabled={submitting}
                                    >
                                        <Send className="size-4" />
                                        Review & Submit
                                    </Button>
                                )}
                            </CardFooter>
                        </Card>
                    </div>

                    <div>
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm font-semibold">
                                    Question Navigator
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-5 gap-2">
                                    {questions.map((q, idx) => {
                                        const isAnswered =
                                            (answers[q.id] ?? []).length > 0;
                                        const isCurrent = idx === currentIndex;
                                        const isFlagged = Boolean(
                                            flagged[q.id],
                                        );

                                        return (
                                            <button
                                                key={q.id}
                                                type="button"
                                                onClick={() =>
                                                    setCurrentIndex(idx)
                                                }
                                                className={`relative flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition-all ${
                                                    isCurrent
                                                        ? 'border-primary bg-primary text-primary-foreground ring-2 ring-primary/30'
                                                        : isAnswered
                                                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                                          : 'border-border bg-background hover:bg-muted'
                                                }`}
                                            >
                                                {idx + 1}
                                                {isFlagged && (
                                                    <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-amber-500" />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="mt-4 space-y-1.5 border-t pt-3 text-xs text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <span className="size-3 rounded border border-emerald-500/40 bg-emerald-500/20" />
                                        Answered ({answeredCount})
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="size-3 rounded border border-border bg-background" />
                                        Unanswered ({unansweredCount})
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="size-2.5 rounded-full bg-amber-500" />
                                        Flagged for review
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Submit your quiz attempt?</DialogTitle>
                        <DialogDescription>
                            {unansweredCount > 0 ? (
                                <span className="mt-2 flex items-start gap-2 text-amber-600 dark:text-amber-400">
                                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                                    <span>
                                        You still have {unansweredCount}{' '}
                                        unanswered{' '}
                                        {unansweredCount === 1
                                            ? 'question'
                                            : 'questions'}
                                        . Unanswered questions receive 0 points.
                                    </span>
                                </span>
                            ) : (
                                'You have answered all questions. Ready to calculate your final score!'
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setConfirmOpen(false)}
                        >
                            Keep Reviewing
                        </Button>
                        <Button
                            onClick={() => doSubmit(false)}
                            disabled={submitting}
                        >
                            {submitting ? 'Submitting...' : 'Confirm & Submit'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
