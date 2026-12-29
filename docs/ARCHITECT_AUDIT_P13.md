# Architect's Audit Protocol — P13

Dokumen ini mencatat bukti statis dan runtime untuk P13. Pengukuran fisik tetap wajib
dilengkapi pada perangkat Android.

## Check 1 — Explicit Error Handling & Permissions

| Area | Bukti | Status |
|---|---|---|
| Izin lokasi JIT | `src/hooks/useLocationTracking.ts` meminta permission saat hook dipakai | Selesai |
| Izin kamera JIT | `src/components/VerifyModal.tsx` meminta permission saat kamera dibuka | Selesai |
| Error lokasi eksplisit | Pesan ditolak/blokir/GPS nonaktif/Gagal membaca lokasi | Selesai |
| Error verifikasi eksplisit | Kamera belum siap, foto gagal, NIK invalid, penyimpanan gagal | Selesai |
| Rollback NIK | Jika foto gagal setelah NIK tersimpan, `deleteNik(id)` dijalankan | Selesai |
| Error boundary | `src/components/ErrorBoundary.tsx` menangkap error render dan menawarkan coba lagi | Selesai |

## Check 2 — Graceful Fallbacks & Skeleton UI

| Area | Bukti | Status |
|---|---|---|
| Offline cache | `src/services/offlineCache.ts` membaca cache terakhir saat hidrasi | Selesai |
| Offline banner | `src/components/OfflineBanner.tsx` memberi status offline/connecting | Selesai |
| Skeleton peta | `SurplusPanel` menampilkan `SkeletonList` saat belum hydrate | Selesai |
| Skeleton kurir | `CourierScreen` menampilkan `SkeletonList` saat belum hydrate | Selesai |
| Skeleton dampak | `ImpactScreen` menampilkan `SkeletonBlock` saat belum hydrate | Selesai |
| Web fallback peta | `src/screens/MapScreen.web.tsx` menampilkan daftar tanpa react-native-maps | Selesai |

## Check 3 — Unsubscribe & Cleanup (Zero Memory Leak)

| Area | Bukti | Status |
|---|---|---|
| Lokasi | `useLocationTracking` memanggil `sub.remove()` dan guard `cancelled` | Selesai |
| Feed realtime | `useRealtimeSync` unsubscribe feed, persist, NetInfo, AppState, Zustand | Selesai |
| Pencarian RxJS | `useFoodSearch` unsubscribe pipeline saat unmount | Selesai |
| Kurir RxJS | `useCourierDispatcher` unsubscribe semua subscription saat unmount | Selesai |
| Kurir tidak aktif | Subscription dihentikan saat item tidak lagi claimed/picked_up | Selesai |
| Animasi | Skeleton `cancelAnimation`; progress/indicator mengikuti lifecycle React | Selesai |
| Performance audit | rAF dibatalkan dan PerformanceObserver disconnect saat root unmount | Selesai |
| Background WebSocket | timeout dibersihkan; socket ditutup saat selesai/error | Selesai |

## Profiling 16 ms

Runtime audit tersedia melalui `src/hooks/usePerformanceAudit.ts`:
- gap `requestAnimationFrame` >16,7 ms dicatat sebagai frame lambat;
- `PerformanceObserver` longtask dicatat jika runtime mendukung;
- cleanup dijalankan saat root unmount.

Pengukuran React Native DevTools tetap wajib dilakukan pada perangkat fisik.
Tabel hasil diisi pada `docs/PROFILING_16MS.md`.

## Optimasi render

| Teknik | Bukti |
|---|---|
| React.memo | FoodCard, FoodMarker, PressableScale, AnimatedProgress, DeliveryRow, Stat |
| useMemo | active items, impact, nearest matches |
| useCallback | claim, verify close/open, renderItem FlatList |
| Precision selectors | `selectItems`, `selectCouriers`, `selectConnection`, `selectDispatch` |
| Immutable UDF | `surplusReducer` mengembalikan state baru tanpa mutasi langsung |

## Kesimpulan P13

Implementasi audit, cleanup, dan runtime profiling telah dilengkapi. Bukti fisik 60 FPS
tetap harus diisi mahasiswa menggunakan perangkat Android dan React Native DevTools.
