import { initialSurplusState as init, surplusReducer as r } from '../src/store/useSurplusStore';
import { matchNearest } from '../src/utils/matching';
import { makeDummyFood } from '../src/data/dummyFood';
import { isValidNik, maskNik } from '../src/utils/nik';

const items = makeDummyFood();
const state = r(init, { type: 'items/loaded', items });

it('klaim mengubah status tanpa mutasi', () => {
    const next = r(state, { type: 'item/claimed', itemId: '1', recipientId: 'r1' });
    expect(next.items[0].status).toBe('claimed');
    expect(state.items[0].status).toBe('available');
});
it('item/added idempoten', () => expect(r(state, { type: 'item/added', item: items[0] })).toBe(state));
it('update kurir berulang tidak mengganti array items', () => {
    const courier = { itemId: '1', position: items[0].location, progress: 0.5, phase: 'to_recipient' as const };
    expect(r(state, { type: 'courier/updated', courier }).items).toBe(state.items);
});
it('matchNearest mengurutkan dan membuang yang kedaluwarsa', () => {
    const m = matchNearest(items[1].location, items);
    expect(m[0].item.id).toBe('2');
    expect(matchNearest(items[1].location, items, { now: Date.now() + 48 * 3600_000 })).toHaveLength(0);
});
it('NIK divalidasi dan disamarkan', () => {
    expect(isValidNik('3573014101000001')).toBe(true);
    expect(isValidNik('123')).toBe(false);
    expect(isValidNik('3573013102000001')).toBe(false);
    expect(isValidNik('3573012902000001')).toBe(true);
    expect(maskNik('3573014101000001')).toBe('3573**********01');
});
it('memuat verifikasi dari cache tanpa duplikat', () => {
    const v = { id: 'v1', itemId: '1', maskedNik: '3573**********01', photoUri: 'file://x', verifiedAt: '2026-12-22T00:00:00Z' };
    const once = r(state, { type: 'verifications/loaded', verifications: [v] });
    expect(r(once, { type: 'verifications/loaded', verifications: [v] }).verifications).toEqual([v]);
});
