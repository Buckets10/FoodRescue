# PROGRESS.md — Handoff FoodRescue

Dokumen ini dibuat untuk AI berikutnya, termasuk Google Antigravity, agar dapat melanjutkan
pengembangan FoodRescue tanpa mengulang analisis dari awal.

Tanggal analisis: 29 Desember 2026  
Lokasi project: `C:\Kuliah\PemMob_Teori\FoodRescue`  
Status project: aplikasi Expo/React Native sudah memiliki implementasi P9–P13 secara
teknis. P14 memiliki testing/build APK yang tercatat, tetapi beberapa bukti fisik belum
diverifikasi. P15 belum selesai.

Jika suatu informasi tidak dapat dipastikan dari kode atau dokumentasi lokal, dokumen ini
menandainya sebagai **belum terverifikasi**.

---

## 1. Tujuan dan fungsi utama project

FoodRescue adalah aplikasi React Native/Expo untuk Topik C — **Zero-Waste Food
Redistribution Network / SDG 12**.

Tujuan utama:
- Menghubungkan donatur surplus makanan dengan panti/komunitas penerima.
- Menampilkan surplus makanan terdekat melalui lokasi GPS dan Haversine.
- Mengelola status makanan: `available -> claimed -> picked_up -> delivered`.
- Menyediakan simulasi tracking kurir.
- Memverifikasi penerimaan menggunakan foto kartu identitas dan NIK.
- Menyimpan NIK sensitif di SecureStore dan foto di sandbox aplikasi.
- Menyediakan cache offline agar data terakhir tetap tampil.
- Menyediakan feed realtime WebSocket nyata atau simulasi demo.
- Menampilkan estimasi dampak penghematan makanan dan emisi.

Fungsi utama yang tersedia:
1. Peta surplus dengan marker donatur, penerima, dan kurir.
2. Pencarian surplus/donatur dengan pipeline RxJS.
3. Klaim surplus oleh penerima.
4. Form donasi surplus.
5. Tracking kurir simulasi.
6. Verifikasi penerimaan KTP/NIK.
7. Analytics dampak.
8. Offline-first cache.
9. Realtime WebSocket/server demo.
10. Background sync terjadwal.

---

## 2. Struktur folder dan fungsi file penting

### Root project

- `App.tsx`
  - Entry UI utama.
  - Membungkus aplikasi dengan `SafeAreaProvider`.
  - Menjalankan `useRealtimeSync`, `useCourierDispatcher`, dan `usePerformanceAudit`.
  - Menampilkan 4 tab custom: Peta, Donasi, Kurir, Dampak.
  - Tidak memakai Expo Router; navigation adalah tab state custom.
- `index.ts`
  - Men-register `App` dengan `registerRootComponent` Expo.
- `app.json`
  - Konfigurasi Expo: nama, slug, orientation, icon, plugins, permission, Android package,
    iOS bundle ID, EAS project ID.
- `app.config.js`
  - Konfigurasi build-time.
  - Menambahkan plugin `expo-background-task`.
  - Menambahkan `react-native-maps` dengan `GOOGLE_MAPS_API_KEY` dari environment.
- `eas.json`
  - Profile preview/internal APK dan production.
- `package.json`
  - Dependencies, scripts, Jest preset.
- `tsconfig.json`
  - Extends Expo tsconfig base, strict mode, types Jest.
- `eslint.config.js`
  - Konfigurasi lint Expo.
- `.env.example`
  - Contoh `EXPO_PUBLIC_WS_URL` dan `GOOGLE_MAPS_API_KEY`.
- `README.md`
  - Panduan menjalankan, arsitektur ringkas, milestone, APK, keterbatasan.
- `AGENTS.md`
  - Instruksi generic untuk AI. Perhatian: bagian navigation menyarankan Expo Router,
    tetapi project aktual memakai tab custom di `App.tsx`. Ikuti kode aktual.
- `LICENSE`
  - Lisensi repository.
- `assets/`
  - Icon, splash/adaptive icon, favicon.
