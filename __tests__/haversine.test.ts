import { haversineKm } from '../src/utils/haversine';

const MALANG = { latitude: -7.9666, longitude: 112.6326 };
const SURABAYA = { latitude: -7.2575, longitude: 112.7521 };

it('jarak Malang ke Surabaya sekitar 78 km', () => {
    const d = haversineKm(MALANG, SURABAYA);
    expect(d).toBeGreaterThan(75);
    expect(d).toBeLessThan(85);
});
it('jarak titik ke dirinya sendiri = 0', () => expect(haversineKm(MALANG, MALANG)).toBe(0));
it('simetris: d(a,b) == d(b,a)', () => expect(haversineKm(MALANG, SURABAYA)).toBeCloseTo(haversineKm(SURABAYA, MALANG), 10));
it('1 derajat lintang ≈ 111 km', () => {
    expect(haversineKm({ latitude: 0, longitude: 0 }, { latitude: 1, longitude: 0 })).toBeCloseTo(111.19, 1);
});
