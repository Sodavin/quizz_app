import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Compass,
    Play,
    Timer,
    Trophy,
} from 'lucide-react';
import { QuizCard } from '@/components/quiz-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { categoryColorClasses, getCategoryImage } from '@/lib/quiz-helpers';
import { dashboard, leaderboard, register } from '@/routes';
import { index as quizzesIndex } from '@/routes/quizzes';
export default function Welcome({ categories, featuredQuizzes, stats }) {
    const { auth } = usePage().props;
    return (
        <>
            <Head title="Interactive Quiz Platform" />

            <section className="border-b border-border/70 bg-card">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
                    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                        <div className="lg:col-span-6">
                            <Badge
                                variant="secondary"
                                className="mb-4 rounded-full px-3.5 py-1 text-xs font-medium"
                            >
                                Instant guest play · Member progress tracking
                            </Badge>
                            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                                Sharp quizzes for{' '}
                                <span className="text-primary">
                                    curious minds
                                </span>
                            </h1>
                            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                                Practice web development, databases, computer
                                science, and general trivia with instant
                                grading, clear explanations, and live
                                leaderboards.
                            </p>

                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                <Button size="lg" asChild>
                                    <Link href={quizzesIndex()} prefetch>
                                        <Play className="size-4" />
                                        Browse Quizzes
                                    </Link>
                                </Button>
                                {auth.user ? (
                                    <Button size="lg" variant="outline" asChild>
                                        <Link href={dashboard()} prefetch>
                                            My Dashboard
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button size="lg" variant="outline" asChild>
                                        <Link href={register()} prefetch>
                                            Create Free Account
                                        </Link>
                                    </Button>
                                )}
                            </div>

                            <div className="mt-9 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-background/70 py-3.5 text-center">
                                <div>
                                    <p className="text-2xl font-bold tracking-tight">
                                        {stats.publishedQuizzes}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Live Quizzes
                                    </p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold tracking-tight">
                                        {stats.categoriesCount}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Categories
                                    </p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold tracking-tight">
                                        {stats.completedAttempts}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Attempts
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <div className="overflow-hidden rounded-2xl border border-border bg-muted/30 shadow-sm">
                                <img
                                    src="/images/hero-quiz.jpg"
                                    alt="Interactive quiz challenge illustration"
                                    className="aspect-[16/10] w-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {categories.length > 0 && (
                <section className="mx-auto max-w-7xl px-4 pt-12 pb-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold tracking-tight">
                            Browse by Topic
                        </h2>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={quizzesIndex()}>
                                View all
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        {categories.map((category) => (
                            <Link
                                key={category.id}
                                href={quizzesIndex({
                                    query: { category: category.slug },
                                })}
                                prefetch
                                className="group overflow-hidden rounded-xl border border-border bg-card shadow-2xs transition-all hover:border-primary/40 hover:shadow-sm"
                            >
                                <div className="aspect-[16/9] w-full overflow-hidden bg-muted/30">
                                    <img
                                        src={getCategoryImage(category.slug)}
                                        alt={category.name}
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                </div>
                                <div className="p-4">
                                    <Badge
                                        variant="outline"
                                        className={
                                            categoryColorClasses[category.color]
                                        }
                                    >
                                        {category.quizzes_count ?? 0} quizzes
                                    </Badge>
                                    <h3 className="mt-2.5 font-semibold group-hover:text-primary">
                                        {category.name}
                                    </h3>
                                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                        {category.description}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">
                            Featured Quizzes
                        </h2>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Pick a challenge and start answering right away.
                        </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                        <Link href={quizzesIndex()} prefetch>
                            <Compass className="size-4" />
                            All Quizzes
                        </Link>
                    </Button>
                </div>

                {featuredQuizzes.length === 0 ? (
                    <Card className="mt-6">
                        <CardContent className="py-12 text-center text-muted-foreground">
                            No quizzes published yet. Check back soon!
                        </CardContent>
                    </Card>
                ) : (
                    <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {featuredQuizzes.map((quiz) => (
                            <QuizCard key={quiz.id} quiz={quiz} />
                        ))}
                    </div>
                )}
            </section>

            <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-xl border border-border bg-card p-5">
                        <Timer className="size-5 text-primary" />
                        <h3 className="mt-3 font-semibold">Play as a Guest</h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Start open quizzes immediately with an optional
                            display name — no registration required.
                        </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-5">
                        <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400" />
                        <h3 className="mt-3 font-semibold">
                            Instant Review & Explanations
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            See your score immediately with a
                            question-by-question breakdown after submitting.
                        </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-5">
                        <Trophy className="size-5 text-amber-500" />
                        <h3 className="mt-3 font-semibold">
                            History & Leaderboards
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Sign in to save attempt history, resume active
                            quizzes, and climb the{' '}
                            <Link
                                href={leaderboard()}
                                className="font-medium text-primary underline-offset-4 hover:underline"
                            >
                                leaderboard
                            </Link>
                            .
                        </p>
                    </div>
                </div>
            </section>
        </>
    );
}
