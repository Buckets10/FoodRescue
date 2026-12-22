export interface DonationForm { name: string; donor: string; qty: string; hours: string }

export type DonationResult =
    | { ok: true; name: string; donorName: string; quantity: number; hours: number }
    | { ok: false; error: string };

/** Validasi murni formulir donasi (dipisah dari UI agar bisa diuji). */
export function parseDonation(f: DonationForm): DonationResult {
    const name = f.name.trim();
    const donorName = f.donor.trim();
    const quantity = Number(f.qty.trim());
    const hours = Number(f.hours.trim().replace(',', '.'));
    if (!name || !donorName) return { ok: false, error: 'Nama makanan dan donatur wajib diisi.' };
    if (!Number.isInteger(quantity) || quantity <= 0) return { ok: false, error: 'Jumlah porsi harus bilangan bulat > 0.' };
    if (!Number.isFinite(hours) || hours <= 0 || hours > 720) return { ok: false, error: 'Batas layak konsumsi harus 0–720 jam.' };
    return { ok: true, name, donorName, quantity, hours };
}
