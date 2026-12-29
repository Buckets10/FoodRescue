import { useEffect } from 'react';

const FRAME_TARGET_MS = 16.7;

export function usePerformanceAudit() {
    useEffect(() => {
        let observer: PerformanceObserver | null = null;
        let frameId: number | null = null;
        let previousFrame: number | null = null;
        let stopped = false;

        const auditFrame = (now: number) => {
            if (stopped) return;
            if (previousFrame !== null) {
                const gap = now - previousFrame;
                if (gap > FRAME_TARGET_MS) {
                    console.warn(`Frame >16.7 ms terdeteksi: ${gap.toFixed(1)} ms`);
                }
            }
            previousFrame = now;
            frameId = requestAnimationFrame(auditFrame);
        };

        if (typeof PerformanceObserver !== 'undefined') {
            try {
                observer = new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        if (entry.duration > FRAME_TARGET_MS) {
                            console.warn(`Long task terdeteksi: ${entry.duration.toFixed(1)} ms`);
                        }
                    }
                });
                observer.observe({ entryTypes: ['longtask'] });
            } catch (error) {
                console.warn('PerformanceObserver longtask tidak didukung:', error);
            }
        }

        if (typeof requestAnimationFrame === 'function') {
            frameId = requestAnimationFrame(auditFrame);
        }

        return () => {
            stopped = true;
            if (frameId !== null) cancelAnimationFrame(frameId);
            observer?.disconnect();
        };
    }, []);
}
