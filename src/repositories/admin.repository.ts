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

    // 5. Pendapatan 12 bulan dalam tahun berjalan (dimulai 1 Januari - 31 Desember)
    const currentYear = now.getFullYear()
    const startOfYear = new Date(currentYear, 0, 1, 0, 0, 0, 0)
    const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59, 999)

    const yearPayments = await prisma.pembayaran.findMany({
      where: {
        status: StatusPembayaran.LUNAS,
        dibuatPada: {
          gte: startOfYear,
          lte: endOfYear,
        },
      },
      select: {
        jumlah: true,
        dibuatPada: true,
      },
    })

    const monthTotals = new Array(12).fill(0)
    for (const p of yearPayments) {
      const mIdx = new Date(p.dibuatPada).getMonth()
      monthTotals[mIdx] += p.jumlah
    }

    const MONTH_SHORT = [
      "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
      "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
    ]

    const annualRevenue = MONTH_SHORT.map((month, idx) => ({
      month,
      total: monthTotals[idx],
    }))

    return {
      pendingOrdersCount,
      activeRentalsCount,
      monthlyRevenue,
      latestOrders,
      annualRevenue,
      currentYear,
      currentMonthIndex: now.getMonth(),
    }
  },
}
