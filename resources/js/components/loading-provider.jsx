import { router } from '@inertiajs/react';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';
import { Spinner } from '@/components/ui/spinner';

const LoadingContext = createContext({
    isLoadingBarVisible: false,
    isContentLoading: false,
});

const CONTENT_DELAY_MS = 380;

export function usePageLoading() {
    return useContext(LoadingContext);
}

function isBackgroundOrPrefetchVisit(visit) {
    if (!visit) {
        return false;
    }

    return (
        Boolean(visit.prefetch) ||
        visit.showProgress === false ||
        visit.headers?.Purpose === 'prefetch'
    );
}

export function LoadingProvider({ children }) {
    const [barVisible, setBarVisible] = useState(true);
    const [progress, setProgress] = useState(25);
    const [isContentLoading, setIsContentLoading] = useState(true);

    const activeVisitsRef = useRef(new Set());
    const minDelayActiveRef = useRef(false);
    const trickleTimerRef = useRef(null);
    const hideBarTimerRef = useRef(null);
    const contentDelayTimerRef = useRef(null);

    const clearBarTimers = useCallback(() => {
        if (trickleTimerRef.current !== null) {
            window.clearInterval(trickleTimerRef.current);
            trickleTimerRef.current = null;
        }
        if (hideBarTimerRef.current !== null) {
            window.clearTimeout(hideBarTimerRef.current);
            hideBarTimerRef.current = null;
        }
    }, []);

    const startBar = useCallback(() => {
        clearBarTimers();
        setBarVisible(true);
        setProgress((prev) => (prev > 15 && prev < 85 ? prev : 20));

        trickleTimerRef.current = window.setInterval(() => {
            setProgress((prev) => {
                if (prev >= 90) {
                    return prev;
                }
                const step = prev < 45 ? 14 : prev < 75 ? 6 : 2;
                return Math.min(90, prev + step);
            });
        }, 110);
    }, [clearBarTimers]);

    const tryComplete = useCallback(() => {
        if (activeVisitsRef.current.size > 0 || minDelayActiveRef.current) {
            return;
        }

        clearBarTimers();
        setProgress(100);
        setIsContentLoading(false);

        hideBarTimerRef.current = window.setTimeout(() => {
            setBarVisible(false);
            setProgress(0);
        }, 220);
    }, [clearBarTimers]);

    const triggerContentDelay = useCallback(
        (delayMs = CONTENT_DELAY_MS) => {
            if (contentDelayTimerRef.current !== null) {
                window.clearTimeout(contentDelayTimerRef.current);
            }

            minDelayActiveRef.current = true;
            setIsContentLoading(true);
            startBar();

            contentDelayTimerRef.current = window.setTimeout(() => {
                minDelayActiveRef.current = false;
                contentDelayTimerRef.current = null;
                tryComplete();
            }, delayMs);
        },
        [startBar, tryComplete],
    );

    useEffect(() => {
        // Initial boot skeleton + top bar reveal
        triggerContentDelay(320);

        const removeStart = router.on('start', (event) => {
            const visit = event.detail.visit;
            if (isBackgroundOrPrefetchVisit(visit)) {
                return;
            }

            activeVisitsRef.current.add(visit.id);
            startBar();

            if (!visit.preserveState) {
                if (contentDelayTimerRef.current !== null) {
                    window.clearTimeout(contentDelayTimerRef.current);
                    contentDelayTimerRef.current = null;
                }
                minDelayActiveRef.current = true;
                setIsContentLoading(true);
                contentDelayTimerRef.current = window.setTimeout(() => {
                    minDelayActiveRef.current = false;
                    contentDelayTimerRef.current = null;
                    tryComplete();
                }, CONTENT_DELAY_MS);
            }
        });

        const removeProgress = router.on('progress', (event) => {
            const pct = event.detail.progress?.percentage;
            if (typeof pct === 'number') {
                setProgress((prev) => Math.max(prev, Math.min(92, pct)));
            }
        });

        const removeNavigate = router.on('navigate', () => {
            // Ensures prefetched/cached page visits still show a smooth skeleton + bar transition
            if (!minDelayActiveRef.current) {
                triggerContentDelay(300);
            }
        });

        const removeFinish = router.on('finish', (event) => {
            const visit = event.detail.visit;
            if (isBackgroundOrPrefetchVisit(visit)) {
                return;
            }

            activeVisitsRef.current.delete(visit.id);
            tryComplete();
        });

        return () => {
            clearBarTimers();
            if (contentDelayTimerRef.current !== null) {
                window.clearTimeout(contentDelayTimerRef.current);
            }
            removeStart();
            removeProgress();
            removeNavigate();
            removeFinish();
        };
    }, [clearBarTimers, startBar, triggerContentDelay, tryComplete]);

    return (
        <LoadingContext.Provider
            value={{
                isLoadingBarVisible: barVisible,
                isContentLoading,
            }}
        >
            {barVisible && (
                <>
                    <div
                        aria-hidden="true"
                        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 bg-primary/15"
                    >
                        <div
                            className="h-full bg-gradient-to-r from-primary via-indigo-400 to-primary shadow-[0_0_8px_var(--color-primary)] transition-[width] duration-200 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <div
                        role="status"
                        aria-live="polite"
                        className="pointer-events-none fixed right-4 bottom-4 z-50 inline-flex items-center gap-2 rounded-full border border-border bg-card/95 px-3.5 py-2 text-xs font-medium text-foreground shadow-lg backdrop-blur"
                    >
                        <Spinner className="size-3.5 text-primary" />
                        <span>Loading...</span>
                    </div>
                </>
            )}

            {children}
        </LoadingContext.Provider>
    );
}
