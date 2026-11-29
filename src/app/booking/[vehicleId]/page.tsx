import { notFound, redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { BookingWizard } from "@/components/booking/BookingWizard"

export const dynamic = "force-dynamic"

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ vehicleId: string }>
  searchParams: Promise<{ start?: string; end?: string }>
}) {
  const session = await auth()
  const { vehicleId } = await params
  const { start, end } = await searchParams

  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/booking/${vehicleId}?start=${start || ""}&end=${end || ""}`)}`)
  }

  const vehicle = await prisma.mobil.findUnique({
    where: { id: vehicleId },
    include: {
      pemesanan: {
        where: {
          status: { in: ["DIKONFIRMASI", "SEDANG_DISEWA"] },
        },
        select: {
          tanggalMulai: true,
          tanggalSelesai: true,
          status: true,
        },
      },
      perawatan: {
        where: {
          status: { in: ["DIJADWALKAN", "DALAM_PERAWATAN"] },
        },
        select: {
          tanggalMulai: true,
          tanggalSelesai: true,
        },
      },
    },
  })

  if (!vehicle || !vehicle.aktif) {
    notFound()
  }

  // Get service fee
  const feeSetting = await prisma.pengaturan.findUnique({
    where: { kunci: "biaya_layanan" },
  })
  const serviceFee = feeSetting ? parseInt(feeSetting.nilai, 10) || 0 : 0

  // Get customer profile details if available
  const user = await prisma.pengguna.findUnique({
    where: { id: session.user.id },
  })

  return (
    <BookingWizard
      vehicle={{
        id: vehicle.id,
        merk: vehicle.merk,
        model: vehicle.model,
        kategori: vehicle.kategori,
        tarifHarian: vehicle.tarifHarian,
        transmisi: vehicle.transmisi,
        kapasitasKursi: vehicle.kapasitasKursi,
        gambarUtama: vehicle.gambarUtama,
        pemesanan: vehicle.pemesanan,
        perawatan: vehicle.perawatan,
      }}
      serviceFee={serviceFee}
      initialUser={{
        name: user?.nama || session.user.name,
        email: user?.email || session.user.email,
        phone: user?.nomorTelepon,
        address: user?.alamat,
      }}
      initialStart={start}
      initialEnd={end}
    />
  )
}

