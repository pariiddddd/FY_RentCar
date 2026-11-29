import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { CustomerHistoryContent } from "@/components/account/CustomerHistoryContent"

export const dynamic = "force-dynamic"

export default async function AccountHistoryPage() {
  const session = await auth()
  const userId = session?.user?.id!

  const bookings = await prisma.pemesanan.findMany({
    where: {
      penggunaId: userId,
      status: { in: ["SELESAI", "DIBATALKAN", "DITOLAK"] },
    },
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

  return (
    <CustomerHistoryContent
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
    />
  )
}

