"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Icon } from "@/components/ui/Icon"
import { Button } from "@/components/ui/Button"
import { CarCard, VehicleCardProps } from "@/components/vehicle/CarCard"
import { rupiah } from "@/services/booking.service"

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

  // Gabungkan kategori dari database dengan 6 kategori standar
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
    <main className="page-main">
      <div className="container">
        <div className="breadcrumb">
          <Link href="/">Beranda</Link>
          <Icon name="chevron" size={15} />
          <span>Daftar Mobil</span>
        </div>
        <div className="catalog-head">
          <div>
            <h1>Temukan mobil terbaikmu</h1>
            <p>
              Ketersediaan dihitung untuk {formatDateId(start)}–
              {formatDateId(end)}.
            </p>
          </div>
          <span>
            <b>{visible.length}</b> mobil ditemukan
          </span>
        </div>
        <div className="catalog-layout">
          <aside className="filters">
            <div className="filter-title">
              <h3>Filter Pencarian</h3>
              <button onClick={reset}>Reset</button>
            </div>
            <label className="search-input">
              <Icon name="search" size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari merek atau model..."
              />
            </label>
            <fieldset>
              <legend>Jenis Mobil</legend>
              {allCategories.map((item) => (
                <label className="radio" key={item}>
                  <input
                    type="radio"
                    name="car_category"
                    checked={category === item}
                    onChange={() => setCategory(item)}
                  />
                  <span />
                  {item}
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>Harga maksimum: {rupiah(maxPrice)}</legend>
              <input
                type="range"
                min="200000"
                max="3000000"
                step="100000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
              <div className="range-label">
                <span>Rp200rb</span>
                <span>Rp3jt</span>
              </div>
            </fieldset>
            <fieldset>
              <legend>Transmisi</legend>
              <select
                className="filter-select"
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
              >
                <option>Semua</option>
                <option>Otomatis</option>
                <option>Manual</option>
              </select>
            </fieldset>
            <fieldset>
              <legend>Kapasitas</legend>
              <div className="capacity">
                {[0, 5, 7, 14, 16].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={seats === n ? "active" : ""}
                    onClick={() => setSeats(n)}
                  >
                    {n ? `${n} Kursi` : "Semua"}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="check">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
              />
              <span>
                <Icon name="check" size={13} />
              </span>
              Hanya yang tersedia
            </label>
          </aside>
          <section className="results">
            <div className="result-toolbar">
              <p>
                Menampilkan <b>{visible.length} kendaraan</b>
              </p>
              <label>
                Urutkan:{" "}
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="popular">Paling populer</option>
                  <option value="low">Harga terendah</option>
                  <option value="high">Harga tertinggi</option>
                </select>
              </label>
            </div>
            {visible.length ? (
              <div className="car-grid catalog-grid">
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
              <div className="empty">
                <span>
                  <Icon name="car" size={34} />
                </span>
                <h3>Mobil tidak ditemukan</h3>
                <p>Coba ubah pencarian atau filter yang dipilih.</p>
                <Button onClick={reset}>Atur Ulang Filter</Button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}