- `PROGRESS.md`
  - Dokumen handoff ini.

### `src/types/`

- `index.ts`
  - Tipe domain:
    `Coordinate`, `FoodStatus`, `FoodItem`, `Recipient`, `CourierState`,
    `Verification`, `ConnectionStatus`, `RealtimeEvent`.

### `src/config/`

- `env.ts`
  - Membaca `process.env.EXPO_PUBLIC_WS_URL`.
  - Jika kosong, feed realtime memakai simulasi.
- `theme.ts`
  - Token warna dan lokasi default Malang.

### `src/data/`

- `dummyFood.ts`
  - Data contoh surplus.
  - Pool surplus realtime simulasi.
  - Lokasi penerima `CURRENT_RECIPIENT`.
  - Titik awal kurir `COURIER_START`.

### `src/store/`

- `useSurplusStore.ts`
  - Zustand store UDF.
  - State: `items`, `couriers`, `verifications`, `connection`, `hydrated`.
  - `surplusReducer` murni dan immutable.
  - `dispatch(action)` menjadi satu pintu perubahan state.
  - Precision selectors untuk mengurangi re-render.
  - Status item berubah melalui action.

### `src/utils/`

- `haversine.ts`
  - Jarak great-circle antara dua koordinat.
- `matching.ts`
  - `matchNearest` menyaring available/belum kedaluwarsa dan mengurutkan jarak.
  - `lerpCoord` untuk interpolasi posisi kurir.
- `donation.ts`
  - Validasi formulir donasi murni.
- `nik.ts`
  - Validasi format NIK 16 digit dan tanggal lahir.
  - Masking NIK.
- `impact.ts`
  - Menghitung jumlah pengiriman, porsi, kg, CO2e, pending.
  - Faktor 0,4 kg/porsi dan 2,5 kg CO2e/kg adalah asumsi.
- `realtimeEvent.ts`
  - Validasi event realtime.
  - Apply event immutable ke array.
- `layout.ts`
  - `getColumns` 2/4 dan `contentWidth` maksimum 640 px.

### `src/services/`

- `realtime.ts`
  - `createSurplusFeed`.
  - WebSocket RxJS jika `wsUrl`.
  - Simulasi timer jika URL kosong.
  - Retry/repeat reconnect.
  - Validasi event sebelum diteruskan.
- `backgroundSync.ts`
  - Background task Expo.
  - Menerima satu event WS dengan timeout.
  - Menggabungkan event dengan cache.
  - Menyimpan cache.
  - Registrasi task minimum interval 15 menit.
- `offlineCache.ts`
  - Cache JSON `items.json` dan `verifications.json` di documentDirectory.
  - Cache verifikasi hanya masked NIK.
- `secureStorage.ts`
  - NIK asli ke expo-secure-store.
  - Android Keystore / iOS Keychain.
- `documentVault.ts`
  - Menyalin foto kartu identitas ke `documentDirectory/vault`.
  - Scoped sandbox aplikasi.
- `courierSimulator.ts`
  - RxJS interval untuk simulasi posisi kurir.
  - `courierStateAt` menghitung posisi dan phase.

### `src/hooks/`

- `useRealtimeSync.ts`
  - Dipasang sekali di root.
  - Hydrate cache/dummy.
  - NetInfo.
  - Feed realtime/simulasi.
  - Dispatch event ke Zustand.
  - Persist items dengan debounce.
  - Persist verifications langsung.
  - Cleanup subscriptions.
- `useFoodSearch.ts`
  - RxJS pipeline: debounce -> normalize -> distinct -> combine items -> switchMap.
- `useSurplusBoard.ts`
  - Model logic layar peta.
  - Mengambil item/courier/connection/hydrated.
  - GPS/fallback recipient.
  - matchNearest.
  - claim action.
- `useLocationTracking.ts`
  - Izin lokasi JIT.
  - `watchPositionAsync`.
  - distanceInterval adaptif 10 m bergerak / 50 m diam.
  - Guard cancelled dan cleanup.
