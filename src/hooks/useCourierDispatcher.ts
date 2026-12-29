import { useEffect, useRef } from 'react';
import { Subscription } from 'rxjs';
import { useShallow } from 'zustand/react/shallow';
import { COURIER_START, CURRENT_RECIPIENT } from '../data/dummyFood';
import { trackCourier$ } from '../services/courierSimulator';
import { useSurplusStore } from '../store/useSurplusStore';

/**
 * Setiap item berstatus `claimed` otomatis ditugaskan ke kurir (simulasi);
 * posisi kurir mengalir ke store via dispatch. Satu subscription per item,
 * semuanya di-unsubscribe saat unmount.
 */
export function useCourierDispatcher() {
    const subs = useRef(new Map<string, Subscription>());
    const claimedIds = useSurplusStore(
        useShallow((s) => s.items.filter((i) => i.status === 'claimed' || i.status === 'picked_up').map((i) => i.id))
    );

    useEffect(() => {
        const { items, couriers, dispatch } = useSurplusStore.getState();
        const active = new Set(claimedIds);
        for (const [id, sub] of subs.current) {
            if (!active.has(id)) {
                sub.unsubscribe();
                subs.current.delete(id);
            }
        }
        for (const id of claimedIds) {
            if (subs.current.has(id) || couriers[id]?.phase === 'arrived') continue;
            const item = items.find((i) => i.id === id);
            if (!item) continue;
            const sub = trackCourier$(id, COURIER_START, item.location, CURRENT_RECIPIENT.location).subscribe({
                next: (courier) => dispatch({ type: 'courier/updated', courier }),
                complete: () => subs.current.delete(id),
            });
            subs.current.set(id, sub);
        }
    }, [claimedIds]);

    useEffect(() => {
        const map = subs.current;
        return () => {
            map.forEach((s) => s.unsubscribe());
            map.clear();
        };
    }, []);
}
