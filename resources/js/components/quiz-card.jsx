import { Link } from '@inertiajs/react';
import { ArrowRight, Clock, HelpCircle, Lock, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    categoryColorClasses,
    difficultyStyles,
    getCategoryImage,
} from '@/lib/quiz-helpers';
import { show as showQuiz } from '@/routes/quizzes';
export function QuizCard({ quiz }) {
    const diff = difficultyStyles[quiz.difficulty];
    return (
        <Card className="group flex h-full flex-col overflow-hidden pt-0 shadow-2xs transition-all hover:border-primary/40 hover:shadow-sm">
            <Link
                href={showQuiz(quiz.slug)}
                prefetch
                className="block aspect-[16/9] w-full overflow-hidden border-b border-border/60 bg-muted/30"
            >
                <img
                    src={getCategoryImage(quiz.category?.slug)}
                    alt={quiz.category?.name ?? quiz.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
            </Link>

            <CardHeader className="space-y-3 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    {quiz.category ? (
                        <Badge
                            variant="outline"
                            className={
                                categoryColorClasses[quiz.category.color]
                            }
                        >
                            {quiz.category.name}
                        </Badge>
                    ) : (
                        <Badge variant="outline">General</Badge>
                    )}

                    <div className="flex items-center gap-1.5">
                        {!quiz.allow_guest && (
                            <Badge
                                variant="secondary"
                                className="gap-1 text-xs"
                                title="Sign in required"
                            >
                                <Lock className="size-3" />
                                Members
                            </Badge>
                        )}
                        <Badge variant="outline" className={diff.className}>
                            {diff.label}
                        </Badge>
                    </div>
                </div>

                <div>
                    <CardTitle className="line-clamp-2 text-lg leading-snug">
                        <Link
                            href={showQuiz(quiz.slug)}
                            prefetch
                            className="transition-colors hover:text-primary"
                        >
                            {quiz.title}
                        </Link>
                    </CardTitle>
                    <CardDescription className="mt-1.5 line-clamp-2 text-sm">
                        {quiz.description ||
                            'Test your knowledge with this interactive quiz.'}
                    </CardDescription>
                </div>
            </CardHeader>

            <CardContent className="mt-auto pt-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                        <HelpCircle className="size-3.5" />
                        {quiz.questions_count ?? 0} questions
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" />
                        {quiz.time_limit_minutes
                            ? `${quiz.time_limit_minutes} min`
                            : 'Untimed'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <Users className="size-3.5" />
                        {quiz.attempts_count ?? 0} plays
                    </span>
                </div>
            </CardContent>

            <CardFooter className="border-t border-border/70 pt-3.5">
                <Button
                    className="w-full justify-between"
                    variant="ghost"
                    asChild
                >
                    <Link href={showQuiz(quiz.slug)} prefetch>
                        <span>Start Quiz</span>
                        <ArrowRight className="size-4" />
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
