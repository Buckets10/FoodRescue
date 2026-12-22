import { FoodItem, Recipient } from '../types';

const inHours = (h: number) => new Date(Date.now() + h * 3600_000).toISOString();

/** Data contoh (Kota Malang). expiresAt relatif terhadap waktu aplikasi dijalankan. */
export const makeDummyFood = (): FoodItem[] => [
    { id: '1', name: 'Nasi Box 20 porsi', quantity: 20, donorName: 'Resto Sederhana',
      location: { latitude: -7.9780, longitude: 112.6340 }, expiresAt: inHours(5), status: 'available' },
    { id: '2', name: 'Roti Tawar 15 pak', quantity: 15, donorName: 'Toko Roti Kita',
      location: { latitude: -7.9560, longitude: 112.6200 }, expiresAt: inHours(12), status: 'available' },
    { id: '3', name: 'Buah Potong 10 cup', quantity: 10, donorName: 'Hotel Santika',
      location: { latitude: -7.9830, longitude: 112.6310 }, expiresAt: inHours(3), status: 'available' },
];

/** Pool surplus baru untuk simulasi feed real-time. */
export const makeIncomingFood = (seq: number): FoodItem => {
    const pool = [
        { name: 'Soto Ayam 12 porsi', donorName: 'Warung Soto Pak Min', latitude: -7.9700, longitude: 112.6400 },
        { name: 'Kue Basah 30 pcs', donorName: 'Toko Kue Lestari', latitude: -7.9610, longitude: 112.6280 },
        { name: 'Sayur Segar 8 kg', donorName: 'Pasar Besar Malang', latitude: -7.9810, longitude: 112.6280 },
    ];
    const p = pool[seq % pool.length];
    return {
        id: `rt-${Date.now()}-${seq}`, name: p.name, quantity: 8 + (seq % 5) * 4, donorName: p.donorName,
        location: { latitude: p.latitude, longitude: p.longitude },
        expiresAt: inHours(6), status: 'available',
    };
};

/** Penerima (pengguna aplikasi pada demo ini). */
export const CURRENT_RECIPIENT: Recipient = {
    id: 'r1',
    name: 'Panti Asuhan Al-Hikmah',
    location: { latitude: -7.9666, longitude: 112.6326 },
};

/** Titik awal kurir. */
export const COURIER_START = { latitude: -7.9720, longitude: 112.6250 };
