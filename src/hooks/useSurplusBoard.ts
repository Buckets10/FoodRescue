import { useCallback, useMemo, useState } from 'react';
import { CURRENT_RECIPIENT } from '../data/dummyFood';
import { selectConnection, selectCouriers, selectDispatch, selectHydrated, selectItems, useSurplusStore } from '../store/useSurplusStore';
import { matchNearest } from '../utils/matching';
import { useFoodSearch } from './useFoodSearch';
import { useLocationTracking } from './useLocationTracking';

/** Model layar peta: semua logika di sini, layar hanya merender (Separation of Concerns). */
export function useSurplusBoard() {
    const [isMoving, setIsMoving] = useState(false);
    const { position, error } = useLocationTracking(isMoving);
    const items = useSurplusStore(selectItems);
    const couriers = useSurplusStore(selectCouriers);
    const hydrated = useSurplusStore(selectHydrated);
    const connection = useSurplusStore(selectConnection);
    const dispatch = useSurplusStore(selectDispatch);
    const { query, setQuery, results } = useFoodSearch(items);

    // Titik asal penjodohan: posisi GPS jika ada, jika tidak lokasi penerima terdaftar.
    const origin = position ?? CURRENT_RECIPIENT.location;
    const matches = useMemo(() => matchNearest(origin, results), [origin, results]);
    const best = matches[0]?.item.id ?? null;

    const claim = useCallback(
        (itemId: string) => dispatch({ type: 'item/claimed', itemId, recipientId: CURRENT_RECIPIENT.id }),
        [dispatch]
    );

    return { isMoving, setIsMoving, position, error, matches, best, query, setQuery, hydrated, connection, couriers, claim, hasGps: position !== null };
}
