import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { BehaviorSubject, EMPTY, Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { WS_URL } from '../config/env';
import { makeDummyFood } from '../data/dummyFood';
import { createSurplusFeed } from '../services/realtime';
import { loadItemsCache, loadVerificationsCache, saveItemsCache, saveVerificationsCache } from '../services/offlineCache';
import { useSurplusStore } from '../store/useSurplusStore';
import { RealtimeEvent } from '../types';

/**
 * Dipasang SEKALI di root. Tugas:
 * 1. Hydrate: cache (offline-first) -> fallback data contoh.
 * 2. NetInfo -> status koneksi; saat offline feed real-time dijeda (graceful fallback).
 * 3. Feed real-time (WebSocket / simulasi) -> dispatch ke store.
 * 4. Persist inventaris ke cache (debounce 1 dtk).
 */
export function useRealtimeSync() {
    useEffect(() => {
        const { dispatch } = useSurplusStore.getState();
        let alive = true;
        const online$ = new BehaviorSubject<boolean>(true);

        (async () => {
            const cached = await loadItemsCache();
            const verified = await loadVerificationsCache();
            if (alive && verified) dispatch({ type: 'verifications/loaded', verifications: verified });
            if (alive) dispatch({ type: 'items/loaded', items: cached && cached.length ? cached : makeDummyFood() });
        })();

        const unsubNet = NetInfo.addEventListener((s) => {
            const ok = s.isConnected !== false && s.isInternetReachable !== false;
            online$.next(ok);
            if (!ok) dispatch({ type: 'connection/changed', status: 'offline' });
        });

        const feedSub = online$
            .pipe(
                distinctUntilChanged(),
                switchMap((on): Observable<RealtimeEvent> =>
                    on
                        ? createSurplusFeed((status) => dispatch({ type: 'connection/changed', status }), { wsUrl: WS_URL })
                        : EMPTY
                )
            )
            .subscribe({
                next: (ev) =>
                    ev.type === 'surplus/new'
                        ? dispatch({ type: 'item/added', item: ev.item })
                        : dispatch({ type: 'item/removed', itemId: ev.itemId }),
                error: () => dispatch({ type: 'connection/changed', status: 'offline' }),
            });

        const persistSub = new Observable<ReturnType<typeof useSurplusStore.getState>['items']>((sub) =>
            useSurplusStore.subscribe((s, prev) => { if (s.items !== prev.items) sub.next(s.items); })
        )
            .pipe(debounceTime(1_000))
            .subscribe((items) => { void saveItemsCache(items).catch(() => undefined); });

        // Disimpan langsung (tanpa debounce): catatan serah terima tidak boleh hilang.
        const unsubVerified = useSurplusStore.subscribe((s, prev) => {
            if (s.verifications !== prev.verifications) void saveVerificationsCache(s.verifications).catch(() => undefined);
        });

        return () => {
            unsubVerified();
            alive = false;
            unsubNet();
            feedSub.unsubscribe();
            persistSub.unsubscribe();
            online$.complete();
        };
    }, []);
}
