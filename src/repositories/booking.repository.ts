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

  async findAllAdmin(filter?: { status?: StatusPemesanan; search?: string }) {
    const where: any = {}

    if (filter?.status) {
      where.status = filter.status
    }

    if (filter?.search) {
      const q = filter.search
      where.OR = [
        { kodeReferensi: { contains: q, mode: "insensitive" } },
        { namaPenyewa: { contains: q, mode: "insensitive" } },
        { emailPenyewa: { contains: q, mode: "insensitive" } },
        { teleponPenyewa: { contains: q, mode: "insensitive" } },
        { mobil: { merk: { contains: q, mode: "insensitive" } } },
        { mobil: { model: { contains: q, mode: "insensitive" } } },
        { mobil: { nomorPlat: { contains: q, mode: "insensitive" } } },
      ]
    }

    return prisma.pemesanan.findMany({
      where,
      include: {
        mobil: true,
        pengguna: { select: { id: true, nama: true, email: true, nomorTelepon: true } },
        pembayaran: true,
        pengambilan: true,
        pengembalian: true,
      },
      orderBy: { dibuatPada: "desc" },
    })
  },

  async confirmBooking(id: string) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.pemesanan.findUnique({
        where: { id },
        include: { mobil: true, pengguna: true },
      })

      if (!booking) {
        throw new Error("Pesanan tidak ditemukan.")
      }

      if (booking.status !== StatusPemesanan.MENUNGGU_KONFIRMASI) {
        throw new Error(
          `Transisi tidak sah: Hanya pesanan berstatus Menunggu Konfirmasi yang dapat dikonfirmasi (status saat ini: ${booking.status}).`
        )
      }

      // Check overlap inside transaction to prevent double booking
      const overlap = await tx.pemesanan.findFirst({
        where: {
          mobilId: booking.mobilId,
          id: { not: booking.id },
          status: { in: [StatusPemesanan.DIKONFIRMASI, StatusPemesanan.SEDANG_DISEWA] },
          tanggalMulai: { lt: booking.tanggalSelesai },
          tanggalSelesai: { gt: booking.tanggalMulai },
        },
      })

      if (overlap) {
        throw new Error(
          "Mobil ini sudah terkonfirmasi untuk jadwal tumpang-tindih lain (double booking dicegah)."
        )
      }

      const updated = await tx.pemesanan.update({
        where: { id },
        data: { status: StatusPemesanan.DIKONFIRMASI },
        include: { mobil: true, pengguna: true },
      })

      await tx.notifikasi.create({
        data: {
          penggunaId: booking.penggunaId,
          judul: "Pesanan Dikonfirmasi",
          pesan: `Pesanan ${booking.kodeReferensi} untuk ${booking.mobil.merk} ${booking.mobil.model} telah dikonfirmasi oleh admin.`,
        },
      })

      return updated
    })
  },

  async rejectBooking(id: string, reason: string) {
    if (!reason || reason.trim().length === 0) {
      throw new Error("Alasan penolakan wajib diisi.")
    }

    const booking = await prisma.pemesanan.findUnique({
      where: { id },
      include: { mobil: true, pengguna: true },
    })

    if (!booking) {
      throw new Error("Pesanan tidak ditemukan.")
    }

    if (booking.status !== StatusPemesanan.MENUNGGU_KONFIRMASI) {
      throw new Error(
        `Transisi tidak sah: Hanya pesanan berstatus Menunggu Konfirmasi yang dapat ditolak (status saat ini: ${booking.status}).`
      )
    }

    const updated = await prisma.pemesanan.update({
      where: { id },
      data: {
        status: StatusPemesanan.DITOLAK,
        catatan: reason.trim(),
      },
      include: { mobil: true, pengguna: true },
    })

    await prisma.notifikasi.create({
      data: {
        penggunaId: booking.penggunaId,
        judul: "Pesanan Ditolak",
        pesan: `Pesanan ${booking.kodeReferensi} ditolak oleh admin. Alasan: ${reason.trim()}`,
      },
    })

    return updated
  },
}

