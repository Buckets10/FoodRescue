import { matchNearest, lerpCoord } from '../src/utils/matching';
import { FoodItem } from '../src/types';

// Donor di sekitar Jakarta Selatan
const origin = { latitude: -6.2, longitude: 106.816 };

function item(partial: Partial<FoodItem>): FoodItem {
    return {
        id: 'x',
        name: 'Nasi',
        quantity: 5,
        donorName: 'Resto',
        location: origin,
        expiresAt: new Date(Date.now() + 3600_000).toISOString(), // 1 jam lagi
        status: 'available',
        ...partial,
    };
}

const FUTURE = new Date(Date.now() + 3600_000).toISOString();
const PAST = new Date(Date.now() - 3600_000).toISOString();

it('mengurutkan hasil dari jarak terdekat', () => {
    const items = [
        item({ id: 'jauh', location: { latitude: -6.35, longitude: 106.85 } }),
        item({ id: 'dekat', location: { latitude: -6.2001, longitude: 106.8161 } }),
        item({ id: 'tengah', location: { latitude: -6.25, longitude: 106.82 } }),
    ];
    const hasil = matchNearest(origin, items);
    expect(hasil.map((m) => m.item.id)).toEqual(['dekat', 'tengah', 'jauh']);
    expect(hasil[0].distanceKm).toBeLessThan(0.1);
});

it('menyaring item yang sudah diklaim, terkirim, atau kedaluwarsa', () => {
    const items = [
        item({ id: 'claimed', status: 'claimed' }),
        item({ id: 'delivered', status: 'delivered' }),
        item({ id: 'picked', status: 'picked_up' }),
        item({ id: 'expired', expiresAt: PAST }),
        item({ id: 'ok', expiresAt: FUTURE }),
    ];
    const hasil = matchNearest(origin, items);
    expect(hasil).toHaveLength(1);
    expect(hasil[0].item.id).toBe('ok');
});

it('menghormati batas radius maxKm', () => {
    const items = [
        item({ id: 'dekat', location: { latitude: -6.2001, longitude: 106.8161 } }),
        item({ id: 'jauh', location: { latitude: -6.35, longitude: 106.85 } }),
    ];
    const hasil = matchNearest(origin, items, { maxKm: 5 });
    expect(hasil.map((m) => m.item.id)).toEqual(['dekat']);
});

it('tidak memutasi array input (fungsi murni)', () => {
    const items = [item({ id: 'a' }), item({ id: 'b' })];
    const snapshot = [...items];
    matchNearest(origin, items);
    expect(items).toEqual(snapshot);
});

describe('lerpCoord', () => {
    const a = { latitude: 0, longitude: 0 };
    const b = { latitude: 10, longitude: 20 };

    it('t = 0 -> titik awal, t = 1 -> titik akhir', () => {
        expect(lerpCoord(a, b, 0)).toEqual(a);
        expect(lerpCoord(a, b, 1)).toEqual(b);
    });

    it('t = 0.5 -> titik tengah', () => {
        expect(lerpCoord(a, b, 0.5)).toEqual({ latitude: 5, longitude: 10 });
    });

    it('t di luar [0,1] dijepit (clamp)', () => {
        expect(lerpCoord(a, b, -1)).toEqual(a);
        expect(lerpCoord(a, b, 2)).toEqual(b);
    });
});
