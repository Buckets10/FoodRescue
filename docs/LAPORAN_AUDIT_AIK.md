# Laporan Audit Rekayasa & Etika AIK — FoodRescue
Nama / NIM: ……  Kelas: ……

Dokumen ini merupakan audit kode yang dapat diverifikasi. Nilai profil perangkat fisik
tetap harus diisi mahasiswa karena emulator tidak dapat membuktikan 16 ms/60 FPS.

## Architect's Audit Protocol
| Check | Bukti di kode | Status |
|---|---|---|
| 1. Error handling & izin | pesan izin di `useLocationTracking`, `VerifyModal`; `ErrorBoundary`; rollback NIK | implementasi selesai; uji perangkat: …… |
| 2. Fallback & skeleton | `Skeleton`, `OfflineBanner`, `offlineCache`, `MapScreen.web` | implementasi selesai; uji mode pesawat: …… |
| 3. Cleanup | `sub.remove()`, `unsubscribe()`, `cancelAnimation`, `cancelled` guard; rAF cancel + `PerformanceObserver.disconnect` | cek statis selesai; profiling: …… |

## Profiling 16 ms (isi dari hasil ukur sendiri, React Native DevTools)
| Skenario | Commit terlama (ms) | Catatan |
|---|---|---|
| Mengetik di pencarian | Belum diukur | Isi dari React Native DevTools pada perangkat |
| Kurir bergerak di peta | Belum diukur | Isi dari React Native DevTools pada perangkat |
| Pindah tab / rotasi | Belum diukur | Isi dari React Native DevTools pada perangkat |

Optimasi: `React.memo`, `useMemo`, `useCallback`, selector Zustand; update kurir tidak lagi
mengganti array `items`. Profiling manual wajib dilakukan untuk membuktikan 16 ms.

## Etika (AIK) — lengkapi dengan refleksi pribadi
- **Ikhlas:** tujuan aplikasi mengurangi makanan terbuang dan membantu panti. Implementasi
  diarahkan pada manfaat sosial, bukan sekadar memenuhi tugas.
- **Itqan:** tes otomatis, typecheck, lint, penanganan error, dan cleanup ditulis sebagai
  bukti ketelitian. Profiling perangkat fisik tetap menjadi pekerjaan akhir mahasiswa.
- **Amanah:** NIK disimpan di SecureStore, hanya mask disimpan di state/cache, foto berada
  di sandbox aplikasi, dan kredensial tidak ditulis ke repository. Foto belum dienkripsi
  tambahan; fitur penghapusan data pribadi belum disediakan.

## Keterbatasan & penggunaan AI
Kurir masih simulasi. Feed real-time memiliki server WebSocket demo dan klien WS nyata,
tetapi deployment produksi/TLS belum disediakan. Belum ada OCR KTP. Alat AI yang dipakai:
Copilot SDK in VS Code. Antigravity tidak tersedia di lingkungan ini.
Master prompting: `docs/MASTER_PROMPTING.md`.

## Skenario demo (±5 menit)
1. Peta: izin lokasi, marker, jarak Haversine, pencarian.
2. Donasi: tambah surplus. 3. Klaim, pantau kurir. 4. Verifikasi KTP (pakai data contoh, bukan KTP asli).
5. Dampak. 6. Mode pesawat. 7. `npm test`.

## Log refaktorisasi
| Perubahan | Alasan |
|---|---|
| `config/theme.ts`: token warna & lokasi default | menghapus nilai berulang |
| `utils/donation.ts` + tes | logika validasi terpisah dari UI; input seperti "2abc" kini ditolak |
| `renderItem` di `SurplusPanel` memakai `useCallback` | referensi stabil untuk FlatList |
| Hapus `NO_FEED` dan operator `map` kosong | kode mati |
| `useLocationTracking`: guard `cancelled` pada callback | mencegah setState setelah unmount |
| `VerifyModal`: rollback NIK saat penyimpanan foto gagal | menghindari NIK orphan |
| `utils/nik.ts`: validasi hari/bulan kalender | menolak tanggal lahir tidak valid |
| `backgroundSync.ts`: background task + WS/cache | menutup gap penanganan event background |
| `usePerformanceAudit.ts`: rAF frame gap + long-task observer | mendeteksi gap frame/long task dan cleanup |
| `server/realtimeServer.js`: server WS demo | menyediakan event real-time nyata untuk pengujian lokal |

## Bukti otomatis
Hasil validasi pada 22 Desember 2026:

```bash
npm test                  # 9 suite, 24 tes lulus
npm run typecheck         # lulus
npm run lint              # lulus
npx expo-doctor           # 20/20 checks lulus
npx expo install --check  # dependencies up to date
npx expo export --platform android --output-dir dist # Android bundle lulus
```

## Bukti build APK
- Build EAS: `c7c52f51-d453-4d78-af88-2ed10df65966`
- Status: `FINISHED`
- [Unduh APK](https://expo.dev/artifacts/eas/QraiHI_5OrKklPrItAztMOhSLa-s6PyccEBXiIJCdDE.apk)
- [Halaman build](https://expo.dev/accounts/chestaraf/projects/foodrescue/builds/c7c52f51-d453-4d78-af88-2ed10df65966)

Build belum memuat `GOOGLE_MAPS_API_KEY`; kunci ini wajib disediakan melalui EAS environment
sebelum demo peta Android. User membatalkan pengiriman kunci API, sehingga build peta
belum dapat disempurnakan. Profiling perangkat fisik tetap harus dilengkapi menggunakan
[`docs/PROFILING_16MS.md`](PROFILING_16MS.md).
