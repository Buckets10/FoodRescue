import { useEffect } from 'react';
import { AppState } from 'react-native';

const FRAME_TARGET_MS = 16.7;

/**
 * Audit performa 16 ms / 60 FPS hanya di mode pengembangan (__DEV__).
 * Otomatis berhenti saat aplikasi keluar dari state 'active' (background/inactive)
 * agar tidak menghasilkan false-positive gap frame.
 */
export function usePerformanceAudit() {
    useEffect(() => {
        if (!__DEV__) return;

        let observer: PerformanceObserver | null = null;
        let frameId: number | null = null;
        let previousFrame: number | null = null;
        let stopped = false;
        let isActive = AppState.currentState === 'active';

        const stopFrameLoop = () => {
            if (frameId !== null) {
                cancelAnimationFrame(frameId);
                frameId = null;
            }
            previousFrame = null;
        };

        const auditFrame = (now: number) => {
            if (stopped || !isActive) {
                frameId = null;
                return;
            }
            if (previousFrame !== null) {
                const gap = now - previousFrame;
                if (gap > FRAME_TARGET_MS) {
                    console.warn(`Frame >16.7 ms terdeteksi: ${gap.toFixed(1)} ms`);
                }
            }
            previousFrame = now;
            frameId = requestAnimationFrame(auditFrame);
        };

        const startFrameLoop = () => {
            if (stopped || !isActive || frameId !== null || typeof requestAnimationFrame !== 'function') return;
            previousFrame = null;
            frameId = requestAnimationFrame(auditFrame);
        };

        const appStateSub = AppState.addEventListener('change', (state) => {
            isActive = state === 'active';
            if (isActive) startFrameLoop();
            else stopFrameLoop();
        });

        if (typeof PerformanceObserver !== 'undefined') {
            try {
                observer = new PerformanceObserver((list) => {
                    if (!isActive) return;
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

        startFrameLoop();

        return () => {
            stopped = true;
            stopFrameLoop();
            appStateSub.remove();
            observer?.disconnect();
        };
    }, []);
}
