import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { CustomerOverviewContent } from "@/components/account/CustomerOverviewContent"

export const dynamic = "force-dynamic"

export default async function AccountOverviewPage() {
  const session = await auth()
  const userId = session?.user?.id!

  const bookings = await prisma.pemesanan.findMany({
    where: { penggunaId: userId },
    include: {
      mobil: {
        select: {
          id: true,
          merk: true,
          model: true,
        },
      },
    },
    orderBy: { dibuatPada: "desc" },
  })

  const totalBookings = bookings.length
  const activeRentals = bookings.filter((b) => b.status === "SEDANG_DISEWA").length
  const pendingPayments = bookings.filter(
    (b) => b.status === "DIKONFIRMASI" && b.statusPembayaran !== "LUNAS",
  ).length
  const totalDaysCompleted = bookings
    .filter((b) => b.status === "SELESAI")
    .reduce((sum, b) => sum + b.jumlahHari, 0)

  return (
    <CustomerOverviewContent
      initialBookings={bookings.map((b) => ({
        id: b.id,
        kodeReferensi: b.kodeReferensi,
        tanggalMulai: b.tanggalMulai.toISOString(),
        tanggalSelesai: b.tanggalSelesai.toISOString(),
        lokasi: b.lokasi,
        totalBiaya: b.totalBiaya,
        status: b.status,
        statusPembayaran: b.statusPembayaran,
        catatan: b.catatan,
        dibuatPada: b.dibuatPada.toISOString(),
        namaPenyewa: b.namaPenyewa,
        mobil: b.mobil ? { id: b.mobil.id, merk: b.mobil.merk, model: b.mobil.model } : undefined,
      }))}
      stats={{
        totalBookings,
        activeRentals,
        pendingPayments,
        totalDaysCompleted,
      }}
    />
  )
}

