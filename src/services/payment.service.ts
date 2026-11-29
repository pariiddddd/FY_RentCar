import { prisma } from "@/lib/prisma"
import { paymentRepository } from "@/repositories/payment.repository"
import { StatusPemesanan, StatusPembayaran, Peran } from "@prisma/client"

export const paymentService = {
  async submitPayment(data: {
    bookingId: string
    userId: string
    method: string
    proofUrl?: string
    userRole: Peran
  }) {
    const booking = await prisma.pemesanan.findUnique({
      where: { id: data.bookingId },
    })

    if (!booking) {
      throw new Error("Pemesanan tidak ditemukan.")
    }

    if (data.userRole === Peran.PELANGGAN && booking.penggunaId !== data.userId) {
      throw new Error("Akses tidak diizinkan.")
    }

    if (booking.status !== StatusPemesanan.DIKONFIRMASI) {
      throw new Error("Pembayaran hanya dapat diajukan jika pemesanan sudah Dikonfirmasi oleh admin.")
    }

    if (booking.statusPembayaran === StatusPembayaran.LUNAS) {
      throw new Error("Pemesanan ini sudah lunas.")
    }

    const randomSuffix = Math.random().toString().slice(2, 6)
    const reference = `PAY-${new Date().getFullYear()}-${randomSuffix}`

    return prisma.$transaction(async (tx) => {
      const payment = await tx.pembayaran.create({
        data: {
          kodeReferensi: reference,
          pemesananId: booking.id,
          jumlah: booking.totalBiaya,
          metode: data.method,
          buktiPembayaran: data.proofUrl || null,
          status: StatusPembayaran.MENUNGGU_VERIFIKASI,
        },
      })

      await tx.pemesanan.update({
        where: { id: booking.id },
        data: {
          statusPembayaran: StatusPembayaran.MENUNGGU_VERIFIKASI,
        },
      })

      await tx.notifikasi.create({
        data: {
          penggunaId: booking.penggunaId,
          judul: "Pembayaran diajukan",
          pesan: `Pembayaran ${reference} untuk booking ${booking.kodeReferensi} sedang menunggu verifikasi admin.`,
        },
      })

      return payment
    })
  },

  async getPaymentsByUser(userId: string) {
    return paymentRepository.findByUserId(userId)
  },

  async getAllAdmin(filter?: { status?: StatusPembayaran }) {
    return paymentRepository.findAllAdmin(filter)
  },

  async approvePayment(id: string) {
    return paymentRepository.approvePayment(id)
  },

  async rejectPayment(id: string, reason: string) {
    return paymentRepository.rejectPayment(id, reason)
  },
}

