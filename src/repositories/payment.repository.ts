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
}

