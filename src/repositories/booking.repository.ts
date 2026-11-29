import { prisma } from "@/lib/prisma"
import { StatusPemesanan, StatusPembayaran, StatusPerawatan } from "@prisma/client"

export const bookingRepository = {
  async findOverlapping(vehicleId: string, start: Date, end: Date, excludeBookingId?: string) {
    // 1. Confirmed or Active booking overlap
    const bookingOverlap = await prisma.pemesanan.findFirst({
      where: {
        mobilId: vehicleId,
        id: excludeBookingId ? { not: excludeBookingId } : undefined,
        status: { in: [StatusPemesanan.DIKONFIRMASI, StatusPemesanan.SEDANG_DISEWA] },
        tanggalMulai: { lt: end },
        tanggalSelesai: { gt: start },
      },
    })

    if (bookingOverlap) return { hasOverlap: true, reason: "booking", record: bookingOverlap }

    // 2. Maintenance overlap
    const maintenanceOverlap = await prisma.perawatan.findFirst({
      where: {
        mobilId: vehicleId,
        status: { in: [StatusPerawatan.DIJADWALKAN, StatusPerawatan.DALAM_PERAWATAN] },
        tanggalMulai: { lt: end },
        tanggalSelesai: { gt: start },
      },
    })

    if (maintenanceOverlap) return { hasOverlap: true, reason: "maintenance", record: maintenanceOverlap }

    return { hasOverlap: false }
  },

  async create(data: {
    kodeReferensi: string
    penggunaId: string
    pelangganId?: string
    mobilId: string
    tanggalMulai: Date
    tanggalSelesai: Date
    lokasi: string
    jumlahHari: number
    tarifHarian: number
    biayaLayanan: number
    totalBiaya: number
    catatan?: string
    namaPenyewa: string
    emailPenyewa: string
    teleponPenyewa: string
    alamatPenyewa: string
  }) {
    return prisma.$transaction(async (tx) => {
      // Re-verify no overlap inside transaction
      const overlap = await tx.pemesanan.findFirst({
        where: {
          mobilId: data.mobilId,
          status: { in: [StatusPemesanan.DIKONFIRMASI, StatusPemesanan.SEDANG_DISEWA] },
          tanggalMulai: { lt: data.tanggalSelesai },
          tanggalSelesai: { gt: data.tanggalMulai },
        },
      })

      if (overlap) {
        throw new Error("Kendaraan sudah dipesan pada rentang jadwal tersebut.")
      }

      const booking = await tx.pemesanan.create({
        data: {
          ...data,
          status: StatusPemesanan.MENUNGGU_KONFIRMASI,
          statusPembayaran: StatusPembayaran.BELUM_DIBAYAR,
        },
        include: { mobil: true },
      })

      // Create notification
      await tx.notifikasi.create({
        data: {
          penggunaId: data.penggunaId,
          judul: "Pemesanan berhasil dibuat",
          pesan: `${booking.kodeReferensi} sedang menunggu konfirmasi admin.`,
        },
      })

      return booking
    })
  },

  async findById(id: string) {
    return prisma.pemesanan.findUnique({
      where: { id },
      include: {
        mobil: true,
        pengguna: true,
        pembayaran: true,
        pengambilan: true,
        pengembalian: true,
      },
    })
  },

  async findByUserId(userId: string) {
    return prisma.pemesanan.findMany({
      where: { penggunaId: userId },
      include: { mobil: true, pembayaran: true },
      orderBy: { dibuatPada: "desc" },
    })
  },
}

