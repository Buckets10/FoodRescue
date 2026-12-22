import { courierStateAt, trackCourier$ } from '../src/services/courierSimulator';
import { firstValueFrom, toArray } from 'rxjs';

const START = { latitude: -6.25, longitude: 106.80 };
const DONOR = { latitude: -6.20, longitude: 106.816 };
const RECIPIENT = { latitude: -6.15, longitude: 106.83 };

describe('courierStateAt (fungsi murni)', () => {
    it('p < 0.4 -> fase to_donor, posisi di antara start & donor', () => {
        const s = courierStateAt('x', 0.2, START, DONOR, RECIPIENT);
        expect(s.phase).toBe('to_donor');
        expect(s.position.latitude).toBeGreaterThan(START.latitude); // bergerak ke donor
        expect(s.position.latitude).toBeLessThan(DONOR.latitude);
    });

    it('p = 0.5 -> fase to_recipient, posisi di antara donor & penerima', () => {
        const s = courierStateAt('x', 0.5, START, DONOR, RECIPIENT);
        expect(s.phase).toBe('to_recipient');
        expect(s.position.latitude).toBeGreaterThan(DONOR.latitude);
        expect(s.position.latitude).toBeLessThan(RECIPIENT.latitude);
    });

    it('p >= 1 -> fase arrived tepat di posisi penerima', () => {
        const s = courierStateAt('x', 1, START, DONOR, RECIPIENT);
        expect(s.phase).toBe('arrived');
        expect(s.position).toEqual(RECIPIENT);
    });

    it('progress di luar [0,1] dijepit (clamp)', () => {
        expect(courierStateAt('x', -0.5, START, DONOR, RECIPIENT).progress).toBe(0);
        expect(courierStateAt('x', 5, START, DONOR, RECIPIENT).phase).toBe('arrived');
    });
});

describe('trackCourier$ (stream RxJS)', () => {
    it('menghasilkan `steps` posisi lalu selesai otomatis', async () => {
        const events = await firstValueFrom(
            trackCourier$('x', START, DONOR, RECIPIENT, { steps: 5, tickMs: 5 }).pipe(toArray())
        );
        expect(events).toHaveLength(5);
        expect(events[4].phase).toBe('arrived');
    });

    it('progress naik monoton dari >0 ke 1', async () => {
        const events = await firstValueFrom(
            trackCourier$('x', START, DONOR, RECIPIENT, { steps: 4, tickMs: 5 }).pipe(toArray())
        );
        const progress = events.map((e) => e.progress);
        for (let i = 1; i < progress.length; i++) {
            expect(progress[i]).toBeGreaterThan(progress[i - 1]);
        }
        expect(progress[progress.length - 1]).toBe(1);
    });
});
