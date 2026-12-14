import { Head, router } from '@inertiajs/react';
import { RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from '@/components/pagination';
import { QuizCard } from '@/components/quiz-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { index as quizzesIndex } from '@/routes/quizzes';
import type { Category, PaginatedResponse, Quiz } from '@/types';

type QuizzesIndexProps = {
    quizzes: PaginatedResponse<Quiz>;
    categories: Category[];
    filters: {
        search: string;
        category: string;
        difficulty: string;
        access: string;
        sort: string;
    };
};

export default function QuizzesIndex({
    quizzes,
    categories,
    filters,
}: QuizzesIndexProps) {
    const [search, setSearch] = useState(filters.search);

    const applyFilters = (next: Partial<typeof filters>) => {
        const merged = {
            ...filters,
            search,
            ...next,
        };

        router.get(
            quizzesIndex.url(),
            {
                search: merged.search || undefined,
                category: merged.category || undefined,
                difficulty: merged.difficulty || undefined,
                access: merged.access || undefined,
                sort: merged.sort !== 'newest' ? merged.sort : undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters({ search });
    };

    const resetFilters = () => {
        setSearch('');
        router.get(quizzesIndex.url(), {}, { replace: true });
    };

    const hasActiveFilters =
        filters.search ||
        filters.category ||
        filters.difficulty ||
        filters.access ||
        filters.sort !== 'newest';

    return (
        <>
            <Head title="Browse Quizzes" />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Quiz Catalog
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {quizzes.total} published{' '}
                            {quizzes.total === 1 ? 'quiz' : 'quizzes'} ready to
                            play.
                        </p>
                    </div>
                </div>

                <div className="mt-6 rounded-xl border border-border bg-card p-4">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex gap-2 md:col-span-4"
                        >
                            <div className="relative flex-1">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search quizzes..."
                                    className="pl-9"
                                />
                            </div>
                            <Button type="submit" variant="secondary">
                                Search
                            </Button>
                        </form>

                        <div className="md:col-span-2">
                            <Select
                                value={filters.category || 'all'}
                                onValueChange={(val) =>
                                    applyFilters({
                                        category: val === 'all' ? '' : val,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Categories
                                    </SelectItem>
                                    {categories.map((cat) => (
                                        <SelectItem
                                            key={cat.id}
                                            value={cat.slug}
                                        >
                                            {cat.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-2">
                            <Select
                                value={filters.difficulty || 'all'}
                                onValueChange={(val) =>
                                    applyFilters({
                                        difficulty: val === 'all' ? '' : val,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Difficulty" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Difficulties
                                    </SelectItem>
                                    <SelectItem value="easy">Easy</SelectItem>
                                    <SelectItem value="medium">
                                        Medium
                                    </SelectItem>
                                    <SelectItem value="hard">Hard</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-2">
                            <Select
                                value={filters.access || 'all'}
                                onValueChange={(val) =>
                                    applyFilters({
                                        access: val === 'all' ? '' : val,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Access" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Access
                                    </SelectItem>
                                    <SelectItem value="guest">
                                        Open to Guests
                                    </SelectItem>
                                    <SelectItem value="members">
                                        Members Only
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-2">
                            <Select
                                value={filters.sort || 'newest'}
                                onValueChange={(val) =>
                                    applyFilters({ sort: val })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Sort by" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="newest">
                                        Newest
                                    </SelectItem>
                                    <SelectItem value="popular">
                                        Most Popular
                                    </SelectItem>
                                    <SelectItem value="shortest">
                                        Fewest Questions
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {hasActiveFilters && (
                        <div className="mt-3 flex justify-end">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={resetFilters}
                            >
                                <RotateCcw className="size-3.5" />
                                Reset filters
                            </Button>
                        </div>
                    )}
                </div>

                {quizzes.data.length === 0 ? (
                    <Card className="mt-8">
                        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                            <p className="text-lg font-medium">
                                No matching quizzes found
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Try adjusting your search term or filter
                                selections.
                            </p>
                            {hasActiveFilters && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={resetFilters}
                                >
                                    Clear Filters
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {quizzes.data.map((quiz) => (
                                <QuizCard key={quiz.id} quiz={quiz} />
                            ))}
                        </div>

                        <div className="mt-10">
                            <Pagination links={quizzes.links} />
                        </div>
                    </>
                )}
            </div>
        </>
    );
}
