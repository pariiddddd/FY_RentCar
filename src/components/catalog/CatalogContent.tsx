"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Icon } from "@/components/ui/Icon"
import { CarCard, VehicleCardProps } from "@/components/vehicle/CarCard"
import { rupiah } from "@/lib/utils"

const futureDate = (offset: number) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

const formatDateId = (val: string) => {
  try {
    const d = new Date(val)
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d)
  } catch {
    return val
  }
}

const DEFAULT_CATEGORIES = [
  "City Car & LCGC",
  "Hatchback",
  "MPV",
  "SUV & Crossover",
  "Minibus & Commuter",
  "Mewah & Sedan",
]

function normalizeCategory(cat: string): string {
  const c = cat.toLowerCase().trim()
  if (c === "city-car-lcgc" || c.includes("city") || c.includes("lcgc")) return "City Car & LCGC"
  if (c === "hatchback") return "Hatchback"
  if (c === "mpv") return "MPV"
  if (c === "suv-crossover" || c.includes("suv") || c.includes("crossover")) return "SUV & Crossover"
  if (c === "minibus-commuter" || c.includes("minibus") || c.includes("commuter")) return "Minibus & Commuter"
  if (c === "mewah-sedan" || c.includes("mewah") || c.includes("sedan")) return "Mewah & Sedan"
  return cat
}

