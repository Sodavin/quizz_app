import { usePageLoading } from '@/components/loading-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';

function PublicSkeleton() {
    return (
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-border bg-card p-6 sm:p-10 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-6">
                    <Skeleton className="h-6 w-48 rounded-full" />
                    <Skeleton className="h-10 w-4/5" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-2/3" />
                    <div className="flex gap-3 pt-2">
                        <Skeleton className="h-10 w-36 rounded-lg" />
                        <Skeleton className="h-10 w-36 rounded-lg" />
                    </div>
                </div>
                <div className="lg:col-span-6">
                    <Skeleton className="aspect-[16/10] w-full rounded-xl" />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                    <div
                        key={index}
                        className="overflow-hidden rounded-xl border border-border bg-card"
                    >
                        <Skeleton className="aspect-[16/9] w-full rounded-none" />
                        <div className="space-y-3 p-5">
                            <div className="flex justify-between">
                                <Skeleton className="h-5 w-24 rounded-full" />
                                <Skeleton className="h-5 w-16 rounded-full" />
                            </div>
                            <Skeleton className="h-6 w-3/4" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-2/3" />
                            <Skeleton className="mt-4 h-9 w-full rounded-lg" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function DashboardSkeleton() {
    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-52" />
                    <Skeleton className="h-4 w-72" />
                </div>
                <Skeleton className="h-9 w-32 rounded-lg" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div
                        key={index}
                        className="space-y-3 rounded-xl border border-border bg-card p-5"
                    >
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-8 w-16" />
                        <Skeleton className="h-3 w-24" />
                    </div>
                ))}
            </div>

            <div className="space-y-4 rounded-xl border border-border bg-card p-6">
                <Skeleton className="h-6 w-40" />
                {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-14 w-full rounded-lg" />
                ))}
            </div>
        </div>
    );
}

function CompactSkeleton() {
    return (
        <div className="mx-auto w-full max-w-sm space-y-4 py-8">
            <Skeleton className="mx-auto h-10 w-10 rounded-xl" />
            <Skeleton className="mx-auto h-6 w-44" />
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
        </div>
    );
}

export function PageContentLoader({ variant = 'public', children }) {
    const { isContentLoading } = usePageLoading();

    if (isContentLoading) {
        return (
            <div className="relative min-h-[50vh]">
                <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center">
                    <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card/95 px-4 py-2 text-sm font-medium text-foreground shadow-lg backdrop-blur">
                        <Spinner className="size-4 text-primary" />
                        <span>Loading page...</span>
                    </div>
                </div>

                {variant === 'dashboard' ? (
                    <DashboardSkeleton />
                ) : variant === 'compact' ? (
                    <CompactSkeleton />
                ) : (
                    <PublicSkeleton />
                )}
            </div>
        );
    }

    return <div className="animate-in duration-200 fade-in">{children}</div>;
}
