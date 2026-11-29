import { prisma } from "@/lib/prisma"
import { StatusPemesanan, StatusPembayaran } from "@prisma/client"
import { VALID_CATEGORIES } from "@/lib/validations/vehicle.schema"

export const reportRepository = {
  async getReportData(startDate: Date, endDate: Date) {
    // Ambil semua pemesanan pada rentang tanggal pembuatan atau tanggal mulai sewa
    const bookings = await prisma.pemesanan.findMany({
      where: {
        dibuatPada: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        mobil: true,
        pengguna: true,
        pembayaran: true,
      },
      orderBy: { dibuatPada: "desc" },
    })

    // Hitung total pendapatan dari transaksi pembayaran LUNAS pada periode
    const payments = await prisma.pembayaran.aggregate({
      _sum: { jumlah: true },
      where: {
        status: StatusPembayaran.LUNAS,
        dibuatPada: {
          gte: startDate,
          lte: endDate,
        },
      },
    })
    const totalRevenue = payments._sum.jumlah || 0

    // Ringkasan per Kategori (6 Kategori Resmi)
    const categoryStats: Record<string, { count: number; revenue: number }> = {}
    for (const cat of VALID_CATEGORIES) {
      categoryStats[cat] = { count: 0, revenue: 0 }
    }

    for (const b of bookings) {
      const cat = b.mobil.kategori
      if (!categoryStats[cat]) {
        categoryStats[cat] = { count: 0, revenue: 0 }
      }
      categoryStats[cat].count += 1

      // Tambahkan revenue jika pembayaran lunas atau pesanan selesai/dikonfirmasi
      if (b.statusPembayaran === StatusPembayaran.LUNAS) {
        categoryStats[cat].revenue += b.totalBiaya
      }
    }

    const categoryBreakdown = Object.entries(categoryStats).map(([kategori, stat]) => ({
      kategori,
      count: stat.count,
      revenue: stat.revenue,
      percentage: totalRevenue > 0 ? Math.round((stat.revenue / totalRevenue) * 100) : 0,
    }))

    return {
      totalBookings: bookings.length,
      completedBookings: bookings.filter((b) => b.status === StatusPemesanan.SELESAI).length,
      totalRevenue,
      categoryBreakdown,
      bookings,
    }
  },
}
