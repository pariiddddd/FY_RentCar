-- CreateExtension
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- CreateEnum
CREATE TYPE "Peran" AS ENUM ('PELANGGAN', 'ADMIN', 'PEMILIK');

-- CreateEnum
CREATE TYPE "StatusPemesanan" AS ENUM ('MENUNGGU_KONFIRMASI', 'DIKONFIRMASI', 'DITOLAK', 'DIBATALKAN', 'SEDANG_DISEWA', 'SELESAI');

-- CreateEnum
CREATE TYPE "StatusPembayaran" AS ENUM ('BELUM_DIBAYAR', 'MENUNGGU_VERIFIKASI', 'LUNAS', 'DITOLAK');

-- CreateEnum
CREATE TYPE "Transmisi" AS ENUM ('Otomatis', 'Manual');

-- CreateEnum
CREATE TYPE "StatusPerawatan" AS ENUM ('DIJADWALKAN', 'DALAM_PERAWATAN', 'SELESAI');

-- CreateTable
CREATE TABLE "pengguna" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "kataSandi" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "nomorTelepon" TEXT,
    "alamat" TEXT,
    "peran" "Peran" NOT NULL DEFAULT 'PELANGGAN',
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diperbaruiPada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pengguna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pelanggan" (
    "id" TEXT NOT NULL,
    "penggunaId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "nomorTelepon" TEXT NOT NULL,
    "alamat" TEXT NOT NULL,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diperbaruiPada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pelanggan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mobil" (
    "id" TEXT NOT NULL,
    "merk" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "tarifHarian" INTEGER NOT NULL,
    "transmisi" "Transmisi" NOT NULL DEFAULT 'Otomatis',
    "kapasitasKursi" INTEGER NOT NULL,
    "bahanBakar" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "nomorPlat" TEXT NOT NULL,
    "gambarUtama" TEXT NOT NULL,
    "galeri" TEXT[],
    "deskripsi" TEXT NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "popularitas" INTEGER NOT NULL DEFAULT 0,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diperbaruiPada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mobil_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pemesanan" (
    "id" TEXT NOT NULL,
    "kodeReferensi" TEXT NOT NULL,
    "penggunaId" TEXT NOT NULL,
    "pelangganId" TEXT,
    "mobilId" TEXT NOT NULL,
    "tanggalMulai" TIMESTAMP(3) NOT NULL,
    "tanggalSelesai" TIMESTAMP(3) NOT NULL,
    "lokasi" TEXT NOT NULL,
    "jumlahHari" INTEGER NOT NULL,
    "tarifHarian" INTEGER NOT NULL,
    "biayaLayanan" INTEGER NOT NULL DEFAULT 0,
    "totalBiaya" INTEGER NOT NULL,
    "status" "StatusPemesanan" NOT NULL DEFAULT 'MENUNGGU_KONFIRMASI',
    "statusPembayaran" "StatusPembayaran" NOT NULL DEFAULT 'BELUM_DIBAYAR',
    "catatan" TEXT,
    "namaPenyewa" TEXT NOT NULL,
    "emailPenyewa" TEXT NOT NULL,
    "teleponPenyewa" TEXT NOT NULL,
    "alamatPenyewa" TEXT NOT NULL,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diperbaruiPada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pemesanan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pembayaran" (
    "id" TEXT NOT NULL,
    "kodeReferensi" TEXT NOT NULL,
    "pemesananId" TEXT NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "metode" TEXT NOT NULL,
    "status" "StatusPembayaran" NOT NULL DEFAULT 'MENUNGGU_VERIFIKASI',
    "buktiPembayaran" TEXT,
    "tanggalBayar" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "tanggalVerifikasi" TIMESTAMP(3),
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pembayaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pengambilan" (
    "id" TEXT NOT NULL,
    "pemesananId" TEXT NOT NULL,
    "waktuAmbil" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "kondisiAmbil" TEXT NOT NULL,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pengambilan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pengembalian" (
    "id" TEXT NOT NULL,
    "pemesananId" TEXT NOT NULL,
    "waktuKembali" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "kondisiKembali" TEXT NOT NULL,
    "dendaKeterlambatan" INTEGER NOT NULL DEFAULT 0,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pengembalian_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "perawatan" (
    "id" TEXT NOT NULL,
    "mobilId" TEXT NOT NULL,
    "tanggalMulai" TIMESTAMP(3) NOT NULL,
    "tanggalSelesai" TIMESTAMP(3) NOT NULL,
    "jenisPerawatan" TEXT NOT NULL,
    "biaya" INTEGER NOT NULL DEFAULT 0,
    "status" "StatusPerawatan" NOT NULL DEFAULT 'DIJADWALKAN',
    "catatan" TEXT,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "perawatan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifikasi" (
    "id" TEXT NOT NULL,
    "penggunaId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "pesan" TEXT NOT NULL,
    "sudahDibaca" BOOLEAN NOT NULL DEFAULT false,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifikasi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pengaturan" (
    "id" TEXT NOT NULL,
    "kunci" TEXT NOT NULL,
    "nilai" TEXT NOT NULL,

    CONSTRAINT "pengaturan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pengguna_email_key" ON "pengguna"("email");

-- CreateIndex
CREATE UNIQUE INDEX "pelanggan_penggunaId_key" ON "pelanggan"("penggunaId");

-- CreateIndex
CREATE UNIQUE INDEX "mobil_nomorPlat_key" ON "mobil"("nomorPlat");

-- CreateIndex
CREATE UNIQUE INDEX "pemesanan_kodeReferensi_key" ON "pemesanan"("kodeReferensi");

-- CreateIndex
CREATE INDEX "pemesanan_mobilId_idx" ON "pemesanan"("mobilId");

-- CreateIndex
CREATE INDEX "pemesanan_penggunaId_idx" ON "pemesanan"("penggunaId");

-- CreateIndex
CREATE INDEX "pemesanan_status_idx" ON "pemesanan"("status");

-- CreateIndex
CREATE UNIQUE INDEX "pembayaran_kodeReferensi_key" ON "pembayaran"("kodeReferensi");

-- CreateIndex
CREATE INDEX "pembayaran_pemesananId_idx" ON "pembayaran"("pemesananId");

-- CreateIndex
CREATE UNIQUE INDEX "pengambilan_pemesananId_key" ON "pengambilan"("pemesananId");

-- CreateIndex
CREATE UNIQUE INDEX "pengembalian_pemesananId_key" ON "pengembalian"("pemesananId");

-- CreateIndex
CREATE INDEX "perawatan_mobilId_idx" ON "perawatan"("mobilId");

-- CreateIndex
CREATE INDEX "notifikasi_penggunaId_idx" ON "notifikasi"("penggunaId");

-- CreateIndex
CREATE UNIQUE INDEX "pengaturan_kunci_key" ON "pengaturan"("kunci");

-- AddForeignKey
ALTER TABLE "pelanggan" ADD CONSTRAINT "pelanggan_penggunaId_fkey" FOREIGN KEY ("penggunaId") REFERENCES "pengguna"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pemesanan" ADD CONSTRAINT "pemesanan_penggunaId_fkey" FOREIGN KEY ("penggunaId") REFERENCES "pengguna"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pemesanan" ADD CONSTRAINT "pemesanan_pelangganId_fkey" FOREIGN KEY ("pelangganId") REFERENCES "pelanggan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pemesanan" ADD CONSTRAINT "pemesanan_mobilId_fkey" FOREIGN KEY ("mobilId") REFERENCES "mobil"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_pemesananId_fkey" FOREIGN KEY ("pemesananId") REFERENCES "pemesanan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pengambilan" ADD CONSTRAINT "pengambilan_pemesananId_fkey" FOREIGN KEY ("pemesananId") REFERENCES "pemesanan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pengembalian" ADD CONSTRAINT "pengembalian_pemesananId_fkey" FOREIGN KEY ("pemesananId") REFERENCES "pemesanan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "perawatan" ADD CONSTRAINT "perawatan_mobilId_fkey" FOREIGN KEY ("mobilId") REFERENCES "mobil"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifikasi" ADD CONSTRAINT "notifikasi_penggunaId_fkey" FOREIGN KEY ("penggunaId") REFERENCES "pengguna"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Exclusion constraint against double booking
ALTER TABLE "pemesanan" ADD CONSTRAINT "no_overlapping_confirmed_or_active_bookings"
EXCLUDE USING gist (
  "mobilId" WITH =,
  tsrange("tanggalMulai", "tanggalSelesai", '[)') WITH &&
)
WHERE (status IN ('DIKONFIRMASI', 'SEDANG_DISEWA'));
