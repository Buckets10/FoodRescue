import { Coordinate, FoodItem } from '../types';
import { haversineKm } from './haversine';

export interface MatchResult {
    item: FoodItem;
    distanceKm: number;
}

/**
 * Penjodohan lokasi: urutkan surplus yang masih tersedia & belum kedaluwarsa
 * berdasarkan jarak Haversine dari titik asal (penerima / posisi pengguna).
 * Fungsi murni: tidak memutasi `items`.
 */
export function matchNearest(
    origin: Coordinate,
    items: readonly FoodItem[],
    opts: { maxKm?: number; now?: number } = {}
): MatchResult[] {
    const { maxKm = Infinity, now = Date.now() } = opts;
    return items
        .filter((i) => i.status === 'available' && new Date(i.expiresAt).getTime() > now)
        .map((item) => ({ item, distanceKm: haversineKm(origin, item.location) }))
        .filter((m) => m.distanceKm <= maxKm)
        .sort((a, b) => a.distanceKm - b.distanceKm);
}

/** Interpolasi linear antara dua titik (cukup akurat untuk jarak kota). t di [0,1]. */
export function lerpCoord(a: Coordinate, b: Coordinate, t: number): Coordinate {
    const k = Math.min(1, Math.max(0, t));
    return {
        latitude: a.latitude + (b.latitude - a.latitude) * k,
        longitude: a.longitude + (b.longitude - a.longitude) * k,
    };
}
