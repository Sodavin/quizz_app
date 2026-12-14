import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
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
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { categoryColorClasses } from '@/lib/quiz-helpers';
import { dashboard as adminDashboard } from '@/routes/admin';
import {
    destroy as destroyCategory,
    index as adminCategories,
    store as storeCategory,
    update as updateCategory,
} from '@/routes/admin/categories';
import type { Category, CategoryColor } from '@/types';

const COLORS: CategoryColor[] = [
    'indigo',
    'emerald',
    'amber',
    'rose',
    'sky',
    'violet',
];

export default function AdminCategories({
    categories,
}: {
    categories: Category[];
}) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Category | null>(null);

    const form = useForm<{
        name: string;
        description: string;
        color: CategoryColor;
    }>({
        name: '',
        description: '',
        color: 'indigo',
    });

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({ name: '', description: '', color: 'indigo' });
        setDialogOpen(true);
    };

    const openEdit = (category: Category) => {
        setEditing(category);
        form.clearErrors();
        form.setData({
            name: category.name,
            description: category.description ?? '',
            color: category.color,
        });
        setDialogOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (editing) {
            form.patch(updateCategory.url(editing.id), {
                onSuccess: () => setDialogOpen(false),
            });
        } else {
            form.post(storeCategory.url(), {
                onSuccess: () => setDialogOpen(false),
            });
        }
    };

    const handleDelete = (category: Category) => {
        if (
            !window.confirm(
                `Delete category "${category.name}"? Quizzes in this category will become uncategorized.`,
            )
        ) {
            return;
        }
        router.delete(destroyCategory.url(category.id));
    };

    return (
        <>
            <Head title="Manage Categories" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Categories
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Organize quizzes by subject area.
                        </p>
                    </div>
                    <Button onClick={openCreate}>
                        <Plus className="size-4" />
                        New Category
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {categories.map((category) => (
                        <Card key={category.id}>
                            <CardHeader className="flex flex-row items-start justify-between gap-2">
                                <div className="space-y-1.5">
                                    <Badge
                                        variant="outline"
                                        className={
                                            categoryColorClasses[category.color]
                                        }
                                    >
                                        {category.quizzes_count ?? 0} quizzes
                                    </Badge>
                                    <CardTitle className="text-lg">
                                        {category.name}
                                    </CardTitle>
                                    <CardDescription>
                                        {category.description ||
                                            'No description provided.'}
                                    </CardDescription>
                                </div>
                                <div className="flex gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => openEdit(category)}
                                    >
                                        <Pencil className="size-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDelete(category)}
                                        className="text-destructive hover:text-destructive"
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                            </CardHeader>
                        </Card>
                    ))}
                </div>

                {categories.length === 0 && (
                    <Card>
                        <CardContent className="py-12 text-center text-sm text-muted-foreground">
                            No categories created yet.
                        </CardContent>
                    </Card>
                )}
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editing ? 'Edit Category' : 'Create Category'}
                        </DialogTitle>
                        <DialogDescription>
                            Categories help learners filter quizzes by topic.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="cat-name">Name</Label>
                            <Input
                                id="cat-name"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                required
                            />
                            <InputError message={form.errors.name} />
                        </div>

                        <div className="space-y-2">
                            <Label>Badge Color</Label>
                            <Select
                                value={form.data.color}
                                onValueChange={(val) =>
                                    form.setData('color', val as CategoryColor)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {COLORS.map((color) => (
                                        <SelectItem key={color} value={color}>
                                            <span className="capitalize">
                                                {color}
                                            </span>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={form.errors.color} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="cat-desc">Description</Label>
                            <textarea
                                id="cat-desc"
                                rows={3}
                                value={form.data.description}
                                onChange={(e) =>
                                    form.setData('description', e.target.value)
                                }
                                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                            />
                            <InputError message={form.errors.description} />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing
                                    ? 'Saving...'
                                    : editing
                                      ? 'Save Changes'
                                      : 'Create Category'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

AdminCategories.layout = {
    breadcrumbs: [
        { title: 'Admin Overview', href: adminDashboard() },
        { title: 'Categories', href: adminCategories() },
    ],
};
