import { describe, it, expect, beforeAll } from "vitest"
import { bookingService, allowedBookingTransitions } from "../src/services/booking.service"
import { paymentService } from "../src/services/payment.service"
import { prisma } from "../src/lib/prisma"
import { StatusPemesanan, StatusPembayaran, Peran } from "@prisma/client"

describe("Tahap 2 Unit & Integration Tests", () => {
  let customerUser: any
  let otherCustomerUser: any
  let testVehicle: any

  beforeAll(async () => {
    customerUser = await prisma.pengguna.findUnique({
      where: { email: "pelanggan@fyrentcar.id" },
    })
    otherCustomerUser = await prisma.pengguna.findUnique({
      where: { email: "rina@email.id" },
    })
    testVehicle = await prisma.mobil.findFirst({
      where: { aktif: true },
    })
  })

  describe("Tes Transisi Status Pemesanan", () => {
    it("mematuhi diagram alur transisi status yang sah", () => {
      // Menunggu Konfirmasi -> Dikonfirmasi, Ditolak, Dibatalkan
      expect(allowedBookingTransitions[StatusPemesanan.MENUNGGU_KONFIRMASI]).toEqual([
        StatusPemesanan.DIKONFIRMASI,
        StatusPemesanan.DITOLAK,
        StatusPemesanan.DIBATALKAN,
      ])

      // Dikonfirmasi -> Dibatalkan, Sedang Disewa
      expect(allowedBookingTransitions[StatusPemesanan.DIKONFIRMASI]).toEqual([
        StatusPemesanan.DIBATALKAN,
        StatusPemesanan.SEDANG_DISEWA,
      ])

      // Sedang Disewa -> Selesai
      expect(allowedBookingTransitions[StatusPemesanan.SEDANG_DISEWA]).toEqual([
        StatusPemesanan.SELESAI,
      ])

      // Status akhir tidak memiliki transisi lanjutan
      expect(allowedBookingTransitions[StatusPemesanan.SELESAI]).toEqual([])
      expect(allowedBookingTransitions[StatusPemesanan.DITOLAK]).toEqual([])
      expect(allowedBookingTransitions[StatusPemesanan.DIBATALKAN]).toEqual([])
    })
  })

  describe("Tes Hak Akses Peran Pelanggan", () => {
    it("menolak jika pelanggan mencoba membatalkan pemesanan milik orang lain", async () => {
      // Create a temporary booking owned by customerUser
      const start = new Date(Date.now() + 30 * 86400000)
      const end = new Date(Date.now() + 32 * 86400000)

      const booking = await bookingService.createBooking({
        userId: customerUser.id,
        vehicleId: testVehicle.id,
        pickupAt: start,
        returnAt: end,
        location: "Cabang Kota Padang",
        customerName: customerUser.nama,
        customerEmail: customerUser.email,
        customerPhone: "08123456789",
        address: "Jl. Sudirman No. 12",
      })

      // otherCustomerUser tries to cancel customerUser's booking
      await expect(
        bookingService.updateBookingStatus(
          booking.id,
          StatusPemesanan.DIBATALKAN,
          Peran.PELANGGAN,
          otherCustomerUser.id,
        ),
      ).rejects.toThrow("Akses tidak diizinkan.")

      // Clean up
      await prisma.notifikasi.deleteMany({ where: { penggunaId: customerUser.id } })
      await prisma.pemesanan.delete({ where: { id: booking.id } })
    })

    it("menolak jika pelanggan mencoba mengubah status ke selain DIBATALKAN", async () => {
      const start = new Date(Date.now() + 35 * 86400000)
      const end = new Date(Date.now() + 37 * 86400000)

      const booking = await bookingService.createBooking({
        userId: customerUser.id,
        vehicleId: testVehicle.id,
        pickupAt: start,
        returnAt: end,
        location: "Cabang Kota Padang",
        customerName: customerUser.nama,
        customerEmail: customerUser.email,
        customerPhone: "08123456789",
        address: "Jl. Sudirman No. 12",
      })

      // Customer tries to approve own booking
      await expect(
        bookingService.updateBookingStatus(
          booking.id,
          StatusPemesanan.DIKONFIRMASI,
          Peran.PELANGGAN,
          customerUser.id,
        ),
      ).rejects.toThrow("Pelanggan hanya dapat membatalkan pemesanan.")

      // Clean up
      await prisma.notifikasi.deleteMany({ where: { penggunaId: customerUser.id } })
      await prisma.pemesanan.delete({ where: { id: booking.id } })
    })

    it("mengizinkan pelanggan membatalkan pemesanannya sendiri saat MENUNGGU_KONFIRMASI", async () => {
      const start = new Date(Date.now() + 40 * 86400000)
      const end = new Date(Date.now() + 42 * 86400000)

      const booking = await bookingService.createBooking({
        userId: customerUser.id,
        vehicleId: testVehicle.id,
        pickupAt: start,
        returnAt: end,
        location: "Cabang Kota Padang",
        customerName: customerUser.nama,
        customerEmail: customerUser.email,
        customerPhone: "08123456789",
        address: "Jl. Sudirman No. 12",
      })

      const cancelled = await bookingService.updateBookingStatus(
        booking.id,
        StatusPemesanan.DIBATALKAN,
        Peran.PELANGGAN,
        customerUser.id,
      )

      expect(cancelled.status).toBe(StatusPemesanan.DIBATALKAN)

      // Clean up
      await prisma.notifikasi.deleteMany({ where: { penggunaId: customerUser.id } })
      await prisma.pemesanan.delete({ where: { id: booking.id } })
    })
  })

  describe("Tes Aturan Pengajuan Pembayaran", () => {
    it("menolak pengajuan pembayaran jika status pemesanan belum DIKONFIRMASI", async () => {
      const start = new Date(Date.now() + 45 * 86400000)
      const end = new Date(Date.now() + 47 * 86400000)

      const booking = await bookingService.createBooking({
        userId: customerUser.id,
        vehicleId: testVehicle.id,
        pickupAt: start,
        returnAt: end,
        location: "Cabang Kota Padang",
        customerName: customerUser.nama,
        customerEmail: customerUser.email,
        customerPhone: "08123456789",
        address: "Jl. Sudirman No. 12",
      })

      // Booking status is MENUNGGU_KONFIRMASI -> submitPayment should fail
      await expect(
        paymentService.submitPayment({
          bookingId: booking.id,
          userId: customerUser.id,
          method: "Transfer BCA",
          userRole: Peran.PELANGGAN,
        }),
      ).rejects.toThrow("Pembayaran hanya dapat diajukan jika pemesanan sudah Dikonfirmasi oleh admin.")

      // Clean up
      await prisma.notifikasi.deleteMany({ where: { penggunaId: customerUser.id } })
      await prisma.pemesanan.delete({ where: { id: booking.id } })
    })

    it("berhasil mengajukan pembayaran saat status pemesanan DIKONFIRMASI", async () => {
      const start = new Date(Date.now() + 50 * 86400000)
      const end = new Date(Date.now() + 52 * 86400000)

      const booking = await bookingService.createBooking({
        userId: customerUser.id,
        vehicleId: testVehicle.id,
        pickupAt: start,
        returnAt: end,
        location: "Cabang Kota Padang",
        customerName: customerUser.nama,
        customerEmail: customerUser.email,
        customerPhone: "08123456789",
        address: "Jl. Sudirman No. 12",
      })

      // Simulate admin confirmation
      await prisma.pemesanan.update({
        where: { id: booking.id },
        data: { status: StatusPemesanan.DIKONFIRMASI },
      })

      const payment = await paymentService.submitPayment({
        bookingId: booking.id,
        userId: customerUser.id,
        method: "Transfer BCA",
        proofUrl: "bukti-transfer-test.jpg",
        userRole: Peran.PELANGGAN,
      })

      expect(payment.status).toBe(StatusPembayaran.MENUNGGU_VERIFIKASI)
      expect(payment.buktiPembayaran).toBe("bukti-transfer-test.jpg")

      const updatedBooking = await prisma.pemesanan.findUnique({
        where: { id: booking.id },
      })
      expect(updatedBooking?.statusPembayaran).toBe(StatusPembayaran.MENUNGGU_VERIFIKASI)

      // Clean up
      await prisma.pembayaran.deleteMany({ where: { pemesananId: booking.id } })
      await prisma.notifikasi.deleteMany({ where: { penggunaId: customerUser.id } })
      await prisma.pemesanan.delete({ where: { id: booking.id } })
    })
  })
})

