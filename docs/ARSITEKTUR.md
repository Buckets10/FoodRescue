# Arsitektur FoodRescue — Penjelasan Per-Lapisan

Dokumen ini menjelaskan **kenapa** kode diorganisir begini, bukan hanya apa.
Target pembaca: anggota tim, asisten/dosen penguji, dan pengelanjut proyek.

## Prinsip utama: Separation of Concerns + Unidirectional Data Flow (UDF)

```
UI (screens/components)
        │  memanggil hook / dispatch(action)
        ▼
Hooks (logika layar)
        │  dispatch(action)
        ▼
surplusReducer (fungsi MURNI, tidak ada I/O)
        │  mengembalikan state baru (immutable)
        ▼
State (Zustand) ──selector presisi──▶ UI render ulang
```

Aturan yang dijaga ketat:

1. **Reducer 100% murni** — tidak boleh `fetch`, `Date.now()` implisit, atau
   efek samping. Konsekuensinya reducer bisa dites tanpa mock apa pun
   (lihat `__tests__/store.test.ts`, `__tests__/storeFlow.test.ts`).
2. **Immutable state** — setiap perubahan membuat objek/array baru. Ini yang
   membuat memo & selector presisi efektif mencegah render ulang sia-sia.
3. **I/O terisolasi di `services/`** — SecureStore, file system, WebSocket,
   timer. Layer UI tidak pernah menyentuh API native langsung.

## Kenapa tiap folder ada

| Folder | Isi | Kenapa dipisah |
|---|---|---|
| `types/` | Tipe domain (`FoodItem`, `CourierState`, `Verification`) | Kontrak tunggal antar lapisan; mengubah tipe = compiler menunjukkan semua titik dampak |
| `utils/` | Fungsi murni: haversine, matching, nik, impact, donation, layout, realtimeEvent | Murni → gampang dites, gampang dipakai ulang, tanpa dependensi React/native |
| `store/` | Zustand UDF: state + reducer murni + selectors | Satu sumber kebenaran; selector presisi cegah render ulang per komponen |
| `services/` | I/O: secureStorage, documentVault, offlineCache, realtime (RxJS), courierSimulator, backgroundSync | Satu-satunya tempat yang butuh mock saat testing |
| `hooks/` | Logika layar: tracking lokasi, search realtime, dispatcher kurir | Tanpa hooks, logika ini bocor ke komponen dan tak bisa dites terpisah |
| `components/` | UI presentasional (memo) | Tidak tahu store — semua lewat props → reusable & gampang di-snapshot |
| `screens/` | Rakitan UI per layar | Tipis: merender komponen + memanggil hooks |

## Alur satu donasi dari ujung ke ujung

1. **Donatur isi form** (`screens/DonateScreen`) → validasi murni
   `parseDonation` (`utils/donation.ts`) → bila valid, item dibuat.
2. `dispatch({ type: 'item/added', item })` → reducer menambah item di depan
   array (idempoten terhadap id duplikat).
3. **Penerima melihat peta** (`hooks/useSurplusBoard`): posisi GPS (atau lokasi
   fallback) + `matchNearest` (`utils/matching.ts`, Haversine) → daftar
   terurut terdekat.
4. **Klaim**: `dispatch({ type: 'item/claimed' })` → status
   `available → claimed`.
5. **Kurir**: `useCourierDispatcher` menyubscribe `courierSimulator`
   (RxJS `interval` → `courierStateAt` murni) → setiap tick
   `dispatch({ type: 'courier/updated' })`. Reducer yang memutuskan transisi
   status: fase melewati `to_recipient` → `claimed → picked_up`
   (aturan bisnis di SATU tempat, bukan di UI).
6. **Verifikasi KTP** (`components/VerifyModal`): foto → `documentVault`
   (sandbox `documentDirectory/vault`), NIK → `secureStorage` (encrypted).
   Yang masuk state hanya `maskedNik` (`utils/nik.ts` → `maskNik`).
7. `dispatch({ type: 'delivery/verified' })` → status `delivered`, entri kurir
   dihapus, verifikasi dicatat → layar dampak (`utils/impact.ts`) ikut naik.

## Keputusan teknis & alasannya

- **Zustand + UDF, bukan Redux/Context**: API minimal, selector presisi bawaan,
  reducer tetap murni seperti Redux tetapi tanpa boilerplate action creator.
- **RxJS di search & realtime**: `debounceTime → distinctUntilChanged →
  switchMap` — pola standar untuk mencegah request beruntun saat mengetik,
  dan `switchMap` otomatis membatalkan query lama. Subscription di-cleanup di
  `useEffect` return (ditenunjukkan di `useRealtimeSync`).
- **Haversine, bukan Distance Matrix API**: matching terdekat butuh jarak
  garis lurus (great-circle), bukan jarak jalan; bebas kuota & bebas API key.
- **Simulasi kurir**: feed GPS kurir asli butuh server; `courierSimulator`
  memancarkan posisi via RxJS dengan antarmuka yang SAMA dengan feed WebSocket,
  jadi mengganti simulasi → server nyata hanya menyentuh `services/realtime.ts`.
- **Keamanan KTP**: NIK asli hanya ada di SecureStore (encrypted on-device);
  state, log, dan verifikasi hanya menyimpan versi masked.

## Bagaimana testing mengikuti arsitektur ini

Karena reducer & utils murni, mayoritas tes tidak butuh mock:

| File test | Yang diuji | Butuh mock? |
|---|---|---|
| `store.test.ts`, `storeFlow.test.ts` | transisi status siklus donasi, imutabilitas | tidak |
| `haversine.test.ts` | akurasi jarak (Malang–Surabaya ≈ 78 km) | tidak |
| `matching.test.ts` | urutan, filter, radius, lerp | tidak |
| `nik.test.ts` | validasi & masking NIK | tidak |
| `donation.test.ts` | validasi form | tidak |
| `impact.test.ts` | agregasi dampak | tidak |
| `realtimeEvent.test.ts` | guard event WS invalid | tidak |
| `courierSimulator.test.ts` | fase rute & stream RxJS | tidak (tick 5 ms) |
| `FoodCard.test.tsx`, `search.test.ts` | komponen/hook | react-native |

Jalankan semua: `npm test` · `npm run typecheck` · `npm run lint`
