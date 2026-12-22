import { Coordinate } from '../types';

const R = 6371; // radius bumi (km)
const toRad = (d: number) => (d * Math.PI) / 180;

/** Jarak garis lurus (great-circle) antara dua koordinat, dalam km. */
export function haversineKm(a: Coordinate, b: Coordinate): number {
    const dLat = toRad(b.latitude - a.latitude);
    const dLon = toRad(b.longitude - a.longitude);
    const h =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
}
