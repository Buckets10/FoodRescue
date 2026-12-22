import { Directory, File, Paths } from 'expo-file-system';

/**
 * Document vault di sandbox aplikasi (Paths.document == documentDirectory).
 * Tidak memakai storage publik -> mematuhi Scoped Storage; berkas hanya bisa
 * dibaca aplikasi ini dan ikut terhapus saat aplikasi di-uninstall.
 */
function vaultDir(): Directory {
    const dir = new Directory(Paths.document, 'vault');
    dir.create({ idempotent: true, intermediates: true });
    return dir;
}

/** Menyalin foto kartu identitas dari cache kamera ke vault; mengembalikan URI baru. */
export async function saveIdPhoto(sourceUri: string, verificationId: string): Promise<string> {
    const src = new File(sourceUri);
    const dest = new File(vaultDir(), `id_${verificationId}.jpg`);
    await src.copy(dest, { overwrite: true });
    try { src.delete(); } catch { /* cache dibersihkan OS */ }
    return dest.uri;
}
