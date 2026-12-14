import { Link, usePage } from '@inertiajs/react';
import {
    Compass,
    Home,
    LayoutDashboard,
    Menu,
    Moon,
    ShieldCheck,
    Sun,
    Trophy,
    X,
} from 'lucide-react';
import { useState } from 'react';
import AppLogo from '@/components/app-logo';
import { PageContentLoader } from '@/components/page-skeleton';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard, home, leaderboard, login, register } from '@/routes';
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as quizzesIndex } from '@/routes/quizzes';
export default function PublicLayout({ children }) {
    const page = usePage();
    const { auth, name } = page.props;
    const isAuthPage = page.component.startsWith('auth/');
    const { isCurrentUrl } = useCurrentUrl();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [mobileOpen, setMobileOpen] = useState(false);
    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };
    const navLinks = [
        { title: 'Home', href: home(), icon: Home },
        { title: 'Quizzes', href: quizzesIndex(), icon: Compass },
        { title: 'Leaderboard', href: leaderboard(), icon: Trophy },
    ];
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <header className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md">
                <div className="mx-auto flex h-15 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-8">
                        <Link
                            href={home()}
                            className="flex items-center font-semibold tracking-tight"
                        >
                            <AppLogo />
                        </Link>

                        <nav className="hidden items-center gap-1 md:flex">
                            {navLinks.map((item) => {
                                const active = isCurrentUrl(item.href);
                                return (
                                    <Link
                                        key={item.title}
                                        href={item.href}
                                        prefetch
                                        className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                                            active
                                                ? 'bg-accent text-primary'
                                                : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                                        }`}
                                    >
                                        <item.icon className="size-4" />
                                        {item.title}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="hidden items-center gap-2 md:flex">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                            className="text-muted-foreground hover:text-foreground"
                        >
                            {resolvedAppearance === 'dark' ? (
                                <Sun className="size-4" />
                            ) : (
                                <Moon className="size-4" />
                            )}
                        </Button>

                        {auth.user ? (
                            <>
                                {auth.user.role === 'admin' && (
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={adminDashboard()} prefetch>
                                            <ShieldCheck className="size-4" />
                                            Admin
                                        </Link>
                                    </Button>
                                )}
                                <Button size="sm" asChild>
                                    <Link href={dashboard()} prefetch>
                                        <LayoutDashboard className="size-4" />
                                        Dashboard
                                    </Link>
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={login()} prefetch>
                                        Log in
                                    </Link>
                                </Button>
                                <Button size="sm" asChild>
                                    <Link href={register()} prefetch>
                                        Get Started
                                    </Link>
                                </Button>
                            </>
                        )}
                    </div>

                    <div className="flex items-center gap-2 md:hidden">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                        >
                            {resolvedAppearance === 'dark' ? (
                                <Sun className="size-4" />
                            ) : (
                                <Moon className="size-4" />
                            )}
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            aria-label="Toggle navigation"
                        >
                            {mobileOpen ? (
                                <X className="size-5" />
                            ) : (
                                <Menu className="size-5" />
                            )}
                        </Button>
                    </div>
                </div>

                {mobileOpen && (
                    <div className="border-t border-border bg-card px-4 py-4 md:hidden">
                        <nav className="flex flex-col gap-1">
                            {navLinks.map((item) => (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                                >
                                    <item.icon className="size-4" />
                                    {item.title}
                                </Link>
                            ))}
                            <div className="my-2 border-t border-border" />
                            {auth.user ? (
                                <>
                                    <Link
                                        href={dashboard()}
                                        onClick={() => setMobileOpen(false)}
                                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                                    >
                                        <LayoutDashboard className="size-4" />
                                        Dashboard
                                    </Link>
                                    {auth.user.role === 'admin' && (
                                        <Link
                                            href={adminDashboard()}
                                            onClick={() => setMobileOpen(false)}
                                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                                        >
                                            <ShieldCheck className="size-4" />
                                            Admin Panel
                                        </Link>
                                    )}
                                </>
                            ) : (
                                <div className="flex gap-2 pt-1">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex-1"
                                        asChild
                                    >
                                        <Link href={login()}>Log in</Link>
                                    </Button>
                                    <Button
                                        size="sm"
                                        className="flex-1"
                                        asChild
                                    >
                                        <Link href={register()}>Register</Link>
                                    </Button>
                                </div>
                            )}
                        </nav>
                    </div>
                )}
            </header>

            <main className="flex flex-1 flex-col">
                <PageContentLoader variant={isAuthPage ? 'compact' : 'public'}>
                    {children}
                </PageContentLoader>
            </main>

            <footer className="border-t border-border/70 bg-card/60">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
                    <p>
                        {name || 'QuizHub'} — Interactive quizzes for guests,
                        learners, and teams.
                    </p>
                    <div className="flex items-center gap-5">
                        <Link
                            href={quizzesIndex()}
                            className="hover:text-foreground"
                        >
                            Quizzes
                        </Link>
                        <Link
                            href={leaderboard()}
                            className="hover:text-foreground"
                        >
                            Leaderboard
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
