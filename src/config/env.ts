/**
 * Konfigurasi dari environment (EXPO_PUBLIC_*). TIDAK ada kredensial yang di-hardcode.
 * Jika EXPO_PUBLIC_WS_URL kosong, aplikasi memakai feed real-time simulasi.
 */
export const WS_URL: string | undefined = process.env.EXPO_PUBLIC_WS_URL || undefined;