- `useCourierDispatcher.ts`
  - Membuat subscription RxJS per item claimed/picked_up.
  - Dispatch courier update.
  - Unsubscribe saat item tidak aktif/unmount.
- `usePerformanceAudit.ts`
  - rAF frame gap >16,7 ms.
  - PerformanceObserver longtask jika didukung.
  - Cleanup rAF/observer.

### `src/components/`

- `FoodCard.tsx`
  - Kartu surplus dengan jarak dan tombol klaim.
- `FoodMarker.tsx`
  - Marker custom surplus di peta.
- `SurplusPanel.tsx`
  - Panel daftar surplus, pencarian, switch mode bergerak, skeleton, animasi.
- `SearchBox.tsx`
  - TextInput pencarian.
- `OfflineBanner.tsx`
  - Banner offline/connecting.
- `Skeleton.tsx`
  - SkeletonBlock/SkeletonList dengan Reanimated shimmer.
- `PressableScale.tsx`
  - Micro-interaction press scale dengan reduced motion.
- `AnimatedProgress.tsx`
  - Progress bar kurir Reanimated.
- `VerifyModal.tsx`
  - Modal kamera/KTP/NIK.
  - Kamera JIT.
  - Foto ke document vault.
  - NIK ke SecureStore.
  - Rollback NIK jika foto gagal.
  - KeyboardAvoidingView/safe-area/responsif.
- `ErrorBoundary.tsx`
  - Menangkap error render dan menawarkan coba lagi.

### `src/screens/`

- `MapScreen.tsx`
  - Peta native, marker, offline banner, panel.
  - Landscape row / portrait column.
- `MapScreen.web.tsx`
  - Fallback web tanpa react-native-maps.
- `DonateScreen.tsx`
  - Form donasi dengan keyboard avoiding, safe-area, responsif.
- `CourierScreen.tsx`
  - Daftar pengiriman aktif, progress, verifikasi.
- `ImpactScreen.tsx`
  - Grid statistik dampak responsif.

### `server/`

- `realtimeServer.js`
  - WebSocketServer demo.
  - Mendengar `0.0.0.0:8080` default.
  - Kirim event saat koneksi dan setiap interval.
- `realtimeServer.test.js`
  - Tes server mengirim event valid.

### `__tests__/`

Test suite saat ini:
- `FoodCard.test.tsx`
- `SurplusPanel.test.tsx`
- `courier.test.ts`
- `courierSimulator.test.ts`
- `donation.test.ts`
- `haversine.test.ts`
- `impact.test.ts`
- `layout.test.ts`
- `matching.test.ts`
- `nik.test.ts`
- `realtimeEvent.test.ts`
- `realtimeFeed.test.ts`
- `search.test.ts`
- `store.test.ts`
- `storeFlow.test.ts`

`realtimeFeed.test.ts` menguji klien RxJS terhadap server WebSocket nyata lokal.

### `docs/`

- `ARSITEKTUR.md`
  - Arsitektur system.
- `LAPORAN_AUDIT_AIK.md`
  - Audit AIK dan checklist.
- `MASTER_PROMPTING.md`
  - Log prompting AI; jujur menyatakan Copilot SDK, bukan Antigravity.
- `PANDUAN_DEMO.md`
  - Panduan demo.
- `PROFILING_16MS.md`
  - Panduan profiling fisik.
- `ARCHITECT_AUDIT_P13.md`
  - Checklist P13 baru.

---

## 3. Fitur yang sudah selesai dikerjakan

### P9 — LBS & Interactive Mapping

Status teknis: selesai.

- `expo-location` dan `react-native-maps`.
- Izin lokasi JIT.
- `useLocationTracking`.
- distanceInterval adaptif.
- Marker custom.
- Haversine.
- Matching lokasi terdekat.
- Marker penerima/kurir.

Belum terverifikasi:
- Demo perangkat fisik untuk GPS, permission, dan rotasi.
- Peta Android dengan Google Maps API key yang valid.

### P10 — Offline & Secure Storage

Status teknis: selesai.

