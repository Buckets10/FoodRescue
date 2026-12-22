# Laporan Audit Rekayasa & Etika AIK — FoodRescue
Nama / NIM: ……  Kelas: ……

## Architect's Audit Protocol
| Check | Bukti di kode | Status |
|---|---|---|
| 1. Error handling & izin | pesan izin di `useLocationTracking`, `VerifyModal`; `ErrorBoundary` | uji di perangkat: …… |
| 2. Fallback & skeleton | `Skeleton`, `OfflineBanner`, `offlineCache`, `MapScreen.web` | uji mode pesawat: …… |
| 3. Cleanup | `sub.remove()`, `unsubscribe()`, `cancelAnimation` | cek statis; profiling: …… |

## Profiling 16 ms (isi dari hasil ukur sendiri, React Native DevTools)
| Skenario | Commit terlama (ms) | Catatan |
|---|---|---|
| Mengetik di pencarian | | |
| Kurir bergerak di peta | | |
| Pindah tab / rotasi | | |

Optimasi: `React.memo`, `useMemo`, `useCallback`, selector Zustand; update kurir tidak lagi mengganti array `items`.

## Etika (AIK) — lengkapi dengan refleksi pribadi
- **Ikhlas:** tujuan aplikasi mengurangi makanan terbuang dan membantu panti. Refleksi: ……
- **Itqan:** tes otomatis, typecheck, penanganan error. Refleksi: ……
- **Amanah:** NIK di SecureStore dan hanya tampil tersamar; foto identitas di sandbox; tidak ada kunci di repo. Catatan jujur: foto belum dienkripsi tambahan dan belum ada fitur hapus data. Refleksi: ……

## Keterbatasan & penggunaan AI
Kurir dan feed real-time masih simulasi; belum ada OCR KTP. Alat AI yang dipakai: ……

## Skenario demo (±5 menit)
1. Peta: izin lokasi, marker, jarak Haversine, pencarian.
2. Donasi: tambah surplus. 3. Klaim, pantau kurir. 4. Verifikasi KTP (pakai data contoh, bukan KTP asli).
5. Dampak. 6. Mode pesawat. 7. `npm test`.

## Log refaktorisasi (dikerjakan dengan Claude, bukan Antigravity IDE)
| Perubahan | Alasan |
|---|---|
| `config/theme.ts`: token warna & lokasi default | menghapus nilai berulang |
| `utils/donation.ts` + tes | logika validasi terpisah dari UI; input seperti "2abc" kini ditolak |
| `renderItem` di `SurplusPanel` memakai `useCallback` | referensi stabil untuk FlatList |
| Hapus `NO_FEED` dan operator `map` kosong | kode mati |
