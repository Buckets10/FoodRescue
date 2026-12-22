import { makeDummyFood } from '../src/data/dummyFood';
import { computeImpact } from '../src/utils/impact';

it('menghitung porsi, kg, dan emisi hanya untuk pengiriman selesai', () => {
    const items = makeDummyFood();
    const summary = computeImpact([
        { ...items[0], status: 'delivered' },
        { ...items[1], status: 'picked_up' },
        { ...items[2], status: 'available' },
    ]);
    expect(summary.deliveredCount).toBe(1);
    expect(summary.portionsRescued).toBe(20);
    expect(summary.kgRescued).toBe(8);
    expect(summary.co2eAvoidedKg).toBe(20);
    expect(summary.pendingPortions).toBe(15);
});
