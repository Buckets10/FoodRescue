import { FoodItem, RealtimeEvent } from '../types';

function isFoodItem(value: unknown): value is FoodItem {
    if (!value || typeof value !== 'object') return false;
    const item = value as Partial<FoodItem>;
    return (
        typeof item.id === 'string'
        && typeof item.name === 'string'
        && typeof item.donorName === 'string'
        && typeof item.quantity === 'number'
        && typeof item.expiresAt === 'string'
        && (item.status === 'available' || item.status === 'claimed' || item.status === 'picked_up' || item.status === 'delivered')
        && !!item.location
        && typeof item.location.latitude === 'number'
        && typeof item.location.longitude === 'number'
    );
}

export function parseRealtimeEvent(value: unknown): RealtimeEvent | null {
    if (!value || typeof value !== 'object') return null;
    const event = value as Partial<RealtimeEvent>;
    if (event.type === 'surplus/new' && isFoodItem(event.item)) return event as RealtimeEvent;
    if (event.type === 'surplus/removed' && typeof event.itemId === 'string') return event as RealtimeEvent;
    return null;
}

export function applyRealtimeEvent(items: readonly FoodItem[], event: RealtimeEvent): FoodItem[] {
    if (event.type === 'surplus/removed') {
        return items.filter((item) => item.id !== event.itemId);
    }
    if (items.some((item) => item.id === event.item.id)) return [...items];
    return [event.item, ...items];
}