- Expo SecureStore untuk NIK.
- DocumentDirectory vault untuk foto.
- Cache JSON items/verifications.
- Izin kamera JIT.
- Izin lokasi JIT.
- Offline fallback cache/dummy.

Belum terverifikasi:
- SecureStore pada perangkat fisik Android/iOS.
- Penghapusan data pribadi.
- Enkripsi tambahan foto.

### P11 — RxJS & Real-time

Status teknis: selesai dan diuji lokal.

- RxJS search pipeline.
- Debounce, distinctUntilChanged, switchMap.
- WebSocket nyata dengan `webSocket`.
- Retry/repeat reconnect.
- Validasi event realtime.
- Server demo lokal.
- Offline NetInfo menjeda feed.
- Background sync.
- Tes server WebSocket.
- Tes klien RxJS terhadap server lokal.

Belum terverifikasi:
- HP fisik mengakses server melalui IP LAN.
- TLS/WSS production.
- Deployment server production.
- Reconnect pada jaringan mobile nyata.

### P12 — UI Polish

Status teknis: selesai.

- Responsivitas portrait/landscape.
- `useWindowDimensions`.
- Flexbox.
- Grid dampak 2/4 kolom.
- Peta portrait/landscape.
- Reanimated:
  - tab indicator
  - skeleton shimmer
  - animated progress
  - fade
  - linear transition
  - press scale
- Reduced motion.
- SafeAreaProvider/safe-area inset.
- KeyboardAvoidingView.
- Skeleton loaders.
- Aksesibilitas role/label/hint.

Belum terverifikasi:
- Rotasi fisik portrait ↔ landscape.
- Keyboard/notch/safe-area pada HP fisik.
- Animasi 60 FPS pada HP.

### P13 — Audit & Profiling

Status teknis: selesai secara statis/runtime audit.

- Architect’s Audit Protocol dokumentasi.
- Error handling & permission.
- Fallback/skeleton.
- Cleanup subscription.
- rAF frame gap audit.
- PerformanceObserver longtask jika didukung.
- React.memo/useMemo/useCallback.
- Precision selectors.
- Kurir subscription dihentikan saat item tidak aktif.
- ErrorBoundary.

Belum terverifikasi:
- Profiling React Native DevTools pada perangkat fisik.
- 60 FPS/16,7 ms terbukti.
- Antigravity IDE tidak tersedia.
- Refactoring khusus Antigravity tidak dapat diklaim.

### P14 — Testing & EAS

Status dokumentasi: testing/build APK tercatat.

- 16 test suites.
- 83 test saat analisis ini.
- Typecheck/lint lulus pada validasi terakhir P13.
- Expo Doctor 20/20 pada validasi P11/P12.
- EAS build preview APK tercatat di README.
- Build ID: `c7c52f51-d453-4d78-af88-2ed10df65966`.

Belum terverifikasi:
- APK current dapat diinstal/dijalankan pada HP fisik.
- Build artifact masih aktif online.
- Google Maps API key pada build.
- Build APK current memiliki peta Android berfungsi.
- README test count masih menyebut 23 tes, tetapi suite current memiliki 83 tes.

### P15 — Final Integration & AIK

Status: belum selesai.

- Markdown laporan AIK tersedia.
- Master prompting tersedia.
- README dan dokumentasi tersedia.
- Final PDF laporan project belum dibuat.
- Demo final live belum diverifikasi.
- Defense/tanya jawab belum diverifikasi.
- Commit history aktif dari tiga anggota belum diverifikasi.
- Repository bebas hardcoded credentials belum diverifikasi penuh.

---

## 4. Fitur yang belum selesai atau masih bermasalah

