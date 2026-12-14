import { Link, usePage } from '@inertiajs/react';
import {
    ClipboardList,
    Compass,
    FolderKanban,
    History,
    LayoutGrid,
    ListChecks,
    ShieldCheck,
    Trophy,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard, leaderboard, myAttempts } from '@/routes';
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as adminAttempts } from '@/routes/admin/attempts';
import { index as adminCategories } from '@/routes/admin/categories';
import { index as adminQuizzes } from '@/routes/admin/quizzes';
import { index as adminUsers } from '@/routes/admin/users';
import { index as quizzesIndex } from '@/routes/quizzes';
import type { NavItem } from '@/types';

const playerNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Browse Quizzes',
        href: quizzesIndex(),
        icon: Compass,
    },
    {
        title: 'My Attempts',
        href: myAttempts(),
        icon: History,
    },
    {
        title: 'Leaderboard',
        href: leaderboard(),
        icon: Trophy,
    },
];

const adminNavItems: NavItem[] = [
    {
        title: 'Admin Overview',
        href: adminDashboard(),
        icon: ShieldCheck,
    },
    {
        title: 'Manage Quizzes',
        href: adminQuizzes(),
        icon: ListChecks,
    },
    {
        title: 'Categories',
        href: adminCategories(),
        icon: FolderKanban,
    },
    {
        title: 'All Attempts',
        href: adminAttempts(),
        icon: ClipboardList,
    },
    {
        title: 'Users',
        href: adminUsers(),
        icon: Users,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const { isCurrentUrl } = useCurrentUrl();
    const isAdmin = auth.user?.role === 'admin';

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={playerNavItems} />

                {isAdmin && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>Administration</SidebarGroupLabel>
                        <SidebarMenu>
                            {adminNavItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={isCurrentUrl(item.href)}
                                        tooltip={{ children: item.title }}
                                    >
                                        <Link href={item.href} prefetch>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                )}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
