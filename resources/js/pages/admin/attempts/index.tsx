import { Head, Link, router } from '@inertiajs/react';
import { Clock, Eye, Trash2 } from 'lucide-react';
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
import { dashboard as adminDashboard } from '@/routes/admin';
import {
    destroy as destroyAttempt,
    index as adminAttempts,
} from '@/routes/admin/attempts';
import { result as attemptResult } from '@/routes/attempts';
import type { PaginatedResponse, QuizAttemptSummary } from '@/types';

type AdminAttemptsProps = {
    attempts: PaginatedResponse<QuizAttemptSummary>;
    quizzes: { id: number; title: string }[];
    filters: {
        quiz_id: string;
        status: string;
        type: string;
    };
};

export default function AdminAttemptsIndex({
    attempts,
    quizzes,
    filters,
}: AdminAttemptsProps) {
    const applyFilters = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        router.get(
            adminAttempts.url(),
            {
                quiz_id: merged.quiz_id || undefined,
                status: merged.status || undefined,
                type: merged.type || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleDelete = (attempt: QuizAttemptSummary) => {
        if (!window.confirm('Delete this quiz attempt record?')) {
            return;
        }
        router.delete(destroyAttempt.url(attempt.id), { preserveScroll: true });
    };

    return (
        <>
            <Head title="All Attempts" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Quiz Attempts
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Monitor submissions from registered users and guest
                            players.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Select
                            value={filters.quiz_id || 'all'}
                            onValueChange={(val) =>
                                applyFilters({
                                    quiz_id: val === 'all' ? '' : val,
                                })
                            }
                        >
                            <SelectTrigger className="w-48">
                                <SelectValue placeholder="Filter by quiz" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Quizzes</SelectItem>
                                {quizzes.map((q) => (
                                    <SelectItem key={q.id} value={String(q.id)}>
                                        {q.title}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select
                            value={filters.status || 'all'}
                            onValueChange={(val) =>
                                applyFilters({
                                    status: val === 'all' ? '' : val,
                                })
                            }
                        >
                            <SelectTrigger className="w-36">
                                <SelectValue placeholder="Status" />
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

                        <Select
                            value={filters.type || 'all'}
                            onValueChange={(val) =>
                                applyFilters({ type: val === 'all' ? '' : val })
                            }
                        >
                            <SelectTrigger className="w-36">
                                <SelectValue placeholder="Player Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Players</SelectItem>
                                <SelectItem value="user">Members</SelectItem>
                                <SelectItem value="guest">Guests</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Attempts ({attempts.total})</CardTitle>
                        <CardDescription>
                            Inspect any finished attempt or remove invalid
                            records.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {attempts.data.length === 0 ? (
                            <p className="py-12 text-center text-sm text-muted-foreground">
                                No attempts found.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b text-xs text-muted-foreground uppercase">
                                        <tr>
                                            <th className="py-3 pr-4">
                                                Player
                                            </th>
                                            <th className="py-3 pr-4">Quiz</th>
                                            <th className="py-3 pr-4">
                                                Status
                                            </th>
                                            <th className="py-3 pr-4">Score</th>
                                            <th className="py-3 pr-4">Time</th>
                                            <th className="py-3 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {attempts.data.map((attempt) => {
                                            const st =
                                                attemptStatusStyles[
                                                    attempt.status
                                                ];
                                            const isGuest =
                                                attempt.user_id === null;
                                            return (
                                                <tr
                                                    key={attempt.id}
                                                    className="hover:bg-muted/30"
                                                >
                                                    <td className="py-3 pr-4">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-medium">
                                                                {attempt.user
                                                                    ?.name ??
                                                                    attempt.guest_name ??
                                                                    'Guest Player'}
                                                            </span>
                                                            {isGuest && (
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="text-[10px]"
                                                                >
                                                                    Guest
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        {attempt.user
                                                            ?.email && (
                                                            <p className="text-xs text-muted-foreground">
                                                                {
                                                                    attempt.user
                                                                        .email
                                                                }
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        {attempt.quiz?.title}
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        <Badge
                                                            variant="outline"
                                                            className={
                                                                st.className
                                                            }
                                                        >
                                                            {st.label}
                                                        </Badge>
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        {attempt.status ===
                                                        'in_progress' ? (
                                                            <span className="text-muted-foreground">
                                                                —
                                                            </span>
                                                        ) : (
                                                            <span>
                                                                <span className="font-semibold">
                                                                    {
                                                                        attempt.percentage
                                                                    }
                                                                    %
                                                                </span>{' '}
                                                                <span className="text-xs text-muted-foreground">
                                                                    (
                                                                    {
                                                                        attempt.score
                                                                    }
                                                                    /
                                                                    {
                                                                        attempt.max_score
                                                                    }
                                                                    )
                                                                </span>
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 pr-4 text-muted-foreground">
                                                        {attempt.status ===
                                                        'in_progress' ? (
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
                                                    <td className="py-3 text-right">
                                                        <div className="inline-flex items-center gap-1">
                                                            {attempt.status !==
                                                                'in_progress' && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    asChild
                                                                    title="Inspect result"
                                                                >
                                                                    <Link
                                                                        href={attemptResult(
                                                                            attempt.uuid,
                                                                        )}
                                                                    >
                                                                        <Eye className="size-4" />
                                                                    </Link>
                                                                </Button>
                                                            )}
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        attempt,
                                                                    )
                                                                }
                                                                title="Delete attempt"
                                                                className="text-destructive hover:text-destructive"
                                                            >
                                                                <Trash2 className="size-4" />
                                                            </Button>
                                                        </div>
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

AdminAttemptsIndex.layout = {
    breadcrumbs: [
        { title: 'Admin Overview', href: adminDashboard() },
        { title: 'Quiz Attempts', href: adminAttempts() },
    ],
};
