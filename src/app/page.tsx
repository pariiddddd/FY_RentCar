import fs from "fs"
import path from "path"
import { Cormorant_Garamond } from "next/font/google"
import { SmoothScrollProvider } from "@/app/(public)/SmoothScrollProvider"
import { EditorialNavbar } from "@/components/home/EditorialNavbar"
import { HeroSection } from "@/components/home/HeroSection"
import { ArmadaGridSection, CategoryItem } from "@/components/home/ArmadaGridSection"
import { ProcessSection } from "@/components/home/ProcessSection"
import { ClosingSection } from "@/components/home/ClosingSection"
import { vehicleService } from "@/services/vehicle.service"

export const dynamic = "force-dynamic"

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
})

function getPublicAsset(relPath: string): string | null {
  try {
    const fullPath = path.join(process.cwd(), "public", relPath.replace(/^\//, ""))
    return fs.existsSync(fullPath) ? relPath : null
  } catch {
    return null
  }
}

function getCategoryStats<T extends { merk: string; model: string }>(
  vehicles: T[],
  matcher: (v: T) => boolean
) {
  const matched = vehicles.filter(matcher)
  const models = Array.from(new Set(matched.map((v) => `${v.merk} ${v.model}`)))
  return { count: matched.length, models }
}

export default async function HomePage() {
  // Ambil data kendaraan dari database lewat service yang sudah ada
  const activeVehicles = await vehicleService.getVehicles({ onlyActive: true })

  // Hitung ketersediaan unit & daftar jenis mobil unik per kategori dari database riil
  const cityCarStats = getCategoryStats(
    activeVehicles,
    (v) =>
      v.kategori.toLowerCase().includes("city") ||
      v.kategori.toLowerCase().includes("lcgc")
  )

  const hatchbackStats = getCategoryStats(activeVehicles, (v) =>
    v.kategori.toLowerCase().includes("hatchback")
  )

  const mpvStats = getCategoryStats(activeVehicles, (v) =>
    v.kategori.toLowerCase().includes("mpv")
  )

  const suvStats = getCategoryStats(
    activeVehicles,
    (v) =>
      v.kategori.toLowerCase().includes("suv") ||
      v.kategori.toLowerCase().includes("crossover")
  )

  const minibusStats = getCategoryStats(
    activeVehicles,
    (v) =>
      v.kategori.toLowerCase().includes("minibus") ||
      v.kategori.toLowerCase().includes("commuter") ||
      v.kategori.toLowerCase().includes("hiace") ||
      v.kategori.toLowerCase().includes("elf")
  )

  const mewahSedanStats = getCategoryStats(
    activeVehicles,
    (v) =>
      v.kategori.toLowerCase().includes("mewah") ||
      v.kategori.toLowerCase().includes("sedan") ||
      v.kategori.toLowerCase().includes("alphard")
  )

  // Asset Hero
  const heroImages = [
    getPublicAsset("/images/hero-1.jpg"),
    getPublicAsset("/images/hero-2.jpg"),
    getPublicAsset("/images/hero-3.jpg"),
  ]
  const hasVideo = !!getPublicAsset("/media/hero.mp4")

  // Asset Kategori Armada (6 Kategori Baru)
  const categories: CategoryItem[] = [
    {
      id: "city-car-lcgc",
      name: "City Car & LCGC",
      slug: "city-car-lcgc",
      count: cityCarStats.count,
      models: cityCarStats.models,
      description:
        "Mobil kecil irit dan mudah diparkir untuk mobilitas harian lincah di perkotaan.",
      image: getPublicAsset("/images/kategori-city-car-lcgc.jpg"),
    },
    {
      id: "hatchback",
      name: "Hatchback",
      slug: "hatchback",
      count: hatchbackStats.count,
      models: hatchbackStats.models,
      description:
        "Desain kompak dengan pintu bagasi menyatu kabin yang fleksibel dan dinamis.",
      image: getPublicAsset("/images/kategori-hatchback.jpg"),
    },
    {
      id: "mpv",
      name: "MPV",
      slug: "mpv",
      count: mpvStats.count,
      models: mpvStats.models,
      description:
        "Mobil keluarga dengan kabin lapang 5-7 penumpang untuk kenyamanan maksimal bersama rekan atau keluarga.",
      image: getPublicAsset("/images/kategori-mpv.jpg"),
    },
    {
      id: "suv-crossover",
      name: "SUV & Crossover",
      slug: "suv-crossover",
      count: suvStats.count,
      models: suvStats.models,
      description:
        "Ground clearance tinggi dan ketangguhan suspensi untuk jalur menanjak serta antarkota.",
      image: getPublicAsset("/images/kategori-suv-crossover.jpg"),
    },
    {
      id: "minibus-commuter",
      name: "Minibus & Commuter",
      slug: "minibus-commuter",
      count: minibusStats.count,
      models: minibusStats.models,
      description:
        "Daya tampung besar 10+ penumpang untuk perjalanan rombongan, dinas, atau wisata.",
      image: getPublicAsset("/images/kategori-minibus-commuter.jpg"),
    },
    {
      id: "mewah-sedan",
      name: "Mewah & Sedan",
      slug: "mewah-sedan",
      count: mewahSedanStats.count,
      models: mewahSedanStats.models,
      description:
        "Kenyamanan suspensi eksklusif dan kemewahan eksekutif untuk tamu VIP serta acara formal.",
      image: getPublicAsset("/images/kategori-mewah-sedan.jpg"),
    },
  ]

  // Asset 4 Langkah Sewa (2 gambar per langkah untuk alternating sticky split-screen)
  const stepImages = {
    "step-1": [
      getPublicAsset("/images/langkah-1.jpg"),
      getPublicAsset("/images/langkah-1-b.jpg"),
    ],
    "step-2": [
      getPublicAsset("/images/langkah-2.jpg"),
      getPublicAsset("/images/langkah-2-b.jpg"),
    ],
    "step-3": [
      getPublicAsset("/images/langkah-3.jpg"),
      getPublicAsset("/images/langkah-3-b.jpg"),
    ],
    "step-4": [
      getPublicAsset("/images/langkah-4.jpg"),
      getPublicAsset("/images/langkah-4-b.jpg"),
    ],
  }

  return (
    <SmoothScrollProvider>
      <div className={`${cormorant.variable} min-h-screen bg-[#f5f7fa] font-sans antialiased text-[#132238]`}>
        {/* Navbar Transparan di Hero, Solid Navy setelah scroll 80px */}
        <EditorialNavbar />

        <main>
          {/* 1. Hero Full-Screen (100svh) */}
          <HeroSection heroImages={heroImages} hasVideo={hasVideo} />

          {/* 2. Grid 2x2 Edge-to-Edge "Armada" */}
          <ArmadaGridSection categories={categories} />

          {/* 3. Alternating Sticky Split-Screen "4 Langkah Sewa" */}
          <ProcessSection stepImages={stepImages} />

          {/* 4. Bagian Penutup (Navy Gelap, CTA, Info Kontak & Footer) */}
          <ClosingSection />
        </main>
      </div>
    </SmoothScrollProvider>
  )
}
