import { Form, Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Award,
    CheckCircle2,
    Clock,
    HelpCircle,
    Lock,
    Play,
    RotateCcw,
    ShieldAlert,
    Trophy,
    UserRound,
} from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import {
    categoryColorClasses,
    difficultyStyles,
    formatDuration,
    getCategoryImage,
} from '@/lib/quiz-helpers';
import { login, register } from '@/routes';
import {
    result as attemptResult,
    show as attemptShow,
} from '@/routes/attempts';
import { index as quizzesIndex, start as startQuiz } from '@/routes/quizzes';
export default function QuizShow({
    quiz,
    activeAttemptUuid,
    userAttemptsCount,
    userBestAttempt,
    canStart,
    leaderboard,
}) {
    const { auth } = usePage().props;
    const diff = difficultyStyles[quiz.difficulty];
    return (
        <>
            <Head title={quiz.title} />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="mb-6">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href={quizzesIndex()} prefetch>
                            <ArrowLeft className="size-4" />
                            Back to Quizzes
                        </Link>
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card className="overflow-hidden pt-0">
                            <div className="aspect-[21/9] w-full overflow-hidden border-b border-border/60 bg-muted/30">
                                <img
                                    src={getCategoryImage(quiz.category?.slug)}
                                    alt={quiz.category?.name ?? quiz.title}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            <CardHeader className="space-y-4 pt-6">
                                <div className="flex flex-wrap items-center gap-2">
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
                                    {quiz.allow_guest ? (
                                        <Badge variant="secondary">
                                            Guest Friendly
                                        </Badge>
                                    ) : (
                                        <Badge
                                            variant="secondary"
                                            className="gap-1"
                                        >
                                            <Lock className="size-3" />
                                            Members Only
                                        </Badge>
                                    )}
                                </div>

                                <div>
                                    <CardTitle className="text-2xl sm:text-3xl">
                                        {quiz.title}
                                    </CardTitle>
                                    <CardDescription className="mt-2 text-base">
                                        {quiz.description ||
                                            'Challenge yourself with this quiz and test your mastery.'}
                                    </CardDescription>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    <div className="rounded-lg border bg-muted/30 p-3">
                                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                            <HelpCircle className="size-3.5" />
                                            Questions
                                        </div>
                                        <p className="mt-1 text-lg font-semibold">
                                            {quiz.questions_count ?? 0}
                                        </p>
                                    </div>
                                    <div className="rounded-lg border bg-muted/30 p-3">
                                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                            <Clock className="size-3.5" />
                                            Time Limit
                                        </div>
                                        <p className="mt-1 text-lg font-semibold">
                                            {quiz.time_limit_minutes
                                                ? `${quiz.time_limit_minutes} min`
                                                : 'Untimed'}
                                        </p>
                                    </div>
                                    <div className="rounded-lg border bg-muted/30 p-3">
                                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                            <CheckCircle2 className="size-3.5" />
                                            Pass Score
                                        </div>
                                        <p className="mt-1 text-lg font-semibold">
                                            {quiz.passing_score}%
                                        </p>
                                    </div>
                                    <div className="rounded-lg border bg-muted/30 p-3">
                                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                            <Award className="size-3.5" />
                                            Total Points
                                        </div>
                                        <p className="mt-1 text-lg font-semibold">
                                            {quiz.questions_sum_points ?? 0}
                                        </p>
                                    </div>
                                </div>

                                {quiz.max_attempts !== null && (
                                    <p className="text-sm text-muted-foreground">
                                        Attempt limit:{' '}
                                        <span className="font-medium text-foreground">
                                            {auth.user
                                                ? `${userAttemptsCount} / ${quiz.max_attempts} used`
                                                : `${quiz.max_attempts} attempts per member`}
                                        </span>
                                    </p>
                                )}

                                {activeAttemptUuid ? (
                                    <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4">
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <p className="font-semibold text-sky-900 dark:text-sky-200">
                                                    You have an attempt in
                                                    progress
                                                </p>
                                                <p className="text-xs text-sky-800/80 dark:text-sky-300/80">
                                                    Pick up right where you left
                                                    off.
                                                </p>
                                            </div>
                                            <Button asChild>
                                                <Link
                                                    href={attemptShow(
                                                        activeAttemptUuid,
                                                    )}
                                                >
                                                    <RotateCcw className="size-4" />
                                                    Resume Quiz
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ) : !auth.user && !quiz.allow_guest ? (
                                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5">
                                        <div className="flex items-start gap-3">
                                            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                                            <div className="space-y-3">
                                                <div>
                                                    <p className="font-semibold">
                                                        Sign in required for
                                                        this quiz
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        This quiz tracks member
                                                        attempts and limits
                                                        retakes. Log in or
                                                        create a free account to
                                                        play.
                                                    </p>
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    <Button asChild>
                                                        <Link href={login()}>
                                                            Log in
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        asChild
                                                    >
                                                        <Link href={register()}>
                                                            Create Account
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : !canStart ? (
                                    <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
                                        {(quiz.questions_count ?? 0) === 0
                                            ? 'This quiz has no questions available yet.'
                                            : `You have reached the maximum of ${quiz.max_attempts} attempt(s) for this quiz.`}
                                    </div>
                                ) : (
                                    <Form
                                        {...startQuiz.form(quiz.slug)}
                                        className="space-y-4 rounded-xl border bg-muted/20 p-5"
                                    >
                                        {({ errors, processing }) => (
                                            <>
                                                {!auth.user && (
                                                    <div className="space-y-2">
                                                        <Label htmlFor="guest_name">
                                                            Your Display Name
                                                            (optional)
                                                        </Label>
                                                        <div className="relative">
                                                            <UserRound className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                                            <Input
                                                                id="guest_name"
                                                                name="guest_name"
                                                                placeholder="Guest Player"
                                                                maxLength={60}
                                                                className="pl-9"
                                                            />
                                                        </div>
                                                        <p className="text-xs text-muted-foreground">
                                                            Shown on the quiz
                                                            leaderboard when you
                                                            finish.
                                                        </p>
                                                        <InputError
                                                            message={
                                                                errors.guest_name
                                                            }
                                                        />
                                                    </div>
                                                )}

                                                <InputError
                                                    message={errors.quiz}
                                                />

                                                <Button
                                                    type="submit"
                                                    size="lg"
                                                    disabled={processing}
                                                    className="w-full sm:w-auto"
                                                >
                                                    {processing ? (
                                                        <Spinner className="size-4" />
                                                    ) : (
                                                        <Play className="size-4" />
                                                    )}
                                                    {processing
                                                        ? 'Starting Quiz...'
                                                        : 'Start Quiz Now'}
                                                </Button>
                                            </>
                                        )}
                                    </Form>
                                )}
                            </CardContent>
                        </Card>

                        {userBestAttempt && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        Your Best Attempt
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-wrap items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="text-2xl font-bold">
                                            {userBestAttempt.percentage}%
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            <p>
                                                Score: {userBestAttempt.score} /{' '}
                                                {userBestAttempt.max_score} pts
                                            </p>
                                            <p>
                                                Time:{' '}
                                                {formatDuration(
                                                    userBestAttempt.time_spent_seconds,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="sm" asChild>
                                        <Link
                                            href={attemptResult(
                                                userBestAttempt.uuid,
                                            )}
                                        >
                                            Review Result
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    <div>
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <Trophy className="size-5 text-amber-500" />
                                    Top Scores
                                </CardTitle>
                                <CardDescription>
                                    Highest ranked attempts on this quiz.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {leaderboard.length === 0 ? (
                                    <p className="py-6 text-center text-sm text-muted-foreground">
                                        No completed attempts yet. Be the first!
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {leaderboard.map((entry, idx) => (
                                            <div
                                                key={entry.id}
                                                className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2.5 text-sm"
                                            >
                                                <div className="flex items-center gap-2.5 overflow-hidden">
                                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                                                        {idx + 1}
                                                    </span>
                                                    <div className="truncate">
                                                        <p className="truncate font-medium">
                                                            {entry.player_name}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {formatDuration(
                                                                entry.time_spent_seconds,
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-semibold">
                                                        {entry.percentage}%
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {entry.score}/
                                                        {entry.max_score}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}
