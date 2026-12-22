import { Observable, interval } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { CourierState, Coordinate } from '../types';
import { lerpCoord } from '../utils/matching';

const DONOR_LEG = 0.4; // 40% pertama rute = kurir -> donor

/** Fungsi murni: posisi kurir pada progres p (0..1) di rute start -> donor -> penerima. */
export function courierStateAt(
    itemId: string, p: number, start: Coordinate, donor: Coordinate, recipient: Coordinate
): CourierState {
    const progress = Math.min(1, Math.max(0, p));
    if (progress >= 1) return { itemId, progress, position: recipient, phase: 'arrived' };
    if (progress < DONOR_LEG) {
        return { itemId, progress, position: lerpCoord(start, donor, progress / DONOR_LEG), phase: 'to_donor' };
    }
    return {
        itemId, progress,
        position: lerpCoord(donor, recipient, (progress - DONOR_LEG) / (1 - DONOR_LEG)),
        phase: 'to_recipient',
    };
}

/**
 * Stream posisi kurir (simulasi pengganti GPS kurir dari server).
 * Selesai otomatis setelah `steps` tick; unsubscribe menghentikan timer.
 */
export function trackCourier$(
    itemId: string, start: Coordinate, donor: Coordinate, recipient: Coordinate,
    opts: { steps?: number; tickMs?: number } = {}
): Observable<CourierState> {
    const { steps = 40, tickMs = 1_000 } = opts;
    return interval(tickMs).pipe(
        take(steps),
        map((i) => courierStateAt(itemId, (i + 1) / steps, start, donor, recipient))
    );
}
