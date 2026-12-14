import { Head, router, usePage } from '@inertiajs/react';
import { Search, ShieldCheck, Trash2, User as UserIcon } from 'lucide-react';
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
import { dashboard as adminDashboard } from '@/routes/admin';
import {
    destroy as destroyUser,
    index as adminUsers,
    update as updateUser,
} from '@/routes/admin/users';
import type { PaginatedResponse, User, UserRole } from '@/types';

type UserRow = User & { quiz_attempts_count?: number };

type AdminUsersProps = {
    users: PaginatedResponse<UserRow>;
    filters: {
        search: string;
        role: string;
    };
};

export default function AdminUsersIndex({ users, filters }: AdminUsersProps) {
    const { auth } = usePage().props;
    const [search, setSearch] = useState(filters.search);

    const applyFilters = (next: Partial<typeof filters>) => {
        const merged = { ...filters, search, ...next };
        router.get(
            adminUsers.url(),
            {
                search: merged.search || undefined,
                role: merged.role || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleRoleChange = (user: UserRow, role: UserRole) => {
        router.patch(
            updateUser.url(user.id),
            { role },
            { preserveScroll: true },
        );
    };

    const handleDelete = (user: UserRow) => {
        if (
            !window.confirm(
                `Remove user "${user.name}" (${user.email})? This cannot be undone.`,
            )
        ) {
            return;
        }
        router.delete(destroyUser.url(user.id), { preserveScroll: true });
    };

    return (
        <>
            <Head title="Manage Users" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Users & Roles
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Manage learner accounts and promote/demote
                            administrators.
                        </p>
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
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Name or email..."
                                    className="w-52 pl-8"
                                />
                            </div>
                            <Button type="submit" variant="secondary">
                                Go
                            </Button>
                        </form>

                        <Select
                            value={filters.role || 'all'}
                            onValueChange={(val) =>
                                applyFilters({ role: val === 'all' ? '' : val })
                            }
                        >
                            <SelectTrigger className="w-36">
                                <SelectValue placeholder="Role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Roles</SelectItem>
                                <SelectItem value="admin">Admins</SelectItem>
                                <SelectItem value="user">Users</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Accounts ({users.total})</CardTitle>
                        <CardDescription>
                            Your own account role and deletion are protected.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b text-xs text-muted-foreground uppercase">
                                    <tr>
                                        <th className="py-3 pr-4">User</th>
                                        <th className="py-3 pr-4">Role</th>
                                        <th className="py-3 pr-4">Attempts</th>
                                        <th className="py-3 pr-4">Joined</th>
                                        <th className="py-3 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {users.data.map((user) => {
                                        const isSelf =
                                            auth.user?.id === user.id;
                                        return (
                                            <tr
                                                key={user.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="py-3 pr-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium">
                                                            {user.name}
                                                        </span>
                                                        {isSelf && (
                                                            <Badge variant="secondary">
                                                                You
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        {user.email}
                                                    </p>
                                                </td>
                                                <td className="py-3 pr-4">
                                                    {isSelf ? (
                                                        <Badge
                                                            variant="outline"
                                                            className="gap-1"
                                                        >
                                                            <ShieldCheck className="size-3.5 text-primary" />
                                                            Admin
                                                        </Badge>
                                                    ) : (
                                                        <Select
                                                            value={user.role}
                                                            onValueChange={(
                                                                val,
                                                            ) =>
                                                                handleRoleChange(
                                                                    user,
                                                                    val as UserRole,
                                                                )
                                                            }
                                                        >
                                                            <SelectTrigger className="h-8 w-32">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="user">
                                                                    <span className="inline-flex items-center gap-1.5">
                                                                        <UserIcon className="size-3.5" />
                                                                        User
                                                                    </span>
                                                                </SelectItem>
                                                                <SelectItem value="admin">
                                                                    <span className="inline-flex items-center gap-1.5">
                                                                        <ShieldCheck className="size-3.5" />
                                                                        Admin
                                                                    </span>
                                                                </SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    )}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    {user.quiz_attempts_count ??
                                                        0}
                                                </td>
                                                <td className="py-3 pr-4 text-muted-foreground">
                                                    {new Date(
                                                        user.created_at,
                                                    ).toLocaleDateString()}
                                                </td>
                                                <td className="py-3 text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        disabled={isSelf}
                                                        onClick={() =>
                                                            handleDelete(user)
                                                        }
                                                        className="text-destructive hover:text-destructive"
                                                        title={
                                                            isSelf
                                                                ? 'Cannot delete yourself'
                                                                : 'Delete user'
                                                        }
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                <Pagination links={users.links} />
            </div>
        </>
    );
}

AdminUsersIndex.layout = {
    breadcrumbs: [
        { title: 'Admin Overview', href: adminDashboard() },
        { title: 'Users', href: adminUsers() },
    ],
};
