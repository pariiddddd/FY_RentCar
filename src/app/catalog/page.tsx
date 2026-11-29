import { Suspense } from "react"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { CatalogContent } from "@/components/catalog/CatalogContent"
import { vehicleService } from "@/services/vehicle.service"

export const dynamic = "force-dynamic"

export default async function CatalogPage() {
  const vehicles = await vehicleService.getVehicles({})
  const categories = await vehicleService.getCategories()

  const mappedVehicles = vehicles.map((v) => ({
    id: v.id,
    merk: v.merk,
    model: v.model,
    kategori: v.kategori,
    tarifHarian: v.tarifHarian,
    transmisi: v.transmisi,
    kapasitasKursi: v.kapasitasKursi,
    bahanBakar: v.bahanBakar,
    gambarUtama: v.gambarUtama,
    popularitas: v.popularitas,
    aktif: v.aktif,
  }))

  return (
    <>
      <Header />
      <Suspense fallback={<div className="page-main container">Memuat daftar mobil...</div>}>
        <CatalogContent
          initialVehicles={mappedVehicles}
          categories={categories}
        />
      </Suspense>
      <Footer />
    </>
  )
}