1. Profiling 16 ms/60 FPS pada HP fisik belum dilakukan.
2. Demo rotasi/keyboard/safe-area pada HP fisik belum dilakukan.
3. Peta Android build current tanpa Google Maps API key.
4. WebSocket LAN/HP fisik belum diuji.
5. WSS/TLS production belum tersedia.
6. OCR KTP belum ada; NIK diketik manual.
7. Foto kartu identitas belum dienkripsi tambahan.
8. Fitur penghapusan data pribadi belum ada.
9. Background task sistem tidak menjamin eksekusi tepat waktu.
10. Kurir masih simulasi, bukan GPS kurir/server nyata.
11. Faktor dampak masih asumsi.
12. Final PDF laporan P15 belum ada.
13. Demo live/final defense belum diverifikasi.
14. Commit history tiga anggota belum diverifikasi.
15. Antigravity IDE tidak tersedia di environment saat ini.
16. README milestone P14 menyebut 23 tes, sedangkan current suite 83 tes.
17. README P15 status “final integration/AIK tersedia” terlalu optimistis;
    final PDF/demo belum selesai.

---

## 5. Perubahan kode yang sudah dilakukan

Perubahan penting yang tercatat dari pekerjaan sebelumnya:

- P11:
  - Validasi event realtime.
  - Reconnect error/close.
  - Status jaringan awal offline sampai NetInfo memastikan.
  - Server mendengar `0.0.0.0`.
  - Tes WebSocket nyata lokal.
- P12:
  - Safe-area/modal verifikasi.
  - Responsif tablet/landscape.
  - Reduced motion pada tab, skeleton, progress, banner, panel, statistik.
  - Aksesibilitas label/hint/state.
- P13:
  - Runtime audit rAF frame gap.
  - PerformanceObserver longtask.
  - Cleanup rAF/observer.
  - Kurir subscription dihentikan saat item tidak aktif.
  - `ARCHITECT_AUDIT_P13.md`.
  - Profiling docs diperbarui.
- Sebelumnya:
  - UDF Zustand/reducer.
  - SecureStore/document vault/cache.
  - RxJS search.
  - Haversine/matching.
  - Background task.
  - ErrorBoundary.
  - NIK validation.
  - Donation validation.
  - Web fallback.

Status worktree saat analisis:
- `docs/LAPORAN_AUDIT_AIK.md` dimodifikasi.
- `docs/PROFILING_16MS.md` dimodifikasi.
- `src/hooks/useCourierDispatcher.ts` dimodifikasi.
- `src/hooks/usePerformanceAudit.ts` dimodifikasi.
- `docs/ARCHITECT_AUDIT_P13.md` belum tracked.

Informasi ini dapat berubah jika AI berikutnya melakukan commit atau edit.

---

## 6. Teknologi, framework, dan dependencies

### Core

- Expo SDK 58.
- React 19.3.
- React Native 0.88.2.
- React DOM/Web.
- TypeScript 6 strict.
- JavaScript Node server.

### State / reactive

- Zustand 5.
- RxJS 7.
- BehaviorSubject / Observable / interval / timer.
- debounceTime / distinctUntilChanged / switchMap / retry / repeat.

### Native / Expo

- expo-location.
- expo-camera.
- expo-secure-store.
- expo-file-system.
- expo-background-task.
- expo-task-manager.
- expo-status-bar.
- react-native-maps.
- react-native-safe-area-context.
- react-native-reanimated.
- react-native-worklets.
- @react-native-community/netinfo.
- react-native-web.

### Testing

- Jest 30.
- jest-expo 58.
- @react-native/jest-preset.
- @testing-library/react-native.
- react-test-renderer.
- ws WebSocket Node.

### Build / lint

- EAS CLI (dijalankan melalui npx pada dokumentasi).
- Expo lint.
- eslint 9.
- eslint-config-expo.
- TypeScript tsc.

### Server

- Node.js.
- `ws` WebSocketServer.

---

## 7. Error atau bug yang masih ditemukan

### Bug/kelemahan kode yang pasti atau sangat mungkin

1. `parseRealtimeEvent` hanya mengecek `typeof quantity === 'number'`,
   `typeof latitude/longitude === 'number'`.
   NaN/Infinity diterima karena `typeof NaN` adalah number.
   `expiresAt` hanya string, tidak divalidasi ISO/date valid.
   Nama/id kosong masih diterima.
   Dampak: event malformed dapat masuk store.

