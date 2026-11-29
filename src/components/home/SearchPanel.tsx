"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Icon } from "@/components/ui/Icon"
import { Button } from "@/components/ui/Button"

const futureDate = (offset: number) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

export function SearchPanel({
  categories = [
    "Semua",
    "City Car & LCGC",
    "Hatchback",
    "MPV",
    "SUV & Crossover",
    "Minibus & Commuter",
    "Mewah & Sedan",
  ],
}: {
  categories?: string[]
}) {
  const router = useRouter()
  const today = new Date().toISOString().slice(0, 10)
  const [start, setStart] = useState(futureDate(2))
  const [end, setEnd] = useState(futureDate(5))
  const [category, setCategory] = useState("Semua")

  const submit = () => {
    const params = new URLSearchParams()
    if (start) params.set("start", start)
    if (end) params.set("end", end)
    if (category && category !== "Semua") params.set("category", category)
    router.push(`/catalog?${params.toString()}`)
  }

  return (
    <div className="search-panel">
      <label>
        <span>
          <Icon name="location" size={17} /> Lokasi penjemputan
        </span>
        <select defaultValue="Jakarta Selatan">
          <option>Jakarta Selatan</option>
          <option>Jakarta Pusat</option>
          <option>Padang</option>
        </select>
      </label>
      <label>
        <span>
          <Icon name="calendar" size={17} /> Mulai sewa
        </span>
        <input
          type="date"
          min={today}
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />
      </label>
      <label>
        <span>
          <Icon name="calendar" size={17} /> Pengembalian
        </span>
        <input
          type="date"
          min={start}
          value={end}
          onChange={(e) => setEnd(e.target.value)}
        />
      </label>
      <label>
        <span>
          <Icon name="car" size={17} /> Jenis mobil
        </span>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </label>
      <Button onClick={submit}>
        <Icon name="search" size={18} /> Cari Mobil
      </Button>
    </div>
  )
}

