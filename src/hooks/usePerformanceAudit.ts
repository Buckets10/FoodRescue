import { useEffect } from 'react';

export function usePerformanceAudit() {
    useEffect(() => {
        if (typeof PerformanceObserver === 'undefined') return;
        let observer: PerformanceObserver | null = null;
        try {
            observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.duration > 16) {
                        console.warn(`Long task terdeteksi: ${entry.duration.toFixed(1)} ms`);
                    }
                }
            });
            observer.observe({ entryTypes: ['longtask'] });
        } catch (error) {
            console.error('Performance audit tidak tersedia:', error);
        }
        return () => observer?.disconnect();
    }, []);
}
