import { Head, Link, router } from '@inertiajs/react';
import { Clock, Compass, Eye, RotateCcw } from 'lucide-react';
import { Pagination } from '@/components/pagination';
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { attemptStatusStyles, formatDuration } from '@/lib/quiz-helpers';
import { dashboard, myAttempts } from '@/routes';
import {
    result as attemptResult,
    show as attemptShow,
} from '@/routes/attempts';
import { index as quizzesIndex, show as showQuiz } from '@/routes/quizzes';
import type { PaginatedResponse, QuizAttemptSummary } from '@/types';

type MyAttemptsProps = {
    attempts: PaginatedResponse<QuizAttemptSummary>;
    filters: {
        status: string;
    };
};

export default function MyAttempts({ attempts, filters }: MyAttemptsProps) {
    const handleStatusFilter = (status: string) => {
        router.get(myAttempts.url(), status === 'all' ? {} : { status }, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title="My Attempts" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            My Attempt History
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Review past quiz results or resume active attempts.
                        </p>
                    </div>

                    <div className="w-full sm:w-56">
                        <Select
                            value={filters.status || 'all'}
                            onValueChange={handleStatusFilter}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All Statuses
                                </SelectItem>
                                <SelectItem value="completed">
                                    Completed
                                </SelectItem>
                                <SelectItem value="in_progress">
                                    In Progress
                                </SelectItem>
                                <SelectItem value="timed_out">
                                    Timed Out
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Attempts ({attempts.total})</CardTitle>
                        <CardDescription>
                            Click Review to see detailed question breakdowns and
                            explanations.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {attempts.data.length === 0 ? (
                            <div className="py-12 text-center">
                                <p className="text-sm text-muted-foreground">
                                    No quiz attempts found.
                                </p>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="mt-3"
                                    asChild
                                >
                                    <Link href={quizzesIndex()}>
                                        <Compass className="size-4" />
                                        Explore Quizzes
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b text-xs text-muted-foreground uppercase">
                                        <tr>
                                            <th className="py-3 pr-4">Quiz</th>
                                            <th className="py-3 pr-4">
                                                Status
                                            </th>
                                            <th className="py-3 pr-4">Score</th>
                                            <th className="py-3 pr-4">Time</th>
                                            <th className="py-3 pr-4">Date</th>
                                            <th className="py-3 text-right">
                                                Action
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {attempts.data.map((attempt) => {
                                            const statusMeta =
                                                attemptStatusStyles[
                                                    attempt.status
                                                ];
                                            const isInProgress =
                                                attempt.status ===
                                                'in_progress';

                                            return (
                                                <tr
                                                    key={attempt.id}
                                                    className="hover:bg-muted/30"
                                                >
                                                    <td className="py-3 pr-4 font-medium">
                                                        {attempt.quiz ? (
                                                            <Link
                                                                href={showQuiz(
                                                                    attempt.quiz
                                                                        .slug,
                                                                )}
                                                                className="hover:text-primary hover:underline"
                                                            >
                                                                {
                                                                    attempt.quiz
                                                                        .title
                                                                }
                                                            </Link>
                                                        ) : (
                                                            'Quiz'
                                                        )}
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        <Badge
                                                            variant="outline"
                                                            className={
                                                                statusMeta.className
                                                            }
                                                        >
                                                            {statusMeta.label}
                                                        </Badge>
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        {isInProgress ? (
                                                            <span className="text-muted-foreground">
                                                                —
                                                            </span>
                                                        ) : (
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-semibold">
                                                                    {
                                                                        attempt.percentage
                                                                    }
                                                                    %
                                                                </span>
                                                                <Badge
                                                                    variant="outline"
                                                                    className={
                                                                        attempt.passed
                                                                            ? 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                                                                            : 'border-rose-500/30 text-rose-600 dark:text-rose-400'
                                                                    }
                                                                >
                                                                    {attempt.passed
                                                                        ? 'Pass'
                                                                        : 'Fail'}
                                                                </Badge>
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-3 pr-4 text-muted-foreground">
                                                        {isInProgress ? (
                                                            '—'
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1">
                                                                <Clock className="size-3.5" />
                                                                {formatDuration(
                                                                    attempt.time_spent_seconds,
                                                                )}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 pr-4 text-muted-foreground">
                                                        {new Date(
                                                            attempt.started_at,
                                                        ).toLocaleDateString()}
                                                    </td>
                                                    <td className="py-3 text-right">
                                                        {isInProgress ? (
                                                            <Button
                                                                size="sm"
                                                                asChild
                                                            >
                                                                <Link
                                                                    href={attemptShow(
                                                                        attempt.uuid,
                                                                    )}
                                                                >
                                                                    <RotateCcw className="size-3.5" />
                                                                    Resume
                                                                </Link>
                                                            </Button>
                                                        ) : (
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
                                                                    <Eye className="size-3.5" />
                                                                    Review
                                                                </Link>
                                                            </Button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Pagination links={attempts.links} />
            </div>
        </>
    );
}

MyAttempts.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'My Attempts', href: myAttempts() },
    ],
};
