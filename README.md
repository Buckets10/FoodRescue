# FoodRescue — Zero-Waste Food Redistribution Network (SDG 12)

Aplikasi React Native (Expo SDK 58) yang menghubungkan donatur surplus makanan (resto, hotel, toko)
dengan panti asuhan/komunitas penerima. Tugas Besar Pemrograman Mobile — Topik C.

## Menjalankan
```bash
npm install
cp .env.example .env        # Linux/macOS
# copy .env.example .env     # Windows PowerShell
npx expo start              # Expo Go / dev build (Android/iOS)
npm test                    # unit + component test
npm run typecheck && npm run lint
```
> Web hanya fallback daftar (react-native-maps tidak mendukung web). Fitur kamera/secure-store butuh Android/iOS.

### Menjalankan server realtime nyata
```bash
npm run realtime-server
# Terminal lain (Linux/macOS):
EXPO_PUBLIC_WS_URL=ws://192.168.1.10:8080 npm start

# Windows PowerShell:
$env:EXPO_PUBLIC_WS_URL="ws://192.168.1.10:8080"
npm start
```
Ganti `192.168.1.10` dengan IP LAN komputer yang menjalankan server. Android emulator
umumnya memakai `10.0.2.2`, sedangkan perangkat fisik harus memakai IP LAN yang sama.
Server mengirim event `surplus/new` saat koneksi dibuat dan setiap 10 detik.
Server mendengar pada semua antarmuka (`0.0.0.0`) agar dapat diakses dari HP fisik.
Pastikan firewall Windows mengizinkan Node.js untuk jaringan privat.

## Arsitektur (Separation of Concerns)
```
src/
  types/        tipe domain (FoodItem, CourierState, Verification…)
  utils/        fungsi murni: haversine, matching, nik, impact
  store/        Zustand UDF: state + reducer murni + dispatch + precision selectors
  services/     I/O: secureStorage, documentVault, offlineCache, realtime (RxJS), courierSimulator
  hooks/        logika layar: useLocationTracking, useFoodSearch, useRealtimeSync, useCourierDispatcher, useSurplusBoard
  components/   UI memo: FoodCard, FoodMarker, SurplusPanel, Skeleton, OfflineBanner, VerifyModal
  screens/      Peta, Donasi, Kurir, Dampak
```
**UDF:** UI/hook → `dispatch(action)` → `surplusReducer` (murni, immutable) → state baru → UI.
Siklus item: `available → claimed → picked_up → delivered`.

## Status milestone week 9–15
| Minggu | Status |
|---|---|
| W9 — LBS & Haversine | Selesai: lokasi JIT, adaptive distance interval, marker, matching Haversine |
| W10 — Offline & secure storage | Selesai: SecureStore, document vault, cache JSON, izin JIT |
| W11 — RxJS & realtime | Selesai & diuji: debounce/distinct/switchMap, validasi event WS, reconnect, offline fallback |
| W11 — Background task | Selesai: `expo-background-task` menjadwalkan sinkronisasi cache/WS minimal 15 menit |
| W11 — Server realtime | Selesai: `server/realtimeServer.js` mengirim event WS nyata; konfigurasi URL via environment |
| W12 — UI polish | Selesai: responsif, reanimated, Safe Area, KeyboardAvoidingView, skeleton |
| W13 — audit performa | Selesai secara statis: memo/selectors, cleanup subscription, error boundary |
| W13 — Profiling 16 ms | Runtime long-task observer tersedia; pengukuran fisik tetap wajib |
| W14 — testing & EAS | Selesai: 23 tes, Android APK preview berhasil dibuat melalui EAS |
| W15 — integrasi & AIK | README + laporan audit + master prompting tersedia |

> Profiling 16 ms tetap perlu diukur pada perangkat fisik; hasil manual belum dapat disimpulkan dari emulator.

## Pemetaan ke ketentuan tugas
| Fitur Topik C | Implementasi |
|---|---|
| Inventaris surplus (Zustand UDF) | `store/useSurplusStore.ts`, `DonateScreen` |
| Haversine & penjodohan terdekat | `utils/haversine.ts`, `utils/matching.ts` |
| Tracking kurir real-time | `services/courierSimulator.ts` (RxJS) + marker di peta |
| Verifikasi penerimaan KTP | `VerifyModal`: kamera (izin JIT) → foto ke `documentDirectory/vault`, NIK ke `expo-secure-store` |
| Analytics dampak | `utils/impact.ts`, `ImpactScreen` |
| RxJS pipeline | `useFoodSearch`: debounceTime → distinctUntilChanged → switchMap |
| Background task | `services/backgroundSync.ts` + `useRealtimeSync` |
| Server realtime | `server/realtimeServer.js` + tes WebSocket |
| Offline fallback | NetInfo + cache JSON di documentDirectory + `OfflineBanner` |
| Aksesibilitas/responsif | `accessibilityLabel/Role`, SafeArea, `useWindowDimensions`, KeyboardAvoidingView, Skeleton (reanimated) |

## Tes & Build APK (P14)
```bash
npm test
npm run typecheck
npm run lint
npx eas-cli@latest login && npx eas-cli@latest init
npx eas-cli@latest env:create --environment preview --name GOOGLE_MAPS_API_KEY --value <kunci> --visibility sensitive
npx eas-cli@latest build -p android --profile preview
```

### APK preview saat ini
- Build ID: `c7c52f51-d453-4d78-af88-2ed10df65966`
- [Unduh APK Android](https://expo.dev/artifacts/eas/QraiHI_5OrKklPrItAztMOhSLa-s6PyccEBXiIJCdDE.apk)
- [Buka halaman build EAS](https://expo.dev/accounts/chestaraf/projects/foodrescue/builds/c7c52f51-d453-4d78-af88-2ed10df65966)
- Masa aktif artifact: hingga 5 Januari 2027

> APK ini dibangun tanpa `GOOGLE_MAPS_API_KEY`. Peta Android memerlukan kunci Google Maps
> yang disediakan melalui EAS environment sebelum build produksi.
Laporan audit AIK: [`docs/LAPORAN_AUDIT_AIK.md`](docs/LAPORAN_AUDIT_AIK.md).
Log master prompting: [`docs/MASTER_PROMPTING.md`](docs/MASTER_PROMPTING.md).

## Keterbatasan yang jujur
- Feed real-time & kurir adalah **simulasi** bila `EXPO_PUBLIC_WS_URL` kosong; server WS demo tersedia dan diuji.
- Verifikasi KTP: **belum ada OCR** — foto diambil dan NIK diketik lalu divalidasi formatnya.
- Faktor dampak (0,4 kg/porsi; 2,5 kg CO₂e/kg) adalah asumsi.
- Profiling commit 16 ms dan demo perangkat fisik harus dilengkapi saat presentasi.
- Background task dijadwalkan sistem dan tidak menjamin eksekusi tepat waktu.

## Tim & Kontributor
- Rafi Chesta Adabi [Buckets10](https://github.com/Buckets10) — owner
- [zinedinerivan77](https://github.com/zinedinerivan77)
- Farhan Prayoga — [prayoga1616](https://github.com/prayoga1616)
