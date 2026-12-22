import { Directory, File, Paths } from 'expo-file-system';
import { FoodItem, Verification } from '../types';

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

/** null jika cache belum ada / rusak (caller harus punya fallback). */
async function loadList<T>(name: string): Promise<T[] | null> {
    try {
        const file = cacheFile(name);
        if (!file.exists) return null;
        const parsed: unknown = JSON.parse(await file.text());
        return Array.isArray(parsed) ? (parsed as T[]) : null;
    } catch {
        return null;
    }
}

export const saveItemsCache = (items: readonly FoodItem[]) => saveList('items.json', items);
export const loadItemsCache = () => loadList<FoodItem>('items.json');
/** Hanya berisi NIK tersamar; NIK asli tetap di SecureStore. */
export const saveVerificationsCache = (list: readonly Verification[]) => saveList('verifications.json', list);
export const loadVerificationsCache = () => loadList<Verification>('verifications.json');
