import { Head, Link, usePage } from '@inertiajs/react';
import {
    Award,
    CheckCircle2,
    Clock,
    Compass,
    LayoutDashboard,
    RotateCcw,
    Sparkles,
    Trophy,
    XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { formatDuration } from '@/lib/quiz-helpers';
import { dashboard, leaderboard, register } from '@/routes';
import { index as quizzesIndex, show as showQuiz } from '@/routes/quizzes';
import type { Category, QuestionType, QuizDifficulty } from '@/types';

type ResultBreakdownItem = {
    id: number;
    question_text: string;
    type: QuestionType;
    points: number;
    points_earned: number;
    is_correct: boolean;
    explanation: string | null;
    selected_option_ids: number[];
    options: {
        id: number;
        option_text: string;
        is_correct: boolean | null;
    }[];
};

type ResultProps = {
    attempt: {
        uuid: string;
        status: string;
        player_name: string;
        is_guest: boolean;
        score: number;
        max_score: number;
        percentage: number;
        passed: boolean;
        time_spent_seconds: number;
        completed_at: string | null;
        correct_count: number;
        total_questions: number;
    };
    quiz: {
        id: number;
        title: string;
        slug: string;
        difficulty: QuizDifficulty;
        passing_score: number;
        show_correct_answers: boolean;
        category: Category | null;
    };
    breakdown: ResultBreakdownItem[];
};

export default function AttemptResult({
    attempt,
    quiz,
    breakdown,
}: ResultProps) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title={`Results: ${quiz.title}`} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
                <Card
                    className={`overflow-hidden border-2 ${
                        attempt.passed
                            ? 'border-emerald-500/40'
                            : 'border-rose-500/40'
                    }`}
                >
                    <CardHeader className="bg-muted/30 pb-6 text-center">
                        <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl bg-background shadow-sm">
                            {attempt.passed ? (
                                <Trophy className="size-7 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                                <Award className="size-7 text-rose-600 dark:text-rose-400" />
                            )}
                        </div>

                        <div className="flex items-center justify-center gap-2">
                            <Badge
                                variant="outline"
                                className={
                                    attempt.passed
                                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                        : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                                }
                            >
                                {attempt.passed ? 'Passed' : 'Not Passed'}
                            </Badge>
                            {attempt.status === 'timed_out' && (
                                <Badge variant="secondary">Timed Out</Badge>
                            )}
                        </div>

                        <CardTitle className="mt-2 text-2xl sm:text-3xl">
                            {quiz.title}
                        </CardTitle>
                        <CardDescription>
                            Completed by {attempt.player_name} · Passing score:{' '}
                            {quiz.passing_score}%
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="pt-6">
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                            <div className="rounded-xl border bg-muted/20 p-4 text-center">
                                <p className="text-xs text-muted-foreground">
                                    Final Score
                                </p>
                                <p className="mt-1 text-2xl font-bold">
                                    {attempt.percentage}%
                                </p>
                            </div>
                            <div className="rounded-xl border bg-muted/20 p-4 text-center">
                                <p className="text-xs text-muted-foreground">
                                    Points
                                </p>
                                <p className="mt-1 text-2xl font-bold">
                                    {attempt.score} / {attempt.max_score}
                                </p>
                            </div>
                            <div className="rounded-xl border bg-muted/20 p-4 text-center">
                                <p className="text-xs text-muted-foreground">
                                    Correct Answers
                                </p>
                                <p className="mt-1 text-2xl font-bold">
                                    {attempt.correct_count} /{' '}
                                    {attempt.total_questions}
                                </p>
                            </div>
                            <div className="rounded-xl border bg-muted/20 p-4 text-center">
                                <p className="text-xs text-muted-foreground">
                                    Time Spent
                                </p>
                                <p className="mt-1 inline-flex items-center gap-1 text-2xl font-bold">
                                    <Clock className="size-4 text-muted-foreground" />
                                    {formatDuration(attempt.time_spent_seconds)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                            <Button asChild>
                                <Link href={showQuiz(quiz.slug)}>
                                    <RotateCcw className="size-4" />
                                    Try Again
                                </Link>
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href={quizzesIndex()}>
                                    <Compass className="size-4" />
                                    More Quizzes
                                </Link>
                            </Button>
                            <Button variant="outline" asChild>
                                <Link
                                    href={leaderboard({
                                        query: { quiz: quiz.slug },
                                    })}
                                >
                                    <Trophy className="size-4" />
                                    Quiz Leaderboard
                                </Link>
                            </Button>
                            {auth.user && (
                                <Button variant="ghost" asChild>
                                    <Link href={dashboard()}>
                                        <LayoutDashboard className="size-4" />
                                        Dashboard
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {!auth.user && (
                    <Card className="mt-6 border-primary/30 bg-primary/5">
                        <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
                            <div className="flex items-start gap-3">
                                <Sparkles className="mt-0.5 size-5 shrink-0 text-primary" />
                                <div>
                                    <p className="font-semibold">
                                        Save your progress & unlock member
                                        quizzes
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Create a free account to track your
                                        attempt history and average scores.
                                    </p>
                                </div>
                            </div>
                            <Button size="sm" asChild>
                                <Link href={register()}>Create Account</Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}

                <div className="mt-8 space-y-4">
                    <h2 className="text-xl font-bold tracking-tight">
                        Question Breakdown
                    </h2>

                    {breakdown.map((item, idx) => (
                        <Card key={item.id}>
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <span>Question {idx + 1}</span>
                                            <span>·</span>
                                            <span>
                                                {item.points_earned} /{' '}
                                                {item.points} pts
                                            </span>
                                        </div>
                                        <CardTitle className="text-base leading-snug">
                                            {item.question_text}
                                        </CardTitle>
                                    </div>
                                    {item.is_correct ? (
                                        <Badge className="shrink-0 gap-1 bg-emerald-600 text-white">
                                            <CheckCircle2 className="size-3.5" />
                                            Correct
                                        </Badge>
                                    ) : (
                                        <Badge
                                            variant="destructive"
                                            className="shrink-0 gap-1"
                                        >
                                            <XCircle className="size-3.5" />
                                            Incorrect
                                        </Badge>
                                    )}
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-2">
                                {item.options.map((opt) => {
                                    const wasSelected =
                                        item.selected_option_ids.includes(
                                            opt.id,
                                        );
                                    const isCorrectOpt =
                                        opt.is_correct === true;

                                    let style = 'border-border bg-background';
                                    if (quiz.show_correct_answers) {
                                        if (isCorrectOpt) {
                                            style =
                                                'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                                        } else if (wasSelected) {
                                            style =
                                                'border-rose-500/40 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                                        }
                                    } else if (wasSelected) {
                                        style = 'border-primary bg-primary/10';
                                    }

                                    return (
                                        <div
                                            key={opt.id}
                                            className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm ${style}`}
                                        >
                                            <span>{opt.option_text}</span>
                                            <div className="flex items-center gap-2 text-xs font-medium">
                                                {wasSelected && (
                                                    <Badge variant="outline">
                                                        Your answer
                                                    </Badge>
                                                )}
                                                {quiz.show_correct_answers &&
                                                    isCorrectOpt && (
                                                        <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                                                    )}
                                            </div>
                                        </div>
                                    );
                                })}

                                {quiz.show_correct_answers &&
                                    item.explanation && (
                                        <div className="mt-3 rounded-lg bg-muted/50 px-3.5 py-2.5 text-xs text-muted-foreground">
                                            <span className="font-semibold text-foreground">
                                                Explanation:{' '}
                                            </span>
                                            {item.explanation}
                                        </div>
                                    )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </>
    );
}
