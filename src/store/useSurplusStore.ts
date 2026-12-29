import { create } from 'zustand';
import {
    ConnectionStatus, CourierState, FoodItem, Verification,
} from '../types';

/* ------------------------------------------------------------------ *
 * Unidirectional Data Flow (UDF):
 *   UI/Hook --dispatch(action)--> reducer murni --> state baru --> UI
 * State TIDAK pernah dimutasi langsung; setiap perubahan lewat reducer.
 * ------------------------------------------------------------------ */

export interface SurplusState {
    items: FoodItem[];
    couriers: Record<string, CourierState>; // key = itemId
    verifications: Verification[];
    connection: ConnectionStatus;
    hydrated: boolean; // true setelah data awal (cache/dummy) siap -> kontrol skeleton
}

export type SurplusAction =
    | { type: 'items/loaded'; items: FoodItem[] }
    | { type: 'verifications/loaded'; verifications: Verification[] }
    | { type: 'item/added'; item: FoodItem }
    | { type: 'item/removed'; itemId: string }
    | { type: 'item/claimed'; itemId: string; recipientId: string }
    | { type: 'courier/updated'; courier: CourierState }
    | { type: 'delivery/verified'; verification: Verification }
    | { type: 'connection/changed'; status: ConnectionStatus };

export const initialSurplusState: SurplusState = {
    items: [],
    couriers: {},
    verifications: [],
    connection: 'connecting',
    hydrated: false,
};

export function surplusReducer(state: SurplusState, action: SurplusAction): SurplusState {
    switch (action.type) {
        case 'items/loaded':
            return { ...state, items: action.items, hydrated: true };

        case 'verifications/loaded': {
            // Digabung berdasarkan id agar verifikasi baru tidak tertimpa cache.
            const known = new Set(state.verifications.map((v) => v.id));
            const older = action.verifications.filter((v) => !known.has(v.id));
            return { ...state, verifications: [...state.verifications, ...older] };
        }

        case 'item/added':
            if (state.items.some((i) => i.id === action.item.id)) return state; // idempotent
            return { ...state, items: [action.item, ...state.items] };

        case 'item/removed': {
            const hasItem = state.items.some((i) => i.id === action.itemId);
            const hasCourier = action.itemId in state.couriers;
            if (!hasItem && !hasCourier) return state;
            const { [action.itemId]: _removed, ...restCouriers } = state.couriers;
            return {
                ...state,
                items: hasItem ? state.items.filter((i) => i.id !== action.itemId) : state.items,
                couriers: hasCourier ? restCouriers : state.couriers,
            };
        }

        case 'item/claimed': {
            if (!state.items.some((i) => i.id === action.itemId && i.status === 'available')) return state;
            return {
                ...state,
                items: state.items.map((i) =>
                    i.id === action.itemId && i.status === 'available'
                        ? { ...i, status: 'claimed', claimedBy: action.recipientId }
                        : i
                ),
            };
        }

        case 'courier/updated': {
            const { courier } = action;
            const items =
                courier.phase !== 'to_donor' && state.items.some((i) => i.id === courier.itemId && i.status === 'claimed')
                    ? state.items.map((i) =>
                          i.id === courier.itemId && i.status === 'claimed'
                              ? { ...i, status: 'picked_up' as const }
                              : i
                      )
                    : state.items;
            return { ...state, items, couriers: { ...state.couriers, [courier.itemId]: courier } };
        }

        case 'delivery/verified': {
            const { verification } = action;
            if (state.verifications.some((v) => v.id === verification.id)) return state; // idempotent
            const { [verification.itemId]: _removed, ...restCouriers } = state.couriers;
            return {
                ...state,
                items: state.items.map((i) =>
                    i.id === verification.itemId ? { ...i, status: 'delivered' as const } : i
                ),
                couriers: restCouriers,
                verifications: [verification, ...state.verifications],
            };
        }

        case 'connection/changed':
            return state.connection === action.status ? state : { ...state, connection: action.status };

        default:
            return state;
    }
}

interface SurplusStore extends SurplusState {
    dispatch: (action: SurplusAction) => void;
}

export const useSurplusStore = create<SurplusStore>((set) => ({
    ...initialSurplusState,
    dispatch: (action) => set((s) => surplusReducer(s, action)),
}));

/* Precision selectors: komponen hanya re-render untuk potongan state yang ia pakai. */
export const selectItems = (s: SurplusStore) => s.items;
export const selectHydrated = (s: SurplusStore) => s.hydrated;
export const selectConnection = (s: SurplusStore) => s.connection;
export const selectDispatch = (s: SurplusStore) => s.dispatch;
export const selectCouriers = (s: SurplusStore) => s.couriers;
export const selectVerifications = (s: SurplusStore) => s.verifications;
