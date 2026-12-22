import { isValidNik, maskNik } from '../src/utils/nik';

// Struktur NIK 16 digit: [kode wilayah 6][tanggal 2][bulan 2][tahun 2][serial 4]
// Contoh: 317301 (Kec. ke-1 DKI) 25-01-90 (lahir) 0001
const NIK_LAKI = '3173012501900001';       // lahir 25-01-1990, laki-laki
const NIK_PEREMPUAN = '3173016501900002';  // 65 -> 65-40 = 25 (perempuan)

describe('isValidNik', () => {
    it('menerima NIK laki-laki & perempuan yang formatnya valid', () => {
        expect(isValidNik(NIK_LAKI)).toBe(true);
        expect(isValidNik(NIK_PEREMPUAN)).toBe(true);
    });

    it('tanggal 65 diinterpretasi perempuan (65-40=25) sehingga valid', () => {
        expect(isValidNik(NIK_PEREMPUAN)).toBe(true);
    });

    it('menerima 29 Februari (tahun 00 = 2000, kabisat)', () => {
        expect(isValidNik('3173012902000001')).toBe(true);
    });

    it.each([
        ['bukan angka', '317301250190000a'],
        ['kurang dari 16 digit', '31730125019000'],
        ['lebih dari 16 digit', '31730125019000012'],
        ['tanggal 00', '3173010005900001'],
        ['tanggal 32 (laki-laki)', '3173013205900001'],
        ['tanggal 71 -> 71-40=31 > 30 hari', '3173017104900001'],
        ['bulan 00', '3173012500900001'],
        ['bulan 13', '3173012513900001'],
        ['31 Februari 1901 (bukan kabisat)', '3173013102010001'],
    ])('menolak NIK %s', (_desc, nik) => {
        expect(isValidNik(nik)).toBe(false);
    });
});

describe('maskNik', () => {
    it('hanya menampilkan 4 digit awal & 2 digit akhir', () => {
        expect(maskNik(NIK_LAKI)).toBe('3173**********01');
    });

    it('input pendek -> semua karakter ditutupi', () => {
        expect(maskNik('3173')).toBe('****');
        expect(maskNik('')).toBe('');
    });
});
