import { Observable, Subscriber, defer, timer } from 'rxjs';
import { map, repeat, retry, tap } from 'rxjs/operators';
import { webSocket } from 'rxjs/webSocket';
import { makeIncomingFood } from '../data/dummyFood';
import { ConnectionStatus, RealtimeEvent } from '../types';
import { parseRealtimeEvent } from '../utils/realtimeEvent';

/**
 * Feed event real-time sebagai Observable.
 * - Jika `wsUrl` diberikan  : WebSocket sungguhan, auto-reconnect tiap 3 dtk.
 * - Jika tidak (mode demo)  : simulasi — surplus baru muncul tiap `intervalMs`.
 * Unsubscribe menutup koneksi / timer (tidak ada kebocoran).
 */
export function createSurplusFeed(
    onStatus: (s: ConnectionStatus) => void,
    opts: { wsUrl?: string; intervalMs?: number; firstDelayMs?: number } = {}
): Observable<RealtimeEvent> {
    const { wsUrl, intervalMs = 20_000, firstDelayMs = 8_000 } = opts;

    if (wsUrl) {
        return new Observable<RealtimeEvent>((sub: Subscriber<RealtimeEvent>) => {
            let active = true;
            const emitStatus = (status: ConnectionStatus) => {
                if (active) onStatus(status);
            };
            const s = defer(() => {
                emitStatus('connecting');
                return webSocket<RealtimeEvent>({
                    url: wsUrl,
                    openObserver: { next: () => emitStatus('online') },
                    closeObserver: { next: () => emitStatus('offline') },
                }).pipe(
                    map((value): RealtimeEvent => {
                        const event = parseRealtimeEvent(value);
                        if (!event) throw new Error('Format event WebSocket tidak dikenali.');
                        return event;
                    }),
                    tap({ error: () => emitStatus('offline') })
                );
            })
                .pipe(
                    retry({ delay: 3_000 }),
                    repeat({ delay: 3_000 })
                )
                .subscribe(sub);
            return () => {
                active = false;
                s.unsubscribe();
            };
        });
    }

    return new Observable<RealtimeEvent>((sub) => {
        onStatus('online');
        const s = timer(firstDelayMs, intervalMs)
            .pipe(map((seq): RealtimeEvent => ({ type: 'surplus/new', item: makeIncomingFood(seq) })))
            .subscribe(sub);
        return () => s.unsubscribe();
    });
}
