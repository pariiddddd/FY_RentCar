import { prisma } from "@/lib/prisma"
import { StatusPemesanan, StatusPembayaran } from "@prisma/client"

export const adminRepository = {
  async getDashboardSummary() {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)

    // 1. Pesanan menunggu konfirmasi
    const pendingOrdersCount = await prisma.pemesanan.count({
      where: { status: StatusPemesanan.MENUNGGU_KONFIRMASI },
    })

    // 2. Mobil sedang disewa
    const activeRentalsCount = await prisma.pemesanan.count({
      where: { status: StatusPemesanan.SEDANG_DISEWA },
    })

    // 3. Pendapatan bulan ini (dari pembayaran LUNAS yang terverifikasi bulan ini)
    const monthlyPayments = await prisma.pembayaran.aggregate({
      _sum: { jumlah: true },
      where: {
        status: StatusPembayaran.LUNAS,
        dibuatPada: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    })
    const monthlyRevenue = monthlyPayments._sum.jumlah || 0

    // 4. 5 Pesanan terbaru
    const latestOrders = await prisma.pemesanan.findMany({
      take: 5,
      orderBy: { dibuatPada: "desc" },
      include: {
        mobil: {
          select: {
            merk: true,
            model: true,
            nomorPlat: true,
          },
        },
      },
    })

    // 5. Pendapatan 6 bulan terakhir
    const sixMonthsRevenue: { month: string; total: number }[] = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const endD = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999)
      const monthLabel = d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" })

      const agg = await prisma.pembayaran.aggregate({
        _sum: { jumlah: true },
        where: {
          status: StatusPembayaran.LUNAS,
          dibuatPada: {
            gte: d,
            lte: endD,
          },
        },
      })

      sixMonthsRevenue.push({
        month: monthLabel,
        total: agg._sum.jumlah || 0,
      })
    }

    return {
      pendingOrdersCount,
      activeRentalsCount,
      monthlyRevenue,
      latestOrders,
      sixMonthsRevenue,
    }
  },
}
