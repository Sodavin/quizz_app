import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { QuestionBuilder } from '@/components/admin/question-builder';
import { QuizSettingsForm } from '@/components/admin/quiz-settings-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { statusStyles } from '@/lib/quiz-helpers';
import { dashboard as adminDashboard } from '@/routes/admin';
import {
    index as adminQuizzes,
    update as updateQuiz,
} from '@/routes/admin/quizzes';
import { show as showPublicQuiz } from '@/routes/quizzes';
import type { Category, Quiz } from '@/types';

type EditQuizProps = {
    quiz: Quiz;
    categories: Pick<Category, 'id' | 'name'>[];
    difficulties: { value: string; label: string }[];
    statuses: { value: string; label: string }[];
};

export default function AdminQuizEdit({
    quiz,
    categories,
    difficulties,
    statuses,
}: EditQuizProps) {
    const st = statusStyles[quiz.status];

    return (
        <>
            <Head title={`Edit: ${quiz.title}`} />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight">
                                {quiz.title}
                            </h1>
                            <Badge variant="outline" className={st.className}>
                                {st.label}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {quiz.attempts_count ?? 0} total attempts ·{' '}
                            {quiz.questions?.length ?? 0} questions
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {quiz.status === 'published' && (
                            <Button variant="outline" size="sm" asChild>
                                <Link href={showPublicQuiz(quiz.slug)}>
                                    <ExternalLink className="size-4" />
                                    Public Page
                                </Link>
                            </Button>
                        )}
                        <Button variant="outline" size="sm" asChild>
                            <Link href={adminQuizzes()}>
                                <ArrowLeft className="size-4" />
                                All Quizzes
                            </Link>
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Quiz Settings</CardTitle>
                        <CardDescription>
                            Update title, difficulty, timer, access settings,
                            and publication status.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <QuizSettingsForm
                            quiz={quiz}
                            categories={categories}
                            difficulties={difficulties}
                            statuses={statuses}
                            submitUrl={updateQuiz.url(quiz.id)}
                            method="patch"
                            submitLabel="Save Quiz Settings"
                        />
                    </CardContent>
                </Card>

                <QuestionBuilder
                    quizId={quiz.id}
                    questions={quiz.questions ?? []}
                />
            </div>
        </>
    );
}

AdminQuizEdit.layout = {
    breadcrumbs: [
        { title: 'Admin Overview', href: adminDashboard() },
        { title: 'Manage Quizzes', href: adminQuizzes() },
        { title: 'Edit Quiz', href: adminQuizzes() },
    ],
};
