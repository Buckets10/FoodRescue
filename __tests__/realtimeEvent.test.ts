import { makeDummyFood } from '../src/data/dummyFood';
import { applyRealtimeEvent, parseRealtimeEvent } from '../src/utils/realtimeEvent';

it('memvalidasi event realtime dan menolak payload yang tidak lengkap', () => {
    const item = makeDummyFood()[0];
    expect(parseRealtimeEvent({ type: 'surplus/new', item })).toEqual({ type: 'surplus/new', item });
    expect(parseRealtimeEvent({ type: 'surplus/new', item: { id: 'x' } })).toBeNull();
});

it('menerapkan event new/remove secara immutable', () => {
    const items = makeDummyFood();
    const newItem = { ...items[0], id: 'new' };
    const added = applyRealtimeEvent(items, { type: 'surplus/new', item: newItem });
    expect(added[0]).toBe(newItem);
    expect(items).toHaveLength(3);
    expect(applyRealtimeEvent(added, { type: 'surplus/removed', itemId: 'new' })).toEqual(items);
});
