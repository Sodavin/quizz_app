import { Head, Link } from '@inertiajs/react';
import {
    CheckCircle2,
    ClipboardList,
    FolderKanban,
    HelpCircle,
    ListChecks,
    Plus,
    Users,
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
import { attemptStatusStyles } from '@/lib/quiz-helpers';
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as adminAttempts } from '@/routes/admin/attempts';
import { index as adminCategories } from '@/routes/admin/categories';
import {
    create as createQuiz,
    edit as editQuiz,
    index as adminQuizzes,
} from '@/routes/admin/quizzes';
import { index as adminUsers } from '@/routes/admin/users';
import type { AttemptStatus, Quiz } from '@/types';

type AdminDashboardProps = {
    stats: {
        totalQuizzes: number;
        publishedQuizzes: number;
        totalQuestions: number;
        totalCategories: number;
        totalUsers: number;
        totalAttempts: number;
        guestAttempts: number;
        passRate: number;
    };
    recentAttempts: {
        id: number;
        uuid: string;
        player_name: string;
        is_guest: boolean;
        quiz_title: string;
        status: AttemptStatus;
        score: number;
        max_score: number;
        percentage: number;
        passed: boolean;
        started_at: string;
    }[];
    popularQuizzes: Quiz[];
};

export default function AdminDashboard({
    stats,
    recentAttempts,
    popularQuizzes,
}: AdminDashboardProps) {
    return (
        <>
            <Head title="Admin Overview" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Admin Control Center
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Manage quizzes, question banks, categories, users,
                            and attempt analytics.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" asChild>
                            <Link href={adminCategories()} prefetch>
                                <FolderKanban className="size-4" />
                                Categories
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href={createQuiz()} prefetch>
                                <Plus className="size-4" />
                                New Quiz
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Quizzes
                            </CardTitle>
                            <ListChecks className="size-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-bold">
                                {stats.totalQuizzes}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {stats.publishedQuizzes} published ·{' '}
                                {stats.totalCategories} categories
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Question Bank
                            </CardTitle>
                            <HelpCircle className="size-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-bold">
                                {stats.totalQuestions}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Active questions across quizzes
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Completed Attempts
                            </CardTitle>
                            <ClipboardList className="size-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-bold">
                                {stats.totalAttempts}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {stats.guestAttempts} guest · {stats.passRate}%
                                pass rate
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Registered Users
                            </CardTitle>
                            <Users className="size-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-bold">
                                {stats.totalUsers}
                            </p>
                            <Link
                                href={adminUsers()}
                                className="text-xs text-primary hover:underline"
                            >
                                Manage users
                            </Link>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <Card className="lg:col-span-2">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Recent Activity</CardTitle>
                                <CardDescription>
                                    Latest attempts from members and guests.
                                </CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" asChild>
                                <Link href={adminAttempts()}>View All</Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {recentAttempts.length === 0 ? (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    No attempts recorded yet.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {recentAttempts.map((attempt) => {
                                        const st =
                                            attemptStatusStyles[attempt.status];
                                        return (
                                            <div
                                                key={attempt.id}
                                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
                                            >
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium">
                                                            {
                                                                attempt.player_name
                                                            }
                                                        </span>
                                                        {attempt.is_guest && (
                                                            <Badge
                                                                variant="secondary"
                                                                className="text-[10px]"
                                                            >
                                                                Guest
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        {attempt.quiz_title}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Badge
                                                        variant="outline"
                                                        className={st.className}
                                                    >
                                                        {st.label}
                                                    </Badge>
                                                    {attempt.status !==
                                                        'in_progress' && (
                                                        <span className="inline-flex items-center gap-1 font-semibold">
                                                            {attempt.passed && (
                                                                <CheckCircle2 className="size-3.5 text-emerald-500" />
                                                            )}
                                                            {attempt.percentage}
                                                            %
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Top Quizzes</CardTitle>
                                <CardDescription>
                                    By total attempts.
                                </CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" asChild>
                                <Link href={adminQuizzes()}>Manage</Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {popularQuizzes.map((quiz) => (
                                <div
                                    key={quiz.id}
                                    className="flex items-center justify-between rounded-lg border p-3 text-sm"
                                >
                                    <div className="min-w-0 pr-2">
                                        <Link
                                            href={editQuiz(quiz.id)}
                                            className="block truncate font-medium hover:text-primary hover:underline"
                                        >
                                            {quiz.title}
                                        </Link>
                                        <p className="text-xs text-muted-foreground">
                                            {quiz.questions_count ?? 0}{' '}
                                            questions
                                        </p>
                                    </div>
                                    <Badge variant="secondary">
                                        {quiz.attempts_count ?? 0} plays
                                    </Badge>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [{ title: 'Admin Overview', href: adminDashboard() }],
};
