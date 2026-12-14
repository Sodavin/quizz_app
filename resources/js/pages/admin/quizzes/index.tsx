import { Head, Link, router } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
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
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { difficultyStyles, statusStyles } from '@/lib/quiz-helpers';
import { dashboard as adminDashboard } from '@/routes/admin';
import {
    create as createQuiz,
    destroy as destroyQuiz,
    edit as editQuiz,
    index as adminQuizzes,
} from '@/routes/admin/quizzes';
import { show as showPublicQuiz } from '@/routes/quizzes';
import type { Category, PaginatedResponse, Quiz } from '@/types';

type AdminQuizzesProps = {
    quizzes: PaginatedResponse<Quiz>;
    categories: Pick<Category, 'id' | 'name'>[];
    filters: {
        search: string;
        status: string;
        category_id: string;
    };
};

export default function AdminQuizzesIndex({
    quizzes,
    categories,
    filters,
}: AdminQuizzesProps) {
    const [search, setSearch] = useState(filters.search);

    const applyFilters = (next: Partial<typeof filters>) => {
        const merged = { ...filters, search, ...next };
        router.get(
            adminQuizzes.url(),
            {
                search: merged.search || undefined,
                status: merged.status || undefined,
                category_id: merged.category_id || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleDelete = (quiz: Quiz) => {
        if (
            !window.confirm(
                `Delete "${quiz.title}"? All questions and attempts for this quiz will also be deleted.`,
            )
        ) {
            return;
        }
        router.delete(destroyQuiz.url(quiz.id));
    };

    return (
        <>
            <Head title="Manage Quizzes" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Manage Quizzes
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Create quizzes, configure rules, and manage
                            questions.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={createQuiz()} prefetch>
                            <Plus className="size-4" />
                            Create Quiz
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <CardTitle>
                                    All Quizzes ({quizzes.total})
                                </CardTitle>
                                <CardDescription>
                                    Draft, published, and archived quizzes.
                                </CardDescription>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        applyFilters({ search });
                                    }}
                                    className="flex gap-2"
                                >
                                    <div className="relative">
                                        <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            value={search}
                                            onChange={(e) =>
                                                setSearch(e.target.value)
                                            }
                                            placeholder="Search title..."
                                            className="w-48 pl-8"
                                        />
                                    </div>
                                    <Button type="submit" variant="secondary">
                                        Go
                                    </Button>
                                </form>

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
                                        <SelectItem value="published">
                                            Published
                                        </SelectItem>
                                        <SelectItem value="draft">
                                            Draft
                                        </SelectItem>
                                        <SelectItem value="archived">
                                            Archived
                                        </SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={filters.category_id || 'all'}
                                    onValueChange={(val) =>
                                        applyFilters({
                                            category_id:
                                                val === 'all' ? '' : val,
                                        })
                                    }
                                >
                                    <SelectTrigger className="w-44">
                                        <SelectValue placeholder="Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Categories
                                        </SelectItem>
                                        {categories.map((cat) => (
                                            <SelectItem
                                                key={cat.id}
                                                value={String(cat.id)}
                                            >
                                                {cat.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent>
                        {quizzes.data.length === 0 ? (
                            <p className="py-12 text-center text-sm text-muted-foreground">
                                No quizzes match your filters.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b text-xs text-muted-foreground uppercase">
                                        <tr>
                                            <th className="py-3 pr-4">Title</th>
                                            <th className="py-3 pr-4">
                                                Category
                                            </th>
                                            <th className="py-3 pr-4">
                                                Status
                                            </th>
                                            <th className="py-3 pr-4">
                                                Difficulty
                                            </th>
                                            <th className="py-3 pr-4">
                                                Questions
                                            </th>
                                            <th className="py-3 pr-4">Plays</th>
                                            <th className="py-3 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {quizzes.data.map((quiz) => {
                                            const st =
                                                statusStyles[quiz.status];
                                            const diff =
                                                difficultyStyles[
                                                    quiz.difficulty
                                                ];
                                            return (
                                                <tr
                                                    key={quiz.id}
                                                    className="hover:bg-muted/30"
                                                >
                                                    <td className="py-3 pr-4">
                                                        <Link
                                                            href={editQuiz(
                                                                quiz.id,
                                                            )}
                                                            className="font-medium hover:text-primary hover:underline"
                                                        >
                                                            {quiz.title}
                                                        </Link>
                                                        <p className="text-xs text-muted-foreground">
                                                            {quiz.allow_guest
                                                                ? 'Guest & Members'
                                                                : 'Members Only'}
                                                        </p>
                                                    </td>
                                                    <td className="py-3 pr-4 text-muted-foreground">
                                                        {quiz.category?.name ??
                                                            'Uncategorized'}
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
                                                        <Badge
                                                            variant="outline"
                                                            className={
                                                                diff.className
                                                            }
                                                        >
                                                            {diff.label}
                                                        </Badge>
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        {quiz.questions_count ??
                                                            0}
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        {quiz.attempts_count ??
                                                            0}
                                                    </td>
                                                    <td className="py-3 text-right">
                                                        <div className="inline-flex items-center gap-1">
                                                            {quiz.status ===
                                                                'published' && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    asChild
                                                                    title="View public quiz"
                                                                >
                                                                    <Link
                                                                        href={showPublicQuiz(
                                                                            quiz.slug,
                                                                        )}
                                                                    >
                                                                        <ExternalLink className="size-4" />
                                                                    </Link>
                                                                </Button>
                                                            )}
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                asChild
                                                                title="Edit quiz & questions"
                                                            >
                                                                <Link
                                                                    href={editQuiz(
                                                                        quiz.id,
                                                                    )}
                                                                >
                                                                    <Pencil className="size-4" />
                                                                </Link>
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        quiz,
                                                                    )
                                                                }
                                                                title="Delete quiz"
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

                <Pagination links={quizzes.links} />
            </div>
        </>
    );
}

AdminQuizzesIndex.layout = {
    breadcrumbs: [
        { title: 'Admin Overview', href: adminDashboard() },
        { title: 'Manage Quizzes', href: adminQuizzes() },
    ],
};
