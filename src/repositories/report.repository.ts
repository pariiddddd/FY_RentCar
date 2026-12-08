import { prisma } from "@/lib/prisma"
import { StatusPemesanan, StatusPembayaran } from "@prisma/client"
import { VALID_CATEGORIES } from "@/lib/validations/vehicle.schema"

export const reportRepository = {
  async getReportData(rawStart: Date, rawEnd: Date) {
    const startDate = new Date(rawStart)
    startDate.setHours(0, 0, 0, 0)

    const endDate = new Date(rawEnd)
    endDate.setHours(23, 59, 59, 999)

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
        pengembalian: {
          select: {
            dendaKeterlambatan: true,
          },
        },
      },
      orderBy: { dibuatPada: "desc" },
    })

    const categoryStats: Record<string, { count: number; revenue: number }> = {}
    for (const cat of VALID_CATEGORIES) {
      categoryStats[cat] = { count: 0, revenue: 0 }
    }

    const vehicleStats: Record<
      string,
      { name: string; plat: string; kategori: string; count: number; revenue: number }
    > = {}

    let totalRevenue = 0
    let totalFines = 0
    let paidBookingsCount = 0
    let completedBookings = 0
    let cancelledBookings = 0

    for (const b of bookings) {
      if (b.status === StatusPemesanan.SELESAI) completedBookings += 1
      if (b.status === StatusPemesanan.DIBATALKAN || b.status === StatusPemesanan.DITOLAK) {
        cancelledBookings += 1
      }

      const fine = b.pengembalian?.dendaKeterlambatan || 0
      const isPaid = b.statusPembayaran === StatusPembayaran.LUNAS
      const bookingRevenue = isPaid ? b.totalBiaya + fine : 0

      if (isPaid) {
        paidBookingsCount += 1
        totalRevenue += bookingRevenue
        totalFines += fine
      }

      const cat = b.mobil.kategori
      if (!categoryStats[cat]) {
        categoryStats[cat] = { count: 0, revenue: 0 }
      }
      categoryStats[cat].count += 1
      categoryStats[cat].revenue += bookingRevenue

      if (!vehicleStats[b.mobilId]) {
        vehicleStats[b.mobilId] = {
          name: `${b.mobil.merk} ${b.mobil.model}`,
          plat: b.mobil.nomorPlat,
          kategori: b.mobil.kategori,
          count: 0,
          revenue: 0,
        }
      }
      vehicleStats[b.mobilId].count += 1
      vehicleStats[b.mobilId].revenue += bookingRevenue
    }

    const categoryBreakdown = Object.entries(categoryStats).map(([kategori, stat]) => ({
      kategori,
      count: stat.count,
      revenue: stat.revenue,
      percentage: totalRevenue > 0 ? Math.round((stat.revenue / totalRevenue) * 100) : 0,
    }))

    const topVehicles = Object.values(vehicleStats)
      .sort((a, b) => b.revenue - a.revenue || b.count - a.count)
      .slice(0, 5)

    const avgOrderValue = paidBookingsCount > 0 ? Math.round(totalRevenue / paidBookingsCount) : 0
    const completionRate =
      bookings.length > 0 ? Math.round((completedBookings / bookings.length) * 100) : 0

    return {
      totalBookings: bookings.length,
      completedBookings,
      cancelledBookings,
      paidBookingsCount,
      totalRevenue,
      totalFines,
      avgOrderValue,
      completionRate,
      categoryBreakdown,
      topVehicles,
      bookings,
    }
  },
}
