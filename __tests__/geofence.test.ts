import { Coordinate } from '../src/types';
import { DEFAULT_SERVICE_RADIUS_KM, ARRIVAL_GEOFENCE_METERS, checkGeofence } from '../src/utils/geofence';

// Titik referensi: kampus UMM (kira-kira)
const kampus: Coordinate = { latitude: -7.9245, longitude: 112.6313 };

describe('checkGeofence (util spasial)', () => {
  it('menyatakan titik tepat di pusat berada di dalam geofence', () => {
    const r = checkGeofence(kampus, kampus, 5);
    expect(r.inside).toBe(true);
    expect(r.distanceKm).toBe(0);
    expect(r.radiusKm).toBe(5);
  });

  it('menyatakan titik dekat pusat berada di dalam geofence', () => {
    // Geser ~0.01 derajat bujur (~1.1 km) -> masih < 5 km
    const target: Coordinate = { latitude: kampus.latitude, longitude: kampus.longitude + 0.01 };
    const r = checkGeofence(kampus, target, DEFAULT_SERVICE_RADIUS_KM);
    expect(r.inside).toBe(true);
    expect(r.distanceKm).toBeGreaterThan(0);
    expect(r.distanceKm).toBeLessThan(DEFAULT_SERVICE_RADIUS_KM);
  });

  it('menyatakan titik jauh berada di luar geofence', () => {
    // Geser ~0.1 derajat bujur (~11 km) -> di luar radius 5 km
    const target: Coordinate = { latitude: kampus.latitude, longitude: kampus.longitude + 0.1 };
    const r = checkGeofence(kampus, target, DEFAULT_SERVICE_RADIUS_KM);
    expect(r.inside).toBe(false);
    expect(r.distanceKm).toBeGreaterThan(DEFAULT_SERVICE_RADIUS_KM);
  });

  it('titik tepat di bawah radius dianggap di dalam (boundary inclusive)', () => {
    // 1 derajat bujur di dekat khatulistiwa ~111.32 km
    const radiusKm = 1;
    const target: Coordinate = { latitude: kampus.latitude, longitude: kampus.longitude + (radiusKm / 111.32) * 0.999 };
    const r = checkGeofence(kampus, target, radiusKm);
    expect(r.inside).toBe(true);
  });

  it('titik tepat di atas radius dinyatakan di luar (boundary inclusive)', () => {
    const radiusKm = 1;
    const target: Coordinate = { latitude: kampus.latitude, longitude: kampus.longitude + (radiusKm / 111.32) * 1.1 };
    const r = checkGeofence(kampus, target, radiusKm);
    expect(r.inside).toBe(false);
  });

  it('geofence kedatangan kurir (150 m) menolak titik 500 m dan menerima titik 100 m', () => {
    const metersToDeg = (m: number) => m / 111_320;
    const dekat: Coordinate = { latitude: kampus.latitude + metersToDeg(100), longitude: kampus.longitude };
    const jauh: Coordinate = { latitude: kampus.latitude + metersToDeg(500), longitude: kampus.longitude };
    const rDekat = checkGeofence(kampus, dekat, ARRIVAL_GEOFENCE_METERS / 1000);
    const rJauh = checkGeofence(kampus, jauh, ARRIVAL_GEOFENCE_METERS / 1000);
    expect(rDekat.inside).toBe(true);
    expect(rJauh.inside).toBe(false);
  });

  it('radius negatif tidak pernah menyatakan titik di dalam', () => {
    const r = checkGeofence(kampus, kampus, -1);
    expect(r.inside).toBe(false);
  });
});
