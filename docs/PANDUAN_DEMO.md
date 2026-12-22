# Panduan Demo FoodRescue (P15 — Presentasi & Integrasi)

Panduan langkah-demi-langkah untuk mendemokan aplikasi FoodRescue saat
presentasi tugas besar. Urutan demo mengikuti alur siklus donasi:
**donasi → klaim → pickup kurir → verifikasi KTP → dampak**.

## 0. Persiapan sebelum demo

```bash
npm install          # sekali saja
cp .env.example .env # Linux/macOS; Windows: copy .env.example .env
npx expo start
```

- Buka di **Expo Go** (Android/iOS) — scan QR dari terminal Expo.
- Fitur yang **butuh perangkat fisik**: kamera (verifikasi KTP), SecureStore,
  lokasi GPS, react-native-maps. **Jangan demo di emulator web** — peta tidak
  tersedia di web (hanya fallback daftar).
- Matikan koneksi internet perangkat untuk menguji mode offline (langkah 6).

## 1. Layar Peta (MapScreen) — LBS

1. Buka aplikasi → layar pertama adalah peta dengan marker makanan surplus.
2. Jelaskan: posisi pengguna dicari via `expo-location` (izin JIT — muncul
   prompt saat pertama kali dibutuhkan, bukan saat startup).
3. Interval update lokasi **adaptif**: rapat saat bergerak, jarang saat diam
   (hemat baterai — lihat `hooks/useLocationTracking.ts`).
4. Tunjukkan marker (`components/FoodMarker.tsx`) dan info jarak terdekat.

## 2. Donasi (DonateScreen) — form surplus

1. Isi form: nama makanan, donatur, jumlah porsi, batas layak konsumsi (jam).
2. Demo validasi: isi porsi `0` atau jam `9999` → muncul pesan error dari
   `parseDonation` (`src/utils/donation.ts`) — validasi murni dipisah dari UI
   agar bisa diuji (`__tests__/donation.test.ts`).
3. Submit → item baru muncul di peta dengan status `available`.
4. Jelaskan state management: **Zustand UDF** — UI → `dispatch(action)` →
   reducer murni (immutable) → state baru → UI render ulang.

## 3. Klaim oleh penerima

1. Pilih item di peta/daftar → klaim → status berubah `available → claimed`.
2. Penjodohan terdekat dihitung dengan **formula Haversine**
   (`src/utils/haversine.ts`, `src/utils/matching.ts`) — tunjukkan urutan
   hasil dari jarak terdekat (`__tests__/haversine.test.ts`,
   `__tests__/store.test.ts`).

## 4. Kurir (CourierScreen) — tracking real-time

1. Buka layar Kurir → ambil job pengantaran.
2. Kurir bergerak dari donor → penerima (`services/courierSimulator.ts`
   berbasis **RxJS**; bila `EXPO_PUBLIC_WS_URL` terisi, feed real memakai
   WebSocket).
3. Tunjukkan progress bar animasi (`components/AnimatedProgress.tsx`,
   Reanimated) dan marker kurir bergerak di peta.
4. Status berubah `claimed → picked_up → delivered`.

## 5. Verifikasi penerimaan (VerifyModal) — KTP

1. Saat status `delivered`, penerima membuka **VerifyModal**.
2. Kamera dibuka dengan **izin JIT** (`expo-camera`) → foto KTP disimpan ke
   document vault (`services/documentVault.ts` → `documentDirectory/vault`).
3. NIK diketik lalu **divalidasi format** (`src/utils/nik.ts`):
   - 16 digit, tanggal lahir valid (perempuan = tanggal + 40),
   - ditampilkan dalam bentuk **masked** `maskNik` → hanya 4 digit awal & 2 akhir.
4. NIK asli disimpan di **`expo-secure-store`** (encrypted) — bukan di state.
   Seluruh `Verification` hanya menyimpan `maskedNik` (lihat `src/types`).
5. Status akhir: `delivered`.

## 6. Mode offline

1. Aktifkan mode pesawat → `OfflineBanner` muncul (NetInfo).
2. Data terakhir tetap tampil dari **cache JSON** di documentDirectory
   (`services/offlineCache.ts`).
3. Perubahan lokal masuk antrean `backgroundSync` → tersinkron saat online
   kembali. Realtime feed memakai fallback simulasi saat offline.

## 7. Layar Dampak (ImpactScreen)

1. Ringkasan: jumlah pengiriman, porsi terselamatkan, kg makanan, CO₂e dihindari.
2. Jelaskan **asumsi faktor** (0,4 kg/porsi; 2,5 kg CO₂e/kg) — cantumkan di
   laporan bahwa ini asumsi, bukan data terukur (`src/utils/impact.ts`,
   `__tests__/impact.test.ts`).
3. Layout responsif: rotasi perangkat → 2 kolom berubah 4 kolom
   (`src/utils/layout.ts`, `useWindowDimensions`).

## 8. Menutup demo: kualitas & kejujuran

Tunjukkan `npm test` (unit + component), `npm run typecheck`, `npm run lint`.
Akhiri dengan slide **"Keterbatasan yang jujur"** dari README:

- Feed real-time & kurir adalah **simulasi** jika `EXPO_PUBLIC_WS_URL` kosong.
- Verifikasi KTP **belum ada OCR** — foto diambil, NIK diketik & divalidasi format.
- Faktor dampak adalah asumsi.
- Profiling 16 ms belum diukur di perangkat fisik (emulator tidak representatif).

## Cheat sheet: pertanyaan yang sering ditanya dosen

| Pertanyaan | Jawaban singkat | Kode bukti |
|---|---|---|
| Kenapa Haversine, bukan Google Distance Matrix? | Jarak garis lurus (great-circle) cukup untuk matching terdekat & bebas kuota API | `utils/haversine.ts` |
| Kenapa Zustand, bukan Redux? | API kecil, dukungan selector presisi, tanpa boilerplate; pola UDF tetap terjaga | `store/useSurplusStore.ts` |
| Kenapa RxJS di search? | Debounce + distinctUntilChanged + switchMap mencegah request berlebihan | `hooks/useFoodSearch.ts` |
| Di mana NIK disimpan? | Hanya `expo-secure-store` (encrypted); state & API hanya menerima versi masked | `utils/nik.ts`, `services/secureStorage.ts` |
| Bagaimana offline bekerja? | NetInfo mendeteksi → baca cache JSON → antrean background sync | `services/offlineCache.ts` |
| Kenapa peta tidak jalan di web? | `react-native-maps` tidak mendukung web; web hanya fallback daftar | `screens/MapScreen.web.tsx` |
