# Master Prompting & Vibe Coding Log

Dokumen ini mencatat prompt terstruktur yang dijalankan secara jujur selama
pengembangan dan audit FoodRescue:
- Tahap sebelumnya: **Copilot SDK in VS Code**.
- Sesi audit P9–P12 & refaktorisasi P13 (29 Des 2026): **Antigravity IDE**.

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
4. **Penyempurnaan P9–P12 (Antigravity IDE)**
   - Tugas: tambahkan geofencing Haversine, rapikan error handling cache/WS, perketat
     validasi event realtime, perbaiki `KeyboardAvoidingView`, `ScrollView`, animasi GPU,
     dan preservasi state tab.
   - Batasan: jangan sentuh file P13, P14, dan P15.
   - Keluaran: implementasi bersih yang lolos Jest, typecheck, dan ESLint.
5. **Refaktorisasi & Audit P13 (Antigravity IDE)**
   - Tugas: laksanakan Architect's Audit Protocol, batasi `usePerformanceAudit` pada
     `__DEV__` + `AppState === 'active'`, stabilkan callback/memo/keyExtractor, dan
     tutup celah rejection `Linking.openSettings()`.
   - Batasan: tidak memalsukan angka profiling perangkat fisik; jangan sentuh P14/P15.
   - Keluaran: patch performa minimal + pembaruan dokumentasi P13.

## Bukti perubahan
| Area | Bukti |
|---|---|
| Arsitektur UDF | `src/store/useSurplusStore.ts` |
| LBS, Haversine & Geofencing | `src/hooks/useLocationTracking.ts`, `src/utils/haversine.ts`, `src/utils/geofence.ts` |
| RxJS/offline | `src/hooks/useFoodSearch.ts`, `src/hooks/useRealtimeSync.ts`, `src/services/offlineCache.ts` |
| Security/storage | `src/services/secureStorage.ts`, `src/services/documentVault.ts`, `src/components/VerifyModal.tsx` |
| Performance/cleanup (P13) | `src/hooks/usePerformanceAudit.ts`, `src/hooks/useCourierDispatcher.ts`, `src/screens/CourierScreen.tsx`, `src/screens/ImpactScreen.tsx`, `src/screens/MapScreen.tsx`, `src/components/FoodCard.tsx`, `src/components/SurplusPanel.tsx` |
| Testing | `__tests__/` |

## Checklist penggunaan AI
- [x] Batasan tugas dijelaskan sebelum perubahan.
- [x] API Expo dicek terhadap dokumentasi SDK 58.
- [x] Perubahan dihubungkan ke kebutuhan spesifikasi.
- [x] Tidak ada kredensial/secret ditulis ke repository.
- [x] Tes, typecheck, dan lint dijalankan setelah perubahan.
- [ ] Profiling 16 ms pada perangkat fisik (wajib dilengkapi saat demo).
