import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    CheckCircle2,
    Clock,
    Compass,
    History,
    Play,
    RotateCcw,
    TrendingUp,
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
import {
    categoryColorClasses,
    difficultyStyles,
    formatDuration,
} from '@/lib/quiz-helpers';
import { dashboard, myAttempts } from '@/routes';
import {
    result as attemptResult,
    show as attemptShow,
} from '@/routes/attempts';
import { index as quizzesIndex, show as showQuiz } from '@/routes/quizzes';
import type { Quiz, QuizAttemptSummary } from '@/types';

type DashboardProps = {
    stats: {
        totalAttempts: number;
        passedAttempts: number;
        passRate: number;
        avgScore: number;
        bestScore: number;
    };
    inProgressAttempts: QuizAttemptSummary[];
    recentAttempts: QuizAttemptSummary[];
    recommendedQuizzes: Quiz[];
};

export default function Dashboard({
    stats,
    inProgressAttempts,
    recentAttempts,
    recommendedQuizzes,
}: DashboardProps) {
    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            My Quiz Dashboard
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Track your scores, resume unfinished quizzes, and
                            explore new topics.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={quizzesIndex()} prefetch>
                            <Compass className="size-4" />
                            Browse Quizzes
                        </Link>
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Completed Quizzes
                            </CardTitle>
                            <History className="size-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-bold">
                                {stats.totalAttempts}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {stats.passedAttempts} passed
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Average Score
                            </CardTitle>
                            <TrendingUp className="size-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-bold">
                                {stats.avgScore}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Across all finished attempts
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Pass Rate
                            </CardTitle>
                            <CheckCircle2 className="size-4 text-emerald-500" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-bold">
                                {stats.passRate}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Quizzes meeting pass score
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Personal Best
                            </CardTitle>
                            <Award className="size-4 text-amber-500" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-bold">
                                {stats.bestScore}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Highest score achieved
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {inProgressAttempts.length > 0 && (
                    <Card className="border-sky-500/30 bg-sky-500/5">
                        <CardHeader>
                            <CardTitle className="text-base">
                                Continue In-Progress Quizzes
                            </CardTitle>
                            <CardDescription>
                                Pick up where you left off before time runs out.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3">
                            {inProgressAttempts.map((attempt) => (
                                <div
                                    key={attempt.id}
                                    className="flex items-center justify-between rounded-lg border bg-card p-3.5"
                                >
                                    <div className="min-w-0 pr-3">
                                        <p className="truncate font-medium">
                                            {attempt.quiz?.title}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Started{' '}
                                            {new Date(
                                                attempt.started_at,
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <Button size="sm" asChild>
                                        <Link href={attemptShow(attempt.uuid)}>
                                            <RotateCcw className="size-3.5" />
                                            Resume
                                        </Link>
                                    </Button>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <Card className="lg:col-span-2">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Recent Attempts</CardTitle>
                                <CardDescription>
                                    Your latest completed quiz results.
                                </CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" asChild>
                                <Link href={myAttempts()} prefetch>
                                    View All
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {recentAttempts.length === 0 ? (
                                <div className="py-10 text-center">
                                    <p className="text-sm text-muted-foreground">
                                        You haven't completed any quizzes yet.
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="mt-3"
                                        asChild
                                    >
                                        <Link href={quizzesIndex()}>
                                            Take your first quiz
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {recentAttempts.map((attempt) => (
                                        <div
                                            key={attempt.id}
                                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3.5"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate font-medium">
                                                    {attempt.quiz?.title}
                                                </p>
                                                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                                                    <span>
                                                        {attempt.score}/
                                                        {attempt.max_score} pts
                                                    </span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <Clock className="size-3" />
                                                        {formatDuration(
                                                            attempt.time_spent_seconds,
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        attempt.passed
                                                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                                            : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                                                    }
                                                >
                                                    {attempt.percentage}% ·{' '}
                                                    {attempt.passed
                                                        ? 'Passed'
                                                        : 'Failed'}
                                                </Badge>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={attemptResult(
                                                            attempt.uuid,
                                                        )}
                                                    >
                                                        Review
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Recommended Quizzes</CardTitle>
                            <CardDescription>
                                Ready for a quick challenge?
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {recommendedQuizzes.map((quiz) => {
                                const diff = difficultyStyles[quiz.difficulty];
                                return (
                                    <div
                                        key={quiz.id}
                                        className="rounded-lg border p-3.5 transition-colors hover:border-primary/40"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            {quiz.category && (
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        categoryColorClasses[
                                                            quiz.category.color
                                                        ]
                                                    }
                                                >
                                                    {quiz.category.name}
                                                </Badge>
                                            )}
                                            <Badge
                                                variant="outline"
                                                className={diff.className}
                                            >
                                                {diff.label}
                                            </Badge>
                                        </div>
                                        <p className="mt-2 font-medium">
                                            {quiz.title}
                                        </p>
                                        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                                            <span>
                                                {quiz.questions_count ?? 0}{' '}
                                                questions
                                            </span>
                                            <Link
                                                href={showQuiz(quiz.slug)}
                                                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                                            >
                                                <Play className="size-3" />
                                                Play
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
