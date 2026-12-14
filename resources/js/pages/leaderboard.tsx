import { Head, Link, router } from '@inertiajs/react';
import { Clock, Medal, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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
import { formatDuration } from '@/lib/quiz-helpers';
import { leaderboard } from '@/routes';
import { show as showQuiz } from '@/routes/quizzes';
import type { LeaderboardEntry } from '@/types';

type LeaderboardProps = {
    entries: LeaderboardEntry[];
    quizzes: { id: number; title: string; slug: string }[];
    selectedQuizSlug: string;
};

export default function Leaderboard({
    entries,
    quizzes,
    selectedQuizSlug,
}: LeaderboardProps) {
    const handleQuizFilter = (slug: string) => {
        router.get(leaderboard.url(), slug === 'all' ? {} : { quiz: slug }, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title="Leaderboard" />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight">
                            <Trophy className="size-7 text-amber-500" />
                            Leaderboard
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Top 25 scores across published quizzes, ranked by
                            percentage and speed.
                        </p>
                    </div>

                    <div className="w-full sm:w-72">
                        <Select
                            value={selectedQuizSlug || 'all'}
                            onValueChange={handleQuizFilter}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by quiz" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Quizzes</SelectItem>
                                {quizzes.map((q) => (
                                    <SelectItem key={q.id} value={q.slug}>
                                        {q.title}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Top Performers</CardTitle>
                        <CardDescription>
                            Includes both registered players and guest attempts.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {entries.length === 0 ? (
                            <p className="py-12 text-center text-sm text-muted-foreground">
                                No completed attempts yet for this selection.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b text-xs text-muted-foreground uppercase">
                                        <tr>
                                            <th className="py-3 pr-4">Rank</th>
                                            <th className="py-3 pr-4">
                                                Player
                                            </th>
                                            <th className="py-3 pr-4">Quiz</th>
                                            <th className="py-3 pr-4">Score</th>
                                            <th className="py-3 text-right">
                                                Time
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {entries.map((entry) => (
                                            <tr
                                                key={entry.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="py-3 pr-4 font-bold">
                                                    <span className="inline-flex items-center gap-1">
                                                        {(entry.rank ?? 0) <=
                                                            3 && (
                                                            <Medal
                                                                className={`size-4 ${
                                                                    entry.rank ===
                                                                    1
                                                                        ? 'text-amber-500'
                                                                        : entry.rank ===
                                                                            2
                                                                          ? 'text-slate-400'
                                                                          : 'text-amber-700'
                                                                }`}
                                                            />
                                                        )}
                                                        #{entry.rank}
                                                    </span>
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium">
                                                            {entry.player_name}
                                                        </span>
                                                        {entry.is_guest && (
                                                            <Badge
                                                                variant="secondary"
                                                                className="text-[10px]"
                                                            >
                                                                Guest
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="py-3 pr-4">
                                                    {entry.quiz_slug ? (
                                                        <Link
                                                            href={showQuiz(
                                                                entry.quiz_slug,
                                                            )}
                                                            className="text-primary hover:underline"
                                                        >
                                                            {entry.quiz_title}
                                                        </Link>
                                                    ) : (
                                                        entry.quiz_title
                                                    )}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <span className="font-semibold">
                                                        {entry.percentage}%
                                                    </span>{' '}
                                                    <span className="text-xs text-muted-foreground">
                                                        ({entry.score}/
                                                        {entry.max_score})
                                                    </span>
                                                </td>
                                                <td className="py-3 text-right text-muted-foreground">
                                                    <span className="inline-flex items-center gap-1">
                                                        <Clock className="size-3.5" />
                                                        {formatDuration(
                                                            entry.time_spent_seconds,
                                                        )}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
