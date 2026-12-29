import { Directory, File, Paths } from 'expo-file-system';
import { FoodItem, Verification } from '../types';
import { isFoodItem, isVerification } from '../utils/realtimeEvent';

/** Cache JSON di documentDirectory agar data bertahan saat offline / aplikasi ditutup. */
function cacheFile(name: string): File {
    const dir = new Directory(Paths.document, 'cache');
    dir.create({ idempotent: true, intermediates: true });
    return new File(dir, name);
}

async function saveList(name: string, list: readonly unknown[]): Promise<void> {
    const file = cacheFile(name);
    if (!file.exists) file.create();
    await file.write(JSON.stringify(list));
}

export type CacheLoadResult<T> =
    | { ok: true; data: T[] | null }
    | { ok: false; reason: 'corrupt' | 'io_error'; message: string };

/**
 * Memuat daftar dari cache JSON dengan pelaporan error eksplisit:
 * membedakan cache belum ada, JSON rusak/format tidak valid, dan error I/O.
 */
async function loadListResult<T>(
    name: string,
    guard?: (value: unknown) => value is T
): Promise<CacheLoadResult<T>> {
    try {
        const file = cacheFile(name);
        if (!file.exists) return { ok: true, data: null };
        const raw = await file.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(raw);
        } catch (parseError) {
            const message = `Cache ${name} rusak (JSON tidak valid): ${(parseError as Error).message}`;
            console.warn(message);
            return { ok: false, reason: 'corrupt', message };
        }
        if (!Array.isArray(parsed)) {
            const message = `Cache ${name} tidak valid (bukan array).`;
            console.warn(message);
            return { ok: false, reason: 'corrupt', message };
        }
        if (guard) {
            const valid = parsed.filter(guard);
            if (valid.length !== parsed.length) {
                console.warn(`Cache ${name}: ${parsed.length - valid.length} entri tidak valid dilewati.`);
            }
            return { ok: true, data: valid };
        }
        return { ok: true, data: parsed as T[] };
    } catch (error) {
        const message = `Gagal membaca cache ${name}: ${(error as Error).message}`;
        console.error(message);
        return { ok: false, reason: 'io_error', message };
    }
}

/** null jika cache belum ada / rusak (caller harus punya fallback). */
async function loadList<T>(name: string, guard?: (value: unknown) => value is T): Promise<T[] | null> {
    const result = await loadListResult<T>(name, guard);
    return result.ok ? result.data : null;
}

export const saveItemsCache = (items: readonly FoodItem[]) => saveList('items.json', items);
export const loadItemsCache = () => loadList<FoodItem>('items.json', isFoodItem);
export const loadItemsCacheResult = () => loadListResult<FoodItem>('items.json', isFoodItem);
/** Hanya berisi NIK tersamar; NIK asli tetap di SecureStore. */
export const saveVerificationsCache = (list: readonly Verification[]) => saveList('verifications.json', list);
export const loadVerificationsCache = () => loadList<Verification>('verifications.json', isVerification);
export const loadVerificationsCacheResult = () => loadListResult<Verification>('verifications.json', isVerification);