2. `backgroundSync.receiveRealtimeEvent`:
   - `socket.onerror` melakukan reject tetapi tidak menutup socket secara eksplisit.
   - Setelah error, socket dapat tetap terbuka sampai runtime menutup.
   - Potensi resource leak pada background task.

3. `offlineCache.loadList` menangkap semua error dan mengembalikan null.
   - Cache rusak, permission, dan I/O error tidak dibedakan.
   - Caller fallback, tetapi error tidak dilaporkan eksplisit.

4. `usePerformanceAudit` rAF frame gap tidak membedakan app active/background.
   - Saat aplikasi masuk background, gap besar dapat dicatat sebagai frame lambat.
   - Log dapat noisy.

5. `usePerformanceAudit` mengandalkan `requestAnimationFrame`.
   - React Native memiliki rAF, tetapi behavior pada Hermes/JSC/platform tertentu
     belum terverifikasi.

### Masalah dokumentasi/status

1. README menyebut W14 “23 tes”, tetapi current suite 83 tes.
2. README P15 menyebut final integration/AIK tersedia, tetapi final PDF/demo belum.
3. `AGENTS.md` menyarankan Expo Router, sedangkan project aktual custom tab.
4. `docs/LAPORAN_AUDIT_AIK.md` memiliki nilai profil fisik kosong.
5. `docs/PROFILING_16MS.md` memiliki tabel hasil kosong.

### Masalah yang belum dapat dipastikan

1. Google Maps API key valid/current APK.
2. APK current dapat diinstal pada Android fisik.
3. HP fisik dapat mengakses server LAN.
4. SecureStore/document vault berfungsi pada perangkat fisik.
5. Realtime reconnect pada jaringan mobile nyata.
6. Commit history tiga anggota.
7. Repository bebas hardcoded credentials.
8. Final PDF/report P15.
9. Demo live/final defense.

---

## 8. Langkah selanjutnya untuk melanjutkan pengembangan

### Prioritas 1 — Hardening P11

- Perbaiki `parseRealtimeEvent`:
  - finite number untuk quantity/latitude/longitude.
  - valid ISO date untuk expiresAt.
  - id/name/donorName tidak kosong.
  - status valid.
- Tambahkan test malformed:
  - NaN/Infinity.
  - tanggal invalid.
  - string kosong.
- Perbaiki background WebSocket error:
  - close socket pada error.
  - clear handlers.
  - pastikan timeout/error settle sekali.
- Uji HP fisik dengan IP LAN.
- Uji reconnect setelah Wi-Fi mati/hidup.
- Pertimbangkan WSS/TLS production.

### Prioritas 2 — Profiling P13

- Pasang development build/APK pada Android fisik.
- Jalankan React Native DevTools.
- Isi tabel `docs/PROFILING_16MS.md`.
- Uji:
  - pencarian.
  - kurir bergerak.
  - rotasi.
  - pindah tab.
- Lampirkan screenshot profiler/log.
- Jika rAF log noisy saat background, tambahkan AppState guard.

### Prioritas 3 — P12 fisik

- Putar portrait ↔ landscape.
- Buka keyboard donasi/modal.
- Cek notch/safe-area.
- Cek tombol shutter kamera.
- Cek skeleton.
- Cek reduced motion.
- Catat hasil demo.

### Prioritas 4 — P14

- Update README test count menjadi 83.
- Jalankan `npm test`, typecheck, lint, expo-doctor lagi.
- Buat build preview baru dengan Google Maps API key.
- Instal APK pada HP fisik.
- Uji peta, kamera, SecureStore, realtime.
- Catat build ID/artifact current.
- Jangan commit secret.

### Prioritas 5 — P15

- Buat PDF laporan project:
  - Bab I pendahuluan/SDG.
  - Bab II arsitektur/Zustand UDF.
  - Bab III audit architect/profiling.
  - Bab IV AIK.
  - Bab V kesimpulan.
