/** Breakpoint sederhana untuk layout responsif (rotasi layar & tablet). */
export const MAX_CONTENT_WIDTH = 640;

/** Jumlah kolom kartu statistik: 2 (HP portrait), 4 (landscape/tablet lebar). */
export function getColumns(width: number): 2 | 4 {
    return width >= 700 ? 4 : 2;
}

/** Lebar konten dibatasi agar form tidak melebar di tablet/landscape. */
export function contentWidth(width: number): number {
    return Math.min(width, MAX_CONTENT_WIDTH);
}
