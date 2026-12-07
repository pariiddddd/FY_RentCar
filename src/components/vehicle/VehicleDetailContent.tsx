"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Icon, IconName } from "@/components/ui/Icon"
import { rupiah, calculateDays } from "@/lib/utils"

export function VehicleDetailContent({
  vehicle,
  serviceFee = 0,
}: {
  vehicle: {
    id: string
    merk: string
    model: string
    kategori: string
    tarifHarian: number
    transmisi: string
    kapasitasKursi: number
    bahanBakar: string
    tahun: number
    nomorPlat: string
    gambarUtama: string
    galeri: string[]
    deskripsi: string
    pemesanan?: { tanggalMulai: string | Date; tanggalSelesai: string | Date }[]
    perawatan?: { tanggalMulai: string | Date; tanggalSelesai: string | Date }[]
  }
  serviceFee?: number
}) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const today = new Date().toISOString().slice(0, 10)
  const defaultStart = searchParams.get("start") || new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)
  const defaultEnd = searchParams.get("end") || new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10)

  const [start, setStart] = useState(defaultStart)
  const [end, setEnd] = useState(defaultEnd)
  const [selectedImage, setSelectedImage] = useState(vehicle.gambarUtama)
  const [mainImgError, setMainImgError] = useState(false)

  const startDate = new Date(start)
  const endDate = new Date(end)
  const days = calculateDays(startDate, endDate)
  const validDates = startDate < endDate

  const isAvailable = (() => {
    if (!validDates) return false
    const s = startDate.getTime()
    const e = endDate.getTime()

    if (vehicle.pemesanan) {
      for (const b of vehicle.pemesanan) {
        const bs = new Date(b.tanggalMulai).getTime()
        const be = new Date(b.tanggalSelesai).getTime()
        if (bs < e && be > s) return false
      }
    }

    if (vehicle.perawatan) {
      for (const m of vehicle.perawatan) {
        const ms = new Date(m.tanggalMulai).getTime()
        const me = new Date(m.tanggalSelesai).getTime()
        if (ms < e && me > s) return false
      }
    }

    return true
  })()

  const subtotal = days * vehicle.tarifHarian
  const total = subtotal + serviceFee

  return (
    <main className="min-h-screen bg-[#f5f7fa] pb-16">
      {/* Top Navy Breadcrumb Band */}
      <div className="bg-[#142b4a] text-white border-b border-white/10">
        <div className="container mx-auto px-6 py-5 flex items-center gap-2 text-[11px] text-white/65">
          <Link href="/" className="hover:text-white transition-colors">
            Beranda
          </Link>
          <Icon name="chevron" size={13} />
          <Link href="/mobil" className="hover:text-white transition-colors">
            Daftar Mobil
          </Link>
          <Icon name="chevron" size={13} />
          <span className="text-white font-medium">
            {vehicle.merk} {vehicle.model}
          </span>
        </div>
      </div>

      <div className="container mx-auto px-6 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
          {/* Left: Gallery & Specs */}
          <section className="space-y-6">
            <div className="bg-white rounded-md border border-slate-200/80 p-3">
              <div className={`grid gap-3 ${vehicle.galeri.length > 1 ? "grid-cols-1 sm:grid-cols-[1fr_104px]" : "grid-cols-1"}`}>
                <div className="relative h-72 sm:h-[400px] rounded overflow-hidden bg-slate-100">
                  {mainImgError ? (
                    <div className="w-full h-full bg-[#142b4a] flex items-center justify-center text-white font-serif text-2xl font-semibold text-center px-6">
                      {vehicle.merk} {vehicle.model}
                    </div>
                  ) : (
                    <img
                      src={selectedImage}
                      alt={`${vehicle.merk} ${vehicle.model}`}
                      onError={() => setMainImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {vehicle.galeri.length > 1 && (
                  <div className="flex sm:flex-col gap-2.5 overflow-x-auto">
                    {vehicle.galeri.map((image, i) => (
                      <button
                        key={`${image}-${i}`}
                        type="button"
                        onClick={() => {
                          setMainImgError(false)
                          setSelectedImage(image)
                        }}
                        className={`h-20 sm:h-24 w-24 sm:w-full rounded overflow-hidden border-2 shrink-0 transition-colors ${
                          selectedImage === image ? "border-[#2563eb]" : "border-transparent opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img src={image} alt={`Tampilan ${i + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-md border border-slate-200/80 p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-block text-[10px] uppercase tracking-[0.2em] text-[#2563eb] font-semibold">
                    {vehicle.kategori}
                  </span>
                  <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#142b4a] mt-1">
                    {vehicle.merk} {vehicle.model}
                  </h1>
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                    <span className="text-amber-500 tracking-wider">★★★★★</span>
                    <b className="text-slate-800">4.9</b>
                    <span>· Plat {vehicle.nomorPlat}</span>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-[11px] font-semibold border ${
                    isAvailable
                      ? "bg-emerald-50 text-[#15925e] border-emerald-200"
                      : "bg-rose-50 text-rose-700 border-rose-200"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isAvailable ? "bg-[#15925e]" : "bg-rose-600"
                    }`}
                  />
                  {isAvailable ? "Tersedia" : "Tidak tersedia pada jadwal ini"}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-7 py-6 border-y border-slate-100">
                {[
                  ["settings", "Transmisi", vehicle.transmisi],
                  ["fuel", "Bahan Bakar", vehicle.bahanBakar],
                  ["seat", "Kapasitas", `${vehicle.kapasitasKursi} Kursi`],
                  ["car", "Tahun", String(vehicle.tahun)],
                ].map(([icon, label, value]) => (
                  <div key={label} className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-md bg-[#f5f7fa] border border-slate-200/80 text-[#142b4a] flex items-center justify-center shrink-0">
                      <Icon name={icon as IconName} size={18} />
                    </span>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                        {label}
                      </span>
                      <b className="text-xs font-semibold text-[#142b4a]">{value}</b>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#142b4a] mb-2">
                    Tentang Kendaraan
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {vehicle.deskripsi}
                  </p>
                </div>

                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#142b4a] mb-3">
                    Termasuk dalam Penyewaan
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
                    {[
                      "Asuransi kendaraan",
                      "Servis & perawatan berkala",
                      "Bantuan darurat 24 jam",
                      "Kebersihan kabin terjamin",
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2">
                        <span className="text-[#15925e]">
                          <Icon name="check" size={16} />
                        </span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Right: Booking Card */}
          <aside className="bg-white rounded-md border border-slate-200/80 p-6 lg:sticky lg:top-20 space-y-5">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                  Tarif Sewa Harian
                </span>
                <strong className="text-2xl font-bold text-[#142b4a] mt-1 block">
                  {rupiah(vehicle.tarifHarian)}
                  <span className="text-xs font-normal text-slate-400"> /hari</span>
                </strong>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#15925e] bg-emerald-50 border border-emerald-200 px-2 py-1 rounded">
                <Icon name="shield" size={12} /> Transparan
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                  Tanggal Mulai
                </label>
                <input
                  type="date"
                  min={today}
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                  Tanggal Kembali
                </label>
                <input
                  type="date"
                  min={start}
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>
                  {rupiah(vehicle.tarifHarian)} × {days} hari
                </span>
                <b className="text-slate-900">{rupiah(subtotal)}</b>
              </div>
              <div className="flex justify-between">
                <span>Biaya layanan</span>
                <b className="text-slate-900">
                  {serviceFee > 0 ? rupiah(serviceFee) : "Gratis"}
                </b>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-slate-100">
                <span className="font-semibold text-slate-800">Total Estimasi</span>
                <b className="text-lg font-bold text-[#142b4a]">{rupiah(total)}</b>
              </div>
            </div>

            {validDates && isAvailable ? (
              <button
                type="button"
                onClick={() =>
                  router.push(`/booking/${vehicle.id}?start=${start}&end=${end}`)
                }
                className="w-full py-3 px-4 rounded-md bg-[#2563eb] hover:bg-blue-600 text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Sewa Mobil Ini</span>
                <Icon name="arrow" size={15} />
              </button>
            ) : (
              <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {!validDates
                  ? "Tanggal kembali harus setelah tanggal mulai."
                  : "Mobil sudah dipesan pada periode ini."}
              </div>
            )}

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <Icon name="shield" size={14} /> Belum ada pembayaran pada tahap ini
            </p>
          </aside>
        </div>
      </div>
    </main>
  )
}
