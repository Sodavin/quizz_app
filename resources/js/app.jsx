import { createInertiaApp } from '@inertiajs/react';
import { GlobalLoadingIndicator } from '@/components/global-loading-indicator';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import PublicLayout from '@/layouts/public-layout';
import SettingsLayout from '@/layouts/settings/layout';
const appName = import.meta.env.VITE_APP_NAME || 'QuizHub';
void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome' ||
                name === 'leaderboard' ||
                name.startsWith('quizzes/') ||
                name.startsWith('attempts/'):
                return PublicLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                <GlobalLoadingIndicator />
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: false,
});
// This will set light / dark mode on load...
initializeTheme();
