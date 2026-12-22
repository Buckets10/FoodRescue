import { initialSurplusState as init, surplusReducer as r } from '../src/store/useSurplusStore';
import { CourierState, FoodItem } from '../src/types';

const ITEM: FoodItem = {
    id: 'item-1',
    name: 'Nasi',
    quantity: 4,
    donorName: 'Resto',
    location: { latitude: -6.2, longitude: 106.8 },
    expiresAt: '2099-01-01T00:00:00.000Z',
    status: 'available',
};

const state = r(init, { type: 'items/loaded', items: [ITEM] });

const courier = (phase: CourierState['phase'], progress: number): CourierState => ({
    itemId: 'item-1',
    position: ITEM.location,
    progress,
    phase,
});

describe('alur siklus donasi di reducer', () => {
    it('items/loaded mengisi items dan menandai hydrated', () => {
        expect(state.hydrated).toBe(true);
        expect(state.items).toEqual([ITEM]);
    });

    it('courier/updated fase to_donor TIDAK mengubah status item (masih claimed)', () => {
        const claimed = r(state, { type: 'item/claimed', itemId: 'item-1', recipientId: 'r1' });
        const next = r(claimed, { type: 'courier/updated', courier: courier('to_donor', 0.2) });
        expect(next.items[0].status).toBe('claimed');
        expect(next.couriers['item-1'].progress).toBe(0.2);
    });

    it('courier/updated fase to_recipient otomatis claimed -> picked_up', () => {
        const claimed = r(state, { type: 'item/claimed', itemId: 'item-1', recipientId: 'r1' });
        const next = r(claimed, { type: 'courier/updated', courier: courier('to_recipient', 0.6) });
        expect(next.items[0].status).toBe('picked_up');
    });

    it('courier/updated untuk item yang belum diklaim tidak mengubah statusnya', () => {
        const next = r(state, { type: 'courier/updated', courier: courier('to_recipient', 0.6) });
        expect(next.items[0].status).toBe('available');
    });

    it('delivery/verified -> status delivered, kurir dihapus, verifikasi dicatat di depan', () => {
        const claimed = r(state, { type: 'item/claimed', itemId: 'item-1', recipientId: 'r1' });
        const withCourier = r(claimed, { type: 'courier/updated', courier: courier('to_recipient', 0.9) });
        const verification = {
            id: 'v1', itemId: 'item-1', maskedNik: '3173**********01',
            photoUri: 'file://vault/ktp.jpg', verifiedAt: '2026-12-22T00:00:00.000Z',
        };
        const next = r(withCourier, { type: 'delivery/verified', verification });
        expect(next.items[0].status).toBe('delivered');
        expect(next.couriers).toEqual({}); // entri kurir untuk item ini hilang
        expect(next.verifications).toEqual([verification]);
    });

    it('item/removed menghapus item dan tidak memutasi state lama', () => {
        const next = r(state, { type: 'item/removed', itemId: 'item-1' });
        expect(next.items).toHaveLength(0);
        expect(state.items).toHaveLength(1);
    });
});

describe('connection/changed', () => {
    it('status sama -> referensi state dikembalikan apa adanya (tanpa render ulang)', () => {
        expect(r(init, { type: 'connection/changed', status: 'connecting' })).toBe(init);
    });

    it('status berubah -> state baru', () => {
        const next = r(init, { type: 'connection/changed', status: 'offline' });
        expect(next).not.toBe(init);
        expect(next.connection).toBe('offline');
    });
});