- Isi hasil profiling fisik.
- Isi refleksi AIK personal.
- Siapkan live demo.
- Siapkan defense/tanya jawab.
- Verifikasi commit history tiga anggota.
- Verifikasi repository tidak memiliki secret.

### Prioritas 6 — Produk

- OCR KTP jika diperlukan.
- Enkripsi foto tambahan.
- Hapus data pribadi.
- Server realtime production.
- Kurir GPS/server nyata.
- Faktor dampak berbasis sumber terukur.
- Admin dashboard donatur/panti.

---

## 9. Cara menjalankan dan menguji project

### Instalasi

```powershell
cd C:\Kuliah\PemMob_Teori\FoodRescue
npm install
Copy-Item .env.example .env
```

Jika `node_modules` sudah tersedia, `npm install` tetap dapat digunakan untuk restore.

### Jalankan aplikasi

```powershell
npm start
```

Atau:

```powershell
npm run android
npm run ios
npm run web
```

Catatan:
- Web hanya fallback daftar.
- Kamera/SecureStore memerlukan Android/iOS.
- react-native-maps Android memerlukan Google Maps API key pada build.

### Jalankan server realtime demo

```powershell
npm run realtime-server
```

Server default:
- host `0.0.0.0`
- port `8080`
- interval `10_000 ms`

### Jalankan aplikasi dengan WebSocket nyata

PowerShell:

```powershell
$env:EXPO_PUBLIC_WS_URL="ws://IP_LAN_KOMPUTER:8080"
npm start
```

Ganti `IP_LAN_KOMPUTER` dengan IPv4 LAN. HP dan komputer harus satu Wi-Fi.
Firewall Windows harus mengizinkan Node.js pada jaringan privat.

Android emulator umum:
- `10.0.2.2:8080`

Perangkat fisik:
- IP LAN komputer, bukan localhost.

### Test

```powershell
npm test
```

Current suite:
- 16 test suites.
- 83 test saat analisis.

Target test:

```powershell
npm test -- --runInBand
```

### Typecheck

```powershell
npm run typecheck
```

### Lint

```powershell
npm run lint
```

### Expo Doctor

```powershell
npx expo-doctor
```

### Dependency check

```powershell
npx expo install --check
```

### Build Android preview

```powershell
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest env:create --environment preview --name GOOGLE_MAPS_API_KEY --value <kunci> --visibility sensitive
npx eas-cli@latest build -p android --profile preview
```

Jangan commit API key. Gunakan EAS environment/secrets.

### Uji realtime lokal

```powershell
npm test -- --runInBand __tests__/realtimeFeed.test.ts server/realtimeServer.test.js
```

### Uji semua

```powershell
npm test -- --runInBand
npm run typecheck
npm run lint
npx expo-doctor
```

---

## 10. Handoff untuk AI berikutnya

AI berikutnya harus:

1. Membaca `PROGRESS.md` ini dulu.
2. Membaca `AGENTS.md`, tetapi mengikuti kode aktual jika bertentangan.
3. Tidak menganggap Expo Router sudah dipakai; project memakai tab custom.
4. Tidak menganggap P15 selesai; final PDF/demo belum.
5. Tidak menganggap profiling fisik selesai; tabel hasil masih kosong.
6. Tidak menganggap Google Maps key tersedia pada build current.
7. Tidak menganggap WebSocket LAN/HP fisik sudah diuji.
8. Menjalankan test/typecheck/lint setelah perubahan.
9. Menggunakan `npx expo install` untuk dependency Expo baru.
10. Tidak menulis secret/kunci ke repository.
11. Menandai informasi yang belum terverifikasi.

Jika melanjutkan P11, mulai dari `parseRealtimeEvent` dan
`backgroundSync.receiveRealtimeEvent`.

Jika melanjutkan P13, mulai dari profiling fisik dan isi
`docs/PROFILING_16MS.md`.

Jika melanjutkan P14, mulai dari build baru dengan Google Maps key dan instalasi APK
fisik.

Jika melanjutkan P15, mulai dari PDF laporan, hasil profiling fisik, dan live demo.
