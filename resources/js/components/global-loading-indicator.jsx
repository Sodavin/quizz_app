import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { Spinner } from '@/components/ui/spinner';
export function GlobalLoadingIndicator() {
    const [active, setActive] = useState(false);
    const [progress, setProgress] = useState(0);
    const trickleRef = useRef(null);
    const hideRef = useRef(null);
    const clearTimers = () => {
        if (trickleRef.current !== null) {
            window.clearInterval(trickleRef.current);
            trickleRef.current = null;
        }
        if (hideRef.current !== null) {
            window.clearTimeout(hideRef.current);
            hideRef.current = null;
        }
    };
    const startLoading = () => {
        clearTimers();
        setActive(true);
        setProgress(18);
        trickleRef.current = window.setInterval(() => {
            setProgress((prev) => {
                if (prev >= 90) {
                    return prev;
                }
                const step = prev < 50 ? 12 : prev < 75 ? 6 : 2;
                return Math.min(90, prev + step);
            });
        }, 120);
    };
    const finishLoading = () => {
        clearTimers();
        setProgress(100);
        hideRef.current = window.setTimeout(() => {
            setActive(false);
            setProgress(0);
        }, 260);
    };
    useEffect(() => {
        // Brief initial load indicator when page boots
        startLoading();
        const initialTimer = window.setTimeout(() => {
            finishLoading();
        }, 180);
        const removeStart = router.on('start', () => {
            startLoading();
        });
        const removeProgress = router.on('progress', (event) => {
            const pct = event.detail.progress?.percentage;
            if (typeof pct === 'number') {
                setProgress((prev) => Math.max(prev, Math.min(95, pct)));
            }
        });
        const removeFinish = router.on('finish', () => {
            finishLoading();
        });
        return () => {
            window.clearTimeout(initialTimer);
            clearTimers();
            removeStart();
            removeProgress();
            removeFinish();
        };
    }, []);
    if (!active) {
        return null;
    }
    return (
        <>
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 bg-primary/15"
            >
                <div
                    className="h-full bg-gradient-to-r from-primary via-indigo-400 to-primary shadow-[0_0_10px_var(--color-primary)] transition-all duration-200 ease-out"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div
                role="status"
                aria-live="polite"
                className="pointer-events-none fixed top-3 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-border bg-card/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-md backdrop-blur"
            >
                <Spinner className="size-3.5 text-primary" />
                <span>Loading...</span>
            </div>
        </>
    );
}
