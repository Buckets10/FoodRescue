import { FoodItem, RealtimeEvent, Verification } from '../types';

const isNonEmptyString = (value: unknown): value is string =>
    typeof value === 'string' && value.trim().length > 0;

const isFiniteNumber = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value);

const isValidIsoDate = (value: unknown): value is string =>
    isNonEmptyString(value) && Number.isFinite(Date.parse(value));

export function isFoodItem(value: unknown): value is FoodItem {
    if (!value || typeof value !== 'object') return false;
    const item = value as Partial<FoodItem>;
    return (
        isNonEmptyString(item.id)
        && isNonEmptyString(item.name)
        && isNonEmptyString(item.donorName)
        && isFiniteNumber(item.quantity)
        && item.quantity > 0
        && isValidIsoDate(item.expiresAt)
        && (item.status === 'available' || item.status === 'claimed' || item.status === 'picked_up' || item.status === 'delivered')
        && !!item.location
        && isFiniteNumber(item.location.latitude)
        && item.location.latitude >= -90
        && item.location.latitude <= 90
        && isFiniteNumber(item.location.longitude)
        && item.location.longitude >= -180
        && item.location.longitude <= 180
    );
}

export function isVerification(value: unknown): value is Verification {
    if (!value || typeof value !== 'object') return false;
    const v = value as Partial<Verification>;
    return (
        isNonEmptyString(v.id)
        && isNonEmptyString(v.itemId)
        && isNonEmptyString(v.maskedNik)
        && isNonEmptyString(v.photoUri)
        && isValidIsoDate(v.verifiedAt)
    );
}

export function parseRealtimeEvent(value: unknown): RealtimeEvent | null {
    if (!value || typeof value !== 'object') return null;
    const event = value as Partial<RealtimeEvent>;
    if (event.type === 'surplus/new' && isFoodItem(event.item)) return event as RealtimeEvent;
    if (event.type === 'surplus/removed' && isNonEmptyString(event.itemId)) return event as RealtimeEvent;
    return null;
}

export function applyRealtimeEvent(items: readonly FoodItem[], event: RealtimeEvent): FoodItem[] {
    if (event.type === 'surplus/removed') {
        return items.filter((item) => item.id !== event.itemId);
    }
    if (items.some((item) => item.id === event.item.id)) return [...items];
    return [event.item, ...items];
}
