import { Suspense } from "react"
import { notFound } from "next/navigation"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { VehicleDetailContent } from "@/components/vehicle/VehicleDetailContent"
import { vehicleService } from "@/services/vehicle.service"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const vehicle = await vehicleService.getVehicleById(id)

  if (!vehicle || !vehicle.aktif) {
    notFound()
  }

  // Get service fee setting
  const feeSetting = await prisma.pengaturan.findUnique({
    where: { kunci: "biaya_layanan" },
  })
  const serviceFee = feeSetting ? parseInt(feeSetting.nilai, 10) || 0 : 0

  return (
    <>
      <Header />
      <Suspense fallback={<div className="container py-12 text-center">Memuat detail kendaraan...</div>}>
        <VehicleDetailContent
          vehicle={{
            id: vehicle.id,
            merk: vehicle.merk,
            model: vehicle.model,
            kategori: vehicle.kategori,
            tarifHarian: vehicle.tarifHarian,
            transmisi: vehicle.transmisi,
            kapasitasKursi: vehicle.kapasitasKursi,
            bahanBakar: vehicle.bahanBakar,
            tahun: vehicle.tahun,
            nomorPlat: vehicle.nomorPlat,
            gambarUtama: vehicle.gambarUtama,
            galeri: vehicle.galeri,
            deskripsi: vehicle.deskripsi,
            pemesanan: vehicle.pemesanan,
            perawatan: vehicle.perawatan,
          }}
          serviceFee={serviceFee}
        />
      </Suspense>
      <Footer />
    </>
  )
}

