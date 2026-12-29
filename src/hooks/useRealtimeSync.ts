import { useEffect } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { BehaviorSubject, EMPTY, Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { WS_URL } from '../config/env';
import { makeDummyFood } from '../data/dummyFood';
import { createSurplusFeed } from '../services/realtime';
import { registerBackgroundSync } from '../services/backgroundSync';
import { loadItemsCacheResult, loadVerificationsCacheResult, saveItemsCache, saveVerificationsCache } from '../services/offlineCache';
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
        // Mode demo (tanpa WS_URL) langsung jalan sambil tetap menunggu sinyal NetInfo bila offline.
        const online$ = new BehaviorSubject<boolean>(!WS_URL);

        const hydrateInitial = async () => {
            const itemsRes = await loadItemsCacheResult();
            const verifiedRes = await loadVerificationsCacheResult();
            if (!alive) return;
            if (!verifiedRes.ok) console.warn('Hydration verifikasi fallback:', verifiedRes.message);
            if (verifiedRes.ok && verifiedRes.data) {
                dispatch({ type: 'verifications/loaded', verifications: verifiedRes.data });
            }
            if (!itemsRes.ok) console.warn('Hydration inventaris fallback ke dummy:', itemsRes.message);
            const initialItems = itemsRes.ok && itemsRes.data && itemsRes.data.length
                ? itemsRes.data
                : makeDummyFood();
            dispatch({ type: 'items/loaded', items: initialItems });
        };

        // Saat kembali ke foreground, hanya gabungkan item baru dari cache (mis. hasil backgroundSync)
        // agar perubahan in-memory terbaru yang belum selesai di-debounce tidak tertimpa cache lama.
        const mergeCacheOnActive = async () => {
            const { hydrated } = useSurplusStore.getState();
            if (!hydrated) {
                await hydrateInitial();
                return;
            }
            const itemsRes = await loadItemsCacheResult();
            if (!alive || !itemsRes.ok || !itemsRes.data) return;
            for (const item of itemsRes.data) {
                dispatch({ type: 'item/added', item });
            }
        };

        void hydrateInitial().catch((error) => {
            console.error('Hydration cache gagal:', error);
            if (alive) dispatch({ type: 'items/loaded', items: makeDummyFood() });
        });

        const appStateSub = AppState.addEventListener('change', (state) => {
            if (state === 'active') void mergeCacheOnActive().catch((error) => console.error('Merge cache saat aktif gagal:', error));
            if (state === 'background') {
                const { hydrated, items } = useSurplusStore.getState();
                // Jangan menimpa cache di disk dengan array kosong sebelum hidrasi awal selesai.
                if (hydrated) {
                    void saveItemsCache(items).catch((error) => console.error('Persist saat background gagal:', error));
                }
            }
        });

        void registerBackgroundSync().catch((error) => console.error('Registrasi background sync gagal:', error));

        const unsubNet = NetInfo.addEventListener((s) => {
            const ok = WS_URL
                ? s.isConnected === true && s.isInternetReachable !== false
                : s.isConnected === true;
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
            useSurplusStore.subscribe((s, prev) => {
                // Lewati penulisan ulang segera setelah hidrasi awal (prev.hydrated === false).
                if (s.hydrated && prev.hydrated && s.items !== prev.items) sub.next(s.items);
            })
        )
            .pipe(debounceTime(1_000))
            .subscribe((items) => {
                void saveItemsCache(items).catch((error) => console.error('Persist inventaris gagal:', error));
            });

        // Disimpan langsung (tanpa debounce): catatan serah terima tidak boleh hilang.
        const unsubVerified = useSurplusStore.subscribe((s, prev) => {
            if (s.verifications !== prev.verifications) {
                void saveVerificationsCache(s.verifications).catch((error) => console.error('Persist verifikasi gagal:', error));
            }
        });

        return () => {
            unsubVerified();
            appStateSub.remove();
            alive = false;
            unsubNet();
            feedSub.unsubscribe();
            persistSub.unsubscribe();
            online$.complete();
        };
    }, []);
}
