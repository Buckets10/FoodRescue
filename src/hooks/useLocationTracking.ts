import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { Coordinate } from '../types';

/**
 * Tracking lokasi foreground dengan distanceInterval adaptif:
 * 10 m saat bergerak, 50 m saat diam (hemat baterai).
 * Izin diminta Just-In-Time saat hook aktif; error ditampilkan eksplisit.
 */
export function useLocationTracking(forceMoving: boolean, enabled = true) {
    const [autoMoving, setAutoMoving] = useState(false);
    const isMoving = forceMoving || autoMoving; // adaptif: otomatis dari kecepatan GPS
    const [position, setPosition] = useState<Coordinate | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [permissionBlocked, setPermissionBlocked] = useState(false);

    useEffect(() => {
        if (!enabled) return;
        let cancelled = false;
        let sub: Location.LocationSubscription | null = null;

        (async () => {
            try {
                const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
                if (cancelled) return;
                if (status !== 'granted') {
                    setPermissionBlocked(!canAskAgain);
                    setError(
                        canAskAgain
                            ? 'Izin lokasi ditolak. Jarak ke surplus tidak dapat dihitung.'
                            : 'Izin lokasi diblokir. Aktifkan lewat Pengaturan aplikasi.'
                    );
                    return;
                }
                setPermissionBlocked(false);
                if (!(await Location.hasServicesEnabledAsync())) {
                    if (!cancelled) setError('GPS nonaktif. Nyalakan layanan lokasi.');
                    return;
                }
                setError(null);

                const s = await Location.watchPositionAsync(
                    { accuracy: Location.Accuracy.Balanced, distanceInterval: isMoving ? 10 : 50 },
                    (loc) => {
                        if (cancelled) return;
                        const speed = loc.coords.speed ?? 0; // m/s
                        if (speed > 1.2) setAutoMoving(true);
                        else if (speed >= 0 && speed < 0.5) setAutoMoving(false);
                        setPosition({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
                    }
                );
                if (cancelled) s.remove(); // unmount terjadi saat await berjalan
                else sub = s;
            } catch (e) {
                if (!cancelled) setError(`Gagal membaca lokasi: ${(e as Error).message}`);
            }
        })();

        return () => {
            cancelled = true;
            sub?.remove(); // cleanup: tidak ada subscription lokasi yang tertinggal
            sub = null;
        };
    }, [isMoving, enabled]);

    return { position, error, permissionBlocked };
}
