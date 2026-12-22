# Master Prompting & Vibe Coding Log

Lingkungan AI yang digunakan untuk penyempurnaan ini: **Copilot SDK in VS Code**.
Antigravity IDE tidak tersedia di lingkungan kerja saat ini, sehingga dokumen ini mencatat
prompt terstruktur yang dijalankan secara jujur tanpa mengklaim penggunaan Antigravity.

## Prompt utama
1. **Audit milestone**
   - Tugas: bandingkan proyek terhadap spesifikasi week 9–15.
   - Batasan: jangan mengubah perilaku tanpa bukti, pertahankan separation of concerns.
   - Keluaran: daftar gap, risiko, dan perbaikan berprioritas.
2. **Hardening implementasi**
   - Tugas: perbaiki lifecycle lokasi, error handling verifikasi, rollback SecureStore,
     validasi NIK, dan konfigurasi kamera.
   - Batasan: gunakan API Expo SDK 58 yang sesuai, jangan hardcode kredensial.
   - Keluaran: patch kecil, type-safe, dan dapat diuji.
3. **Testing & dokumentasi**
   - Tugas: tambah tes utilitas kurir, dampak, pencarian, dan tanggal NIK.
   - Batasan: tes harus gagal jika behavior inti berubah.
   - Keluaran: test suite + README + laporan audit AIK yang jujur.

## Bukti perubahan
| Area | Bukti |
|---|---|
| Arsitektur UDF | `src/store/useSurplusStore.ts` |
| LBS & Haversine | `src/hooks/useLocationTracking.ts`, `src/utils/haversine.ts` |
| RxJS/offline | `src/hooks/useFoodSearch.ts`, `src/hooks/useRealtimeSync.ts` |
| Security/storage | `src/services/secureStorage.ts`, `src/services/documentVault.ts` |
| Performance/cleanup | `src/hooks/useCourierDispatcher.ts`, `src/components/Skeleton.tsx` |
| Testing | `__tests__/` |

## Checklist penggunaan AI
- [x] Batasan tugas dijelaskan sebelum perubahan.
- [x] API Expo dicek terhadap dokumentasi SDK 58.
- [x] Perubahan dihubungkan ke kebutuhan spesifikasi.
- [x] Tidak ada kredensial/secret ditulis ke repository.
- [x] Tes, typecheck, dan lint dijalankan setelah perubahan.
- [ ] Profiling 16 ms pada perangkat fisik (wajib dilengkapi saat demo).
