import { prisma } from "@/lib/prisma"
import { StatusPemesanan } from "@prisma/client"

export const rentalRepository = {
  async getActiveRentalBookings() {
    return prisma.pemesanan.findMany({
      where: {
        status: { in: [StatusPemesanan.DIKONFIRMASI, StatusPemesanan.SEDANG_DISEWA, StatusPemesanan.SELESAI] },
      },
      include: {
        mobil: true,
        pengguna: true,
        pengambilan: true,
        pengembalian: true,
      },
      orderBy: { dibuatPada: "desc" },
    })
  },

  async recordPickup(data: {
    bookingId: string
    waktuAmbil?: Date
    kondisiAmbil: string
  }) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.pemesanan.findUnique({
        where: { id: data.bookingId },
        include: { pengambilan: true, mobil: true },
      })

      if (!booking) {
        throw new Error("Pesanan tidak ditemukan.")
      }

      if (booking.status !== StatusPemesanan.DIKONFIRMASI) {
        throw new Error(
          `Transisi tidak sah: Pengambilan hanya dapat dicatat untuk pesanan berstatus Dikonfirmasi (status saat ini: ${booking.status}).`
        )
      }

      if (booking.pengambilan) {
        throw new Error("Pengambilan kendaraan sudah pernah dicatat sebelumnya.")
      }

      const pickupTime = data.waktuAmbil || new Date()

      const pengambilan = await tx.pengambilan.create({
        data: {
          pemesananId: booking.id,
          waktuAmbil: pickupTime,
          kondisiAmbil: data.kondisiAmbil.trim(),
        },
      })

      const updatedBooking = await tx.pemesanan.update({
        where: { id: booking.id },
        data: {
          status: StatusPemesanan.SEDANG_DISEWA,
        },
      })

      await tx.notifikasi.create({
        data: {
          penggunaId: booking.penggunaId,
          judul: "Kendaraan Telah Diambil",
          pesan: `Unit ${booking.mobil.merk} ${booking.mobil.model} (${booking.mobil.nomorPlat}) telah diserahterimakan. Selamat berkendara!`,
        },
      })

      return { pengambilan, booking: updatedBooking }
    })
  },

  async recordReturn(data: {
    bookingId: string
    waktuKembali?: Date
    kondisiKembali: string
    dendaKeterlambatan?: number
  }) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.pemesanan.findUnique({
        where: { id: data.bookingId },
        include: { pengembalian: true, mobil: true },
      })

      if (!booking) {
        throw new Error("Pesanan tidak ditemukan.")
      }

      if (booking.status !== StatusPemesanan.SEDANG_DISEWA) {
        throw new Error(
          `Transisi tidak sah: Pengembalian hanya dapat dicatat untuk pesanan berstatus Sedang Disewa (status saat ini: ${booking.status}).`
        )
      }

      if (booking.pengembalian) {
        throw new Error("Pengembalian kendaraan sudah pernah dicatat sebelumnya.")
      }

      const returnTime = data.waktuKembali || new Date()
      let denda = data.dendaKeterlambatan || 0

      // Jika denda belum diisi manual, hitung otomatis berdasarkan tarif per jam dari pengaturan
      if (denda === 0 && returnTime > booking.tanggalSelesai) {
        const diffHours = Math.ceil(
          (returnTime.getTime() - booking.tanggalSelesai.getTime()) / (1000 * 60 * 60)
        )
        if (diffHours > 0) {
          const setting = await tx.pengaturan.findUnique({
            where: { kunci: "tarif_denda_per_jam" },
          })
          const ratePerHour = setting ? Number(setting.nilai) || 50000 : 50000
          denda = diffHours * ratePerHour
        }
      }

      const pengembalian = await tx.pengembalian.create({
        data: {
          pemesananId: booking.id,
          waktuKembali: returnTime,
          kondisiKembali: data.kondisiKembali.trim(),
          dendaKeterlambatan: denda,
        },
      })

      const updatedBooking = await tx.pemesanan.update({
        where: { id: booking.id },
        data: {
          status: StatusPemesanan.SELESAI,
        },
      })

      await tx.notifikasi.create({
        data: {
          penggunaId: booking.penggunaId,
          judul: "Pengembalian Selesai",
          pesan: `Penyewaan ${booking.mobil.merk} ${booking.mobil.model} telah selesai. Terima kasih telah mempercayai FY Rent Car.`,
        },
      })

      return { pengembalian, booking: updatedBooking }
    })
  },
}
