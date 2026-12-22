/** Validasi format NIK (16 digit, tanggal lahir valid; perempuan = tanggal + 40). */
export function isValidNik(nik: string): boolean {
    if (!/^\d{16}$/.test(nik)) return false;
    const rawDay = parseInt(nik.slice(6, 8), 10);
    const day = rawDay > 40 ? rawDay - 40 : rawDay;
    const month = parseInt(nik.slice(8, 10), 10);
    if (day < 1 || month < 1 || month > 12) return false;
    const leapYear = 2000; // tahun dua digit tidak menentukan abad; 2000 memberi aturan kabisat terketat
    const daysInMonth = new Date(leapYear, month, 0).getDate();
    return day <= daysInMonth;
}

/** 3173************21 -> hanya 4 digit awal & 2 digit akhir yang tampil. */
export function maskNik(nik: string): string {
    if (nik.length < 8) return '*'.repeat(nik.length);
    return nik.slice(0, 4) + '*'.repeat(nik.length - 6) + nik.slice(-2);
}
