# Architect's Audit Protocol — P13

Dokumen ini mencatat bukti statis dan runtime untuk P13. Pengukuran fisik tetap wajib
dilengkapi pada perangkat Android.

## Check 1 — Explicit Error Handling & Permissions

| Area | Bukti | Status |
|---|---|---|
| Izin lokasi JIT | `src/hooks/useLocationTracking.ts` (peta) & `src/screens/DonateScreen.tsx` (tombol opsional) meminta permission hanya saat dibutuhkan | Selesai |
| Izin kamera JIT | `src/components/VerifyModal.tsx` meminta permission saat kamera dibuka; status blokir pakai state `permissionBlocked` | Selesai |
| Error lokasi eksplisit | Pesan ditolak/blokir/GPS nonaktif/gagal membaca lokasi | Selesai |
| Error `Linking.openSettings` | `VerifyModal.tsx` & `DonateScreen.tsx` menangkap rejection dan menampilkan pesan error eksplisit | Selesai |
| Error verifikasi eksplisit | Kamera belum siap, tombol batal kamera, foto gagal, NIK invalid, penyimpanan gagal, guard `mountedRef` | Selesai |
| Error cache eksplisit | `offlineCache.ts` membedakan file kosong, JSON korup, error I/O, dan memfilter entri invalid via `isFoodItem`/`isVerification` | Selesai |
| Rollback NIK | Jika foto gagal setelah NIK tersimpan, `deleteNik(id)` dijalankan | Selesai |
| Error boundary | `src/components/ErrorBoundary.tsx` menangkap error render, mencatat `componentStack` di `__DEV__`, memakai token `COLORS`, dan menawarkan coba lagi | Selesai |

## Check 2 — Graceful Fallbacks & Skeleton UI

| Area | Bukti | Status |
|---|---|---|
| Offline cache | `src/services/offlineCache.ts` membaca cache terakhir saat hidrasi; merge aman saat `AppState` aktif | Selesai |
| Offline banner | `src/components/OfflineBanner.tsx` memberi status offline/connecting (termasuk error/close WS) | Selesai |
| Skeleton peta | `SurplusPanel` menampilkan `SkeletonList` saat belum hydrate | Selesai |
| Skeleton kurir | `CourierScreen` menampilkan `SkeletonList` saat belum hydrate | Selesai |
| Skeleton dampak | `ImpactScreen` menampilkan `SkeletonBlock` saat belum hydrate | Selesai |
| Web fallback peta | `src/screens/MapScreen.web.tsx` menampilkan daftar tanpa react-native-maps | Selesai |

## Check 3 — Unsubscribe & Cleanup (Zero Memory Leak)

| Area | Bukti | Status |
|---|---|---|
| Lokasi | `useLocationTracking` memanggil `sub.remove()`, guard `cancelled`, dan berhenti saat tab peta non-aktif | Selesai |
| Feed realtime | `useRealtimeSync` unsubscribe feed, persist, NetInfo, AppState, Zustand, dan `online$.complete()`; `realtime.ts` menjaga `emitStatus` dengan flag `active` | Selesai |
| Pencarian RxJS | `useFoodSearch` unsubscribe pipeline saat unmount (StrictMode-safe) | Selesai |
| Kurir RxJS | `useCourierDispatcher` unsubscribe semua subscription saat unmount dan saat item tidak lagi aktif | Selesai |
| Animasi | Skeleton `cancelAnimation`; `AnimatedProgress` pakai GPU `transform` (`translateX`/`scaleX`) | Selesai |
| Performance audit | `usePerformanceAudit` aktif hanya di `__DEV__`, berhenti saat `AppState !== 'active'`, cleanup `cancelAnimationFrame`, `appStateSub.remove()`, dan `PerformanceObserver.disconnect()` | Selesai |
| Background WebSocket | `closeSocketSafely` membersihkan handler dan menutup socket pada semua jalur (sukses, invalid, error, close, timeout) | Selesai |
| Modal verifikasi | `VerifyModalContent` di-remount dengan `key={itemId}` + guard `mountedRef` (tanpa `setState` di `useEffect`) | Selesai |

## Profiling 16 ms

Runtime audit tersedia melalui `src/hooks/usePerformanceAudit.ts`:
- hanya berjalan pada mode pengembangan (`__DEV__`);
- otomatis dijeda saat `AppState !== 'active'` untuk mencegah false-positive;
- gap `requestAnimationFrame` >16,7 ms dicatat sebagai frame lambat;
- `PerformanceObserver` longtask dicatat jika runtime mendukung;
- seluruh listener/observer/rAF dibersihkan saat root unmount.

Pengukuran React Native DevTools tetap wajib dilakukan pada perangkat fisik.
Tabel hasil diisi pada `docs/PROFILING_16MS.md`.

## Optimasi render

| Teknik | Bukti |
|---|---|
| `React.memo` | `FoodCard`, `FoodMarker`, `CourierMarker`, `PressableScale`, `AnimatedProgress`, `DeliveryRow`, `Stat`, `SkeletonBlock`, `SkeletonList` |
| `useMemo` | `active` & `verifyItemName` (`CourierScreen`), `stats` & `s` (`ImpactScreen`), `matches`, `claimedItems` & `geofenceAlert` (`useSurplusBoard`) |
| `useCallback` | `claim` (`useSurplusBoard`), `centerOnOrigin` (`MapScreen`), `handleClaim` (`FoodCard`), `handleVerify`/`onVerify`/`closeModal`/`renderItem` (`CourierScreen`), `renderItem` (`SurplusPanel`), `onLayout` (`AnimatedProgress`), `selectTab` (`App`) |
| Stabilitas `FlatList` | `deliveryKeyExtractor` (`CourierScreen`), `matchKeyExtractor` (`SurplusPanel`) |
| Precision selectors | `selectItems`, `selectCouriers`, `selectConnection`, `selectDispatch`, `selectHydrated`, `selectVerifications` |
| Immutable UDF | `surplusReducer` mengembalikan referensi state lama untuk aksi no-op/duplikat (`item/added`, `item/removed`, `item/claimed`, `delivery/verified`, `connection/changed`) serta membersihkan entri kurir yatim saat `item/removed` |

## Kesimpulan P13

Audit statis, cleanup zero-leak, pembatasan `__DEV__`/`AppState` pada profiling runtime,
dan optimasi memoization 16 ms telah dilengkapi (refaktorisasi dengan Antigravity IDE).
Bukti profiling fisik 60 FPS pada perangkat Android tetap wajib diisi mahasiswa
pada `docs/PROFILING_16MS.md`.
