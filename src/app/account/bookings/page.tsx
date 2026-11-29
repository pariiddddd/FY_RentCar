import { Suspense } from "react"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { CustomerBookingsContent } from "@/components/account/CustomerBookingsContent"

export const dynamic = "force-dynamic"

export default async function AccountBookingsPage() {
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

  return (
    <Suspense fallback={<div className="table-card p-6">Memuat daftar pemesanan...</div>}>
      <CustomerBookingsContent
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
    </Suspense>
  )
}

