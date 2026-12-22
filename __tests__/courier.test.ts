import { courierStateAt } from '../src/services/courierSimulator';

const start = { latitude: -7.972, longitude: 112.625 };
const donor = { latitude: -7.978, longitude: 112.634 };
const recipient = { latitude: -7.9666, longitude: 112.6326 };

it('menentukan fase kurir pada tiga tahap rute', () => {
    expect(courierStateAt('1', 0.2, start, donor, recipient).phase).toBe('to_donor');
    expect(courierStateAt('1', 0.6, start, donor, recipient).phase).toBe('to_recipient');
    expect(courierStateAt('1', 1, start, donor, recipient).phase).toBe('arrived');
});

it('menahan progres pada rentang 0 sampai 1', () => {
    expect(courierStateAt('1', -1, start, donor, recipient).progress).toBe(0);
    expect(courierStateAt('1', 2, start, donor, recipient).progress).toBe(1);
});
