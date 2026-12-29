import { useCallback, useMemo, useState } from 'react';
import { CURRENT_RECIPIENT } from '../data/dummyFood';
import { selectConnection, selectCouriers, selectDispatch, selectHydrated, selectItems, useSurplusStore } from '../store/useSurplusStore';
import { ARRIVAL_GEOFENCE_METERS, DEFAULT_SERVICE_RADIUS_KM, checkGeofence } from '../utils/geofence';
import { matchNearest } from '../utils/matching';
import { useFoodSearch } from './useFoodSearch';
import { useLocationTracking } from './useLocationTracking';

/** Model layar peta: semua logika di sini, layar hanya merender (Separation of Concerns). */
export function useSurplusBoard(active = true) {
    const [isMoving, setIsMoving] = useState(false);
    const [radiusKm, setRadiusKm] = useState<number | null>(DEFAULT_SERVICE_RADIUS_KM);
    const { position, error, permissionBlocked } = useLocationTracking(isMoving, active);
    const items = useSurplusStore(selectItems);
    const couriers = useSurplusStore(selectCouriers);
    const hydrated = useSurplusStore(selectHydrated);
    const connection = useSurplusStore(selectConnection);
    const dispatch = useSurplusStore(selectDispatch);
    const { query, setQuery, results } = useFoodSearch(items);

    // Titik asal penjodohan: posisi GPS jika ada, jika tidak lokasi penerima terdaftar.
    const origin = position ?? CURRENT_RECIPIENT.location;
    const matches = useMemo(
        () => matchNearest(origin, results, radiusKm === null ? undefined : { maxKm: radiusKm }),
        [origin, results, radiusKm]
    );
    const best = matches[0]?.item.id ?? null;

    // Deteksi geofence kedatangan kurir di sekitar titik penerima atau donatur.
    const geofenceAlert = useMemo(() => {
        const arrivalKm = ARRIVAL_GEOFENCE_METERS / 1000;
        for (const courier of Object.values(couriers)) {
            const item = items.find((i) => i.id === courier.itemId);
            if (!item) continue;
            if (courier.phase === 'arrived' || checkGeofence(CURRENT_RECIPIENT.location, courier.position, arrivalKm).inside) {
                return `Kurir ${item.name} memasuki radius ${ARRIVAL_GEOFENCE_METERS} m dari lokasi penerima.`;
            }
            if (courier.phase === 'to_donor' && checkGeofence(item.location, courier.position, arrivalKm).inside) {
                return `Kurir ${item.name} memasuki radius ${ARRIVAL_GEOFENCE_METERS} m dari ${item.donorName}.`;
            }
        }
        return null;
    }, [couriers, items]);

    const claimedItems = useMemo(
        () => items.filter((i) => i.status === 'claimed'),
        [items]
    );

    const claim = useCallback(
        (itemId: string) => dispatch({ type: 'item/claimed', itemId, recipientId: CURRENT_RECIPIENT.id }),
        [dispatch]
    );

    return {
        isMoving, setIsMoving, position, origin, error, permissionBlocked, matches, claimedItems, best, query, setQuery,
        hydrated, connection, couriers, claim, hasGps: position !== null,
        radiusKm, setRadiusKm, geofenceAlert,
    };
}
