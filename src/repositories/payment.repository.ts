import { prisma } from "@/lib/prisma"
import { StatusPembayaran } from "@prisma/client"

export const paymentRepository = {
  async create(data: {
    kodeReferensi: string
    pemesananId: string
    jumlah: number
    metode: string
    buktiPembayaran?: string
    status?: StatusPembayaran
  }) {
    return prisma.pembayaran.create({
      data: {
        kodeReferensi: data.kodeReferensi,
        pemesananId: data.pemesananId,
        jumlah: data.jumlah,
        metode: data.metode,
        buktiPembayaran: data.buktiPembayaran,
        status: data.status || StatusPembayaran.MENUNGGU_VERIFIKASI,
      },
      include: {
        pemesanan: {
          include: {
            mobil: true,
            pengguna: true,
          },
        },
      },
    })
  },

  async findById(id: string) {
    return prisma.pembayaran.findUnique({
      where: { id },
      include: {
        pemesanan: {
          include: {
            mobil: true,
            pengguna: true,
          },
        },
      },
    })
  },

  async findByUserId(userId: string) {
    return prisma.pembayaran.findMany({
      where: {
        pemesanan: {
          penggunaId: userId,
        },
      },
      include: {
        pemesanan: {
          include: {
            mobil: true,
          },
        },
      },
      orderBy: {
        dibuatPada: "desc",
      },
    })
  },

  async updateStatus(id: string, status: StatusPembayaran, tanggalVerifikasi?: Date) {
    return prisma.pembayaran.update({
      where: { id },
      data: {
        status,
        tanggalVerifikasi,
      },
    })
  },

  async findAllAdmin(filter?: { status?: StatusPembayaran }) {
    return prisma.pembayaran.findMany({
      where: filter?.status ? { status: filter.status } : undefined,
      include: {
        pemesanan: {
          include: {
            mobil: true,
            pengguna: true,
          },
        },
      },
      orderBy: { dibuatPada: "desc" },
    })
  },

  async approvePayment(paymentId: string) {
    return prisma.$transaction(async (tx) => {
      const payment = await tx.pembayaran.findUnique({
        where: { id: paymentId },
        include: { pemesanan: true },
      })

      if (!payment) {
        throw new Error("Data pembayaran tidak ditemukan.")
      }

      if (payment.status !== StatusPembayaran.MENUNGGU_VERIFIKASI) {
        throw new Error(
          `Hanya pembayaran berstatus Menunggu Verifikasi yang dapat disetujui (status saat ini: ${payment.status}).`
        )
      }

      const updatedPayment = await tx.pembayaran.update({
        where: { id: paymentId },
        data: {
          status: StatusPembayaran.LUNAS,
          tanggalVerifikasi: new Date(),
        },
        include: {
          pemesanan: {
            include: { mobil: true },
          },
        },
      })

      await tx.pemesanan.update({
        where: { id: payment.pemesananId },
        data: {
          statusPembayaran: StatusPembayaran.LUNAS,
        },
      })

      await tx.notifikasi.create({
        data: {
          penggunaId: payment.pemesanan.penggunaId,
          judul: "Pembayaran Diterima & Lunas",
          pesan: `Pembayaran ${payment.kodeReferensi} sebesar ${payment.jumlah} untuk pesanan ${payment.pemesanan.kodeReferensi} telah diverifikasi dan lunas.`,
        },
      })

      return updatedPayment
    })
  },

  async rejectPayment(paymentId: string, reason: string) {
    if (!reason || reason.trim().length === 0) {
      throw new Error("Alasan penolakan pembayaran wajib diisi.")
    }

    return prisma.$transaction(async (tx) => {
      const payment = await tx.pembayaran.findUnique({
        where: { id: paymentId },
        include: { pemesanan: true },
      })

      if (!payment) {
        throw new Error("Data pembayaran tidak ditemukan.")
      }

      if (payment.status !== StatusPembayaran.MENUNGGU_VERIFIKASI) {
        throw new Error(
          `Hanya pembayaran berstatus Menunggu Verifikasi yang dapat ditolak (status saat ini: ${payment.status}).`
        )
      }

      const updatedPayment = await tx.pembayaran.update({
        where: { id: paymentId },
        data: {
          status: StatusPembayaran.DITOLAK,
          tanggalVerifikasi: new Date(),
        },
        include: {
          pemesanan: {
            include: { mobil: true },
          },
        },
      })

      await tx.pemesanan.update({
        where: { id: payment.pemesananId },
        data: {
          statusPembayaran: StatusPembayaran.DITOLAK,
          catatan: payment.pemesanan.catatan
            ? `${payment.pemesanan.catatan} | Alasan tolak bayar: ${reason.trim()}`
            : `Alasan tolak bayar: ${reason.trim()}`,
        },
      })

      await tx.notifikasi.create({
        data: {
          penggunaId: payment.pemesanan.penggunaId,
          judul: "Pembayaran Ditolak",
          pesan: `Pembayaran ${payment.kodeReferensi} untuk pesanan ${payment.pemesanan.kodeReferensi} ditolak. Alasan: ${reason.trim()}. Silakan unggah bukti transfer yang valid.`,
        },
      })

      return updatedPayment
    })
  },
}

