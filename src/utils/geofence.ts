import { Coordinate } from '../types';
import { haversineKm } from './haversine';

/** Radius geofence layanan default untuk penjodohan surplus (km). */
export const DEFAULT_SERVICE_RADIUS_KM = 5;

/** Radius geofence kedatangan kurir di titik donatur/penerima (meter). */
export const ARRIVAL_GEOFENCE_METERS = 150;

export interface GeofenceCheck {
    inside: boolean;
    distanceKm: number;
    radiusKm: number;
}

/**
 * Cek apakah `target` berada di dalam lingkaran geofence berpusat di `center`.
 * Fungsi murni berbasis formula Haversine.
 */
export function checkGeofence(center: Coordinate, target: Coordinate, radiusKm: number): GeofenceCheck {
    const distanceKm = haversineKm(center, target);
    return {
        inside: radiusKm >= 0 && distanceKm <= radiusKm,
        distanceKm,
        radiusKm,
    };
}

