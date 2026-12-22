export interface Coordinate {
    latitude: number;
    longitude: number;
}

/** available -> claimed (panti klaim) -> picked_up (kurir ambil) -> delivered (diverifikasi KTP) */
export type FoodStatus = 'available' | 'claimed' | 'picked_up' | 'delivered';

export interface FoodItem {
    id: string;
    name: string;
    quantity: number; // jumlah porsi
    donorName: string;
    location: Coordinate;
    expiresAt: string; // ISO 8601
    status: FoodStatus;
    claimedBy?: string; // id recipient
}

export interface Recipient {
    id: string;
    name: string;
    location: Coordinate;
}

export interface CourierState {
    itemId: string;
    position: Coordinate;
    progress: number; // 0..1 sepanjang rute kurir -> donor -> penerima
    phase: 'to_donor' | 'to_recipient' | 'arrived';
}

export interface Verification {
    id: string;
    itemId: string;
    maskedNik: string; // NIK asli hanya ada di SecureStore
    photoUri: string; // berkas di documentDirectory (sandbox)
    verifiedAt: string;
}

export type ConnectionStatus = 'connecting' | 'online' | 'offline';

export type RealtimeEvent =
    | { type: 'surplus/new'; item: FoodItem }
    | { type: 'surplus/removed'; itemId: string };