export function CatalogContent({
  initialVehicles,
  categories,
}: {
  initialVehicles: (VehicleCardProps & { popularitas: number; aktif: boolean })[]
  categories: string[]
}) {
  const searchParams = useSearchParams()
  const rawCategoryParam = searchParams.get("category") || searchParams.get("kategori") || "Semua"
  const initialCategory = rawCategoryParam === "Semua" ? "Semua" : normalizeCategory(rawCategoryParam)
  const start = searchParams.get("start") || futureDate(2)
  const end = searchParams.get("end") || futureDate(5)

  const [query, setQuery] = useState("")
  const [category, setCategory] = useState(initialCategory)
  const [maxPrice, setMaxPrice] = useState(3000000)
  const [transmission, setTransmission] = useState("Semua")
  const [seats, setSeats] = useState(0)
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [sort, setSort] = useState("popular")

  const reset = () => {
    setQuery("")
    setCategory("Semua")
    setMaxPrice(3000000)
    setTransmission("Semua")
    setSeats(0)
    setOnlyAvailable(false)
    setSort("popular")
  }

  const mergedCategories = Array.from(new Set([...categories, ...DEFAULT_CATEGORIES])).filter(
    (c) => c !== "Semua"
  )
  const allCategories = ["Semua", ...mergedCategories]

  const visible = useMemo(() => {
    return initialVehicles
      .filter((vehicle) => vehicle.aktif)
      .filter((vehicle) =>
        `${vehicle.merk} ${vehicle.model}`
          .toLowerCase()
          .includes(query.toLowerCase())
      )
      .filter((vehicle) => {
        if (category === "Semua") return true
        const vCat = normalizeCategory(vehicle.kategori).toLowerCase()
        const targetCat = normalizeCategory(category).toLowerCase()
        return vCat === targetCat || vCat.includes(targetCat)
      })
      .filter((vehicle) => vehicle.tarifHarian <= maxPrice)
      .filter(
        (vehicle) =>
          transmission === "Semua" || vehicle.transmisi === transmission
      )
      .filter((vehicle) => !seats || vehicle.kapasitasKursi === seats)
      .sort((a, b) =>
        sort === "low"
          ? a.tarifHarian - b.tarifHarian
          : sort === "high"
            ? b.tarifHarian - a.tarifHarian
            : b.popularitas - a.popularitas
      )
  }, [
    initialVehicles,
    query,
    category,
    maxPrice,
    transmission,
    seats,
    sort,
  ])

  return (
    <main className="min-h-screen bg-[#f5f7fa]">
      {/* Editorial Navy Header */}
      <section className="bg-[#142b4a] text-white border-b border-white/10">
        <div className="container mx-auto px-6 py-10">
          <div className="flex items-center gap-2 text-[11px] text-white/60 mb-4">
            <Link href="/" className="hover:text-white transition-colors">
              Beranda
            </Link>
            <Icon name="chevron" size={13} />
            <span className="text-white/90">Daftar Mobil</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="block text-[10px] uppercase tracking-[0.25em] text-sky-200/85 font-semibold mb-2">
                Katalog Armada · Padang
              </span>
              <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-white">
                Temukan Mobil Terbaikmu
              </h1>
              <p className="text-xs sm:text-sm text-white/70 mt-2 font-light">
                Ketersediaan ditampilkan untuk jadwal {formatDateId(start)} – {formatDateId(end)}.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-white/10 border border-white/15 text-xs text-white/90 self-start md:self-auto">
              <span className="font-bold text-white">{visible.length}</span>
              <span className="text-white/75">unit siap dipesan</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-8 items-start">
          {/* Sidebar Filter */}
          <aside className="bg-white rounded-md border border-slate-200/80 p-5 space-y-5 lg:sticky lg:top-20">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="font-serif text-lg font-semibold text-[#142b4a]">
                Filter Pencarian
              </h2>
              <button
                type="button"
                onClick={reset}
                className="text-xs font-medium text-[#2563eb] hover:underline"
              >
                Reset
              </button>
            </div>

            {/* Search */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1.5">
                Cari Kendaraan
              </label>
              <div className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-md focus-within:border-[#2563eb]">
                <span className="text-slate-400">
                  <Icon name="search" size={15} />
                </span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Merk atau model..."
                  className="w-full text-xs text-slate-800 outline-hidden bg-transparent"
                />
              </div>
            </div>

            {/* Kategori */}
            <div className="pt-4 border-t border-slate-100">
              <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-2.5">
                Kategori Armada
              </span>
              <div className="space-y-1.5">
                {allCategories.map((item) => {
                  const active = category === item
                  return (
                    <label
                      key={item}
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded text-xs cursor-pointer transition-colors ${
                        active
                          ? "bg-blue-50 text-[#2563eb] font-medium"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="car_category"
                        checked={active}
                        onChange={() => setCategory(item)}
                        className="accent-[#2563eb]"
                      />
                      <span>{item}</span>
                    </label>
                  )
                })}
              </div>
            </div>

            {/* Harga Maksimum */}
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                  Maksimal Tarif
                </span>
                <span className="text-xs font-semibold text-[#142b4a]">
                  {rupiah(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min="200000"
                max="3000000"
                step="100000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#2563eb]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>Rp200rb</span>
                <span>Rp3jt</span>
              </div>
            </div>

            {/* Transmisi */}
            <div className="pt-4 border-t border-slate-100">
              <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-2">
                Transmisi
              </span>
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-hidden focus:border-[#2563eb]"
              >
                <option>Semua</option>
                <option>Otomatis</option>
                <option>Manual</option>
              </select>
            </div>

            {/* Kapasitas */}
            <div className="pt-4 border-t border-slate-100">
              <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-2">
                Kapasitas Kursi
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[0, 5, 7, 15, 16].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSeats(n)}
                    className={`px-2.5 py-1.5 rounded text-[11px] font-medium border transition-colors ${
                      seats === n
                        ? "bg-[#142b4a] text-white border-[#142b4a]"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {n ? `${n} Kursi` : "Semua"}
                  </button>
                ))}
              </div>
            </div>

            {/* Hanya tersedia */}
            <label className="pt-4 border-t border-slate-100 flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="accent-[#2563eb] rounded"
              />
              <span>Hanya yang tersedia</span>
            </label>
          </aside>

          {/* Results */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-200/70">
              <p className="text-xs text-slate-500">
                Menampilkan <b className="text-[#142b4a]">{visible.length} kendaraan</b>
                {category !== "Semua" ? ` pada kategori ${category}` : ""}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Urutkan:</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="text-xs px-3 py-1.5 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-hidden focus:border-[#2563eb]"
                >
                  <option value="popular">Paling populer</option>
                  <option value="low">Harga terendah</option>
                  <option value="high">Harga tertinggi</option>
                </select>
              </div>
            </div>

            {visible.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {visible.map((vehicle) => (
                  <CarCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    start={start}
                    end={end}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-md border border-slate-200/80 p-12 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-100 text-[#142b4a] flex items-center justify-center mx-auto mb-4">
                  <Icon name="car" size={24} />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#142b4a]">
                  Mobil tidak ditemukan
                </h3>
                <p className="text-xs text-slate-500 mt-1 mb-5">
                  Coba ubah pencarian atau atur ulang filter yang dipilih.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="px-4 py-2 rounded-md bg-[#2563eb] hover:bg-blue-600 text-white text-xs font-medium transition-colors"
                >
                  Atur Ulang Filter
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
