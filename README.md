# FoodRescue — Zero-Waste Food Redistribution Network (SDG 12)

Aplikasi React Native (Expo SDK 58) yang menghubungkan donatur surplus makanan (resto, hotel, toko)
dengan panti asuhan/komunitas penerima. Tugas Besar Pemrograman Mobile — Topik C.

## Menjalankan
```bash
npm install
cp .env.example .env        # opsional; kosong = feed real-time simulasi
npx expo start              # Expo Go / dev build (Android/iOS)
npm test                    # unit + component test
npm run typecheck && npm run lint
```
> Web hanya fallback daftar (react-native-maps tidak mendukung web). Fitur kamera/secure-store butuh Android/iOS.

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

## Pemetaan ke ketentuan tugas
| Fitur Topik C | Implementasi |
|---|---|
| Inventaris surplus (Zustand UDF) | `store/useSurplusStore.ts`, `DonateScreen` |
| Haversine & penjodohan terdekat | `utils/haversine.ts`, `utils/matching.ts` |
| Tracking kurir real-time | `services/courierSimulator.ts` (RxJS) + marker di peta |
| Verifikasi penerimaan KTP | `VerifyModal`: kamera (izin JIT) → foto ke `documentDirectory/vault`, NIK ke `expo-secure-store` |
| Analytics dampak | `utils/impact.ts`, `ImpactScreen` |
| RxJS pipeline | `useFoodSearch`: debounceTime → distinctUntilChanged → switchMap |
| Offline fallback | NetInfo + cache JSON di documentDirectory + `OfflineBanner` |
| Aksesibilitas/responsif | `accessibilityLabel/Role`, SafeArea, `useWindowDimensions`, KeyboardAvoidingView, Skeleton (reanimated) |

## Tes & Build APK (P14)
```bash
npm test
npx eas-cli@latest login && npx eas-cli@latest init
npx eas-cli@latest env:create --environment preview --name GOOGLE_MAPS_API_KEY --value <kunci> --visibility sensitive
npx eas-cli@latest build -p android --profile preview
```
Laporan audit AIK: `docs/LAPORAN_AUDIT_AIK.md`.

## Keterbatasan yang jujur
- Feed real-time & kurir adalah **simulasi** bila `EXPO_PUBLIC_WS_URL` kosong; jalur WebSocket belum diuji ke server nyata.
- Verifikasi KTP: **belum ada OCR** — foto diambil dan NIK diketik lalu divalidasi formatnya.
- Faktor dampak (0,4 kg/porsi; 2,5 kg CO₂e/kg) adalah asumsi.
