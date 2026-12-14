import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { QuizSettingsForm } from '@/components/admin/quiz-settings-form';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { dashboard as adminDashboard } from '@/routes/admin';
import {
    create as createQuiz,
    index as adminQuizzes,
    store as storeQuiz,
} from '@/routes/admin/quizzes';
import type { Category } from '@/types';

type CreateQuizProps = {
    categories: Pick<Category, 'id' | 'name'>[];
    difficulties: { value: string; label: string }[];
};

export default function AdminQuizCreate({
    categories,
    difficulties,
}: CreateQuizProps) {
    return (
        <>
            <Head title="Create Quiz" />

            <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4 md:p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Create New Quiz
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Set up the quiz details first, then add questions
                            and publish.
                        </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                        <Link href={adminQuizzes()}>
                            <ArrowLeft className="size-4" />
                            Back
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Quiz Details & Rules</CardTitle>
                        <CardDescription>
                            New quizzes start as Draft so you can add questions
                            before making them live.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <QuizSettingsForm
                            categories={categories}
                            difficulties={difficulties}
                            submitUrl={storeQuiz.url()}
                            method="post"
                            submitLabel="Create Quiz & Add Questions"
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminQuizCreate.layout = {
    breadcrumbs: [
        { title: 'Admin Overview', href: adminDashboard() },
        { title: 'Manage Quizzes', href: adminQuizzes() },
        { title: 'Create Quiz', href: createQuiz() },
    ],
};
