import { parseDonation } from '../src/utils/donation';

const form = { name: ' Nasi ', donor: 'Resto', qty: '10', hours: '2,5' };

it('menerima input valid dan koma desimal', () =>
    expect(parseDonation(form)).toEqual({ ok: true, name: 'Nasi', donorName: 'Resto', quantity: 10, hours: 2.5 }));
it.each([{ name: ' ' }, { qty: '2abc' }, { qty: '0' }, { hours: '' }, { hours: '9999' }])('menolak %o', (bad) =>
    expect(parseDonation({ ...form, ...bad }).ok).toBe(false));
