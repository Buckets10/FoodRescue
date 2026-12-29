# Profiling 16 ms / 60 FPS

`usePerformanceAudit` mengamati dua sumber **khusus di mode pengembangan (`__DEV__`)** dan
otomatis berhenti saat aplikasi tidak dalam state `active` (`AppState`):
- `requestAnimationFrame` untuk mendeteksi gap frame >16,7 ms.
- `PerformanceObserver({ entryTypes: ['longtask'] })` jika runtime mendukungnya.

Observer, listener `AppState`, dan frame loop dibersihkan saat root unmount. Nilai ini
tetap harus dikonfirmasi pada perangkat fisik menggunakan React Native DevTools.

## Persiapan
1. Pasang APK preview atau development build pada perangkat Android fisik.
2. Aktifkan USB debugging dan jalankan Metro.
3. Buka menu pengembang (`shake`) lalu pilih **Open React Native DevTools**.
4. Gunakan tab **Performance** dan/atau **React Profiler**.

## Skenario wajib
| Skenario | Langkah | Target |
|---|---|---|
| Pencarian | Ketik nama makanan berturut-turut | Tidak ada commit >16 ms; debounce tetap aktif |
| Kurir | Biarkan posisi kurir bergerak di peta | Tidak ada frame drop / long task |
| Rotasi | Putar layar portrait ↔ landscape | Layout berubah tanpa freeze |
| Pindah tab | Buka keempat tab berulang kali | Tidak ada commit >16 ms |

## Log runtime otomatis
- Console `Frame >16.7 ms terdeteksi` berarti gap antar callback frame melebihi target 60 FPS.
- Console `Long task terdeteksi` berarti runtime melaporkan task JavaScript >16,7 ms.
- Tidak ada pesan tidak berarti aplikasi pasti 60 FPS; gunakan React Native DevTools untuk
  mengukur commit/React Profiler secara fisik.

## Catatan hasil
Isi tabel berikut dari pengukuran nyata:

| Skenario | Commit terlama (ms) | Long task | Catatan |
|---|---|---|---|
| Pencarian | | | |
| Kurir | | | |
| Rotasi | | | |
| Pindah tab | | | |

## Interpretasi
- Target 60 FPS adalah sekitar 16,7 ms per frame.
- Commit >16 ms bukan otomatis kegagalan jika hanya sekali, tetapi pola berulang
  menunjukkan UI freeze atau render berlebihan.
- Screenshot Profiler, log `Frame >16.7 ms terdeteksi`, log `Long task terdeteksi`,
  dan tabel hasil harus dilampirkan
  pada laporan presentasi.
