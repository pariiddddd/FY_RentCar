# Progress Proyek FY Rent Car

## Status Tahap 2: SELESAI (Delivery Gate: PASS)
- Alur booking 4 langkah di `/booking/[vehicleId]` aktif dengan validasi jadwal tumpang-tindih & estimasi biaya.
- Area `/account/*` selesai: overview (4 statistik), bookings, history, payments, profile, dan notifikasi.
- Modal detail pemesanan, pembatalan pelanggan (hanya status pending), pengajuan bukti transfer pembayaran aktif.
- API Route Handlers: `/api/bookings`, `/api/bookings/[id]`, `/api/payments`, `/api/profile`, `/api/notifications`.
- Seluruh 10/10 tes (unit, integrasi transisi status, hak akses peran) lulus. Build Next.js 100% sukses.

## File Penting Dibuat (Tahap 2)
- `src/components/booking/BookingWizard.tsx`, `src/app/booking/[vehicleId]/page.tsx`
- `src/components/account/*` (Sidebar, Top, StatCard, Table, DetailModal, PaymentModal, Profile, Notifications)
- `src/app/account/*` (layout, overview, bookings, history, payments, profile, notifications)
- `src/services/payment.service.ts`, `src/services/notification.service.ts`
- `src/repositories/payment.repository.ts`, `src/repositories/notification.repository.ts`
- `src/app/api/bookings/*`, `src/app/api/payments/*`, `src/app/api/profile/*`, `src/app/api/notifications/*`
- `tests/stage2.test.ts`

## Perintah Menjalankan
- DB: `docker compose up -d` (atau jalankan PostgreSQL di localhost:5432)
- Dev server: `npm run dev` | Tes: `npm test` | Build: `npm run build`

## Desain Editorial Luxury Halaman Depan & 6 Kategori Armada
- Halaman depan (`app/page.tsx`) & Grid Armada diperbarui menjadi 6 kategori edge-to-edge (3 kolom desktop, 2 kolom tablet, 1 kolom mobile).
- 6 Kategori resmi: City Car & LCGC, Hatchback, MPV, SUV & Crossover, Minibus & Commuter, Mewah & Sedan.
- Migrasi `20261126121037_ganti_kategori` diterapkan, seed 16 mobil contoh aktif dengan harga & spesifikasi realistis.
- Rute `/mobil` dan filter `/catalog` sinkron mendukung filter slug dan nama kategori baru. Build & tes lulus 100%.
- Gambar kategori di `public/images/`: `kategori-city-car-lcgc.jpg`, `kategori-hatchback.jpg`, `kategori-mpv.jpg`, `kategori-suv-crossover.jpg`, `kategori-minibus-commuter.jpg`, `kategori-mewah-sedan.jpg`.
