import { parseRealtimeEvent, applyRealtimeEvent } from '../src/utils/realtimeEvent';
import { FoodItem } from '../src/types';

const item: FoodItem = {
    id: 'item-1',
    name: 'Nasi goreng',
    quantity: 3,
    donorName: 'Resto A',
    location: { latitude: -6.2, longitude: 106.8 },
    expiresAt: '2026-12-31T00:00:00.000Z',
    status: 'available',
};

describe('parseRealtimeEvent', () => {
    it('menerima surplus/new dengan item lengkap', () => {
        const parsed = parseRealtimeEvent({ type: 'surplus/new', item });
        expect(parsed).toEqual({ type: 'surplus/new', item });
    });

    it('menerima surplus/removed dengan itemId string', () => {
        expect(parseRealtimeEvent({ type: 'surplus/removed', itemId: 'item-1' }))
            .toEqual({ type: 'surplus/removed', itemId: 'item-1' });
    });

    it.each([
        ['null', null],
        ['bukan objek', 'surplus/new'],
        ['type tidak dikenal', { type: 'surplus/edited' }],
        ['surplus/new tanpa item', { type: 'surplus/new' }],
        ['item tanpa nama', { type: 'surplus/new', item: { ...item, name: undefined } }],
        ['item dengan status invalid', { type: 'surplus/new', item: { ...item, status: 'gone' } }],
        ['item tanpa lokasi', { type: 'surplus/new', item: { ...item, location: undefined } }],
        ['removed tanpa itemId', { type: 'surplus/removed' }],
    ])('menolak %s', (_desc, value) => {
        expect(parseRealtimeEvent(value)).toBeNull();
    });
});

describe('applyRealtimeEvent', () => {
    const awal = [item];

    it('surplus/new menambah item di depan', () => {
        const baru: FoodItem = { ...item, id: 'item-2' };
        const hasil = applyRealtimeEvent(awal, { type: 'surplus/new', item: baru });
        expect(hasil.map((i) => i.id)).toEqual(['item-2', 'item-1']);
    });

    it('surplus/new dengan id duplikat tidak menduplikasi', () => {
        const hasil = applyRealtimeEvent(awal, { type: 'surplus/new', item });
        expect(hasil).toHaveLength(1);
    });

    it('surplus/removed menghapus item yang cocok', () => {
        const hasil = applyRealtimeEvent(awal, { type: 'surplus/removed', itemId: 'item-1' });
        expect(hasil).toHaveLength(0);
    });

    it('tidak memutasi array input (immutable)', () => {
        const snapshot = [...awal];
        applyRealtimeEvent(awal, { type: 'surplus/removed', itemId: 'item-1' });
        expect(awal).toEqual(snapshot);
    });
});
