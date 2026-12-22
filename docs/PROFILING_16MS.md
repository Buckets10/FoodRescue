# Profiling 16 ms / 60 FPS

`usePerformanceAudit` mengamati `longtask` dan mencatat commit yang melewati 16 ms.
Observer dibersihkan saat root unmount. Nilai ini tetap harus dikonfirmasi pada perangkat
fisik menggunakan React Native DevTools.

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
- Screenshot Profiler, log `Long task terdeteksi`, dan tabel hasil harus dilampirkan
  pada laporan presentasi.
