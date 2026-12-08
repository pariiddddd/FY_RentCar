"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AdminBadge } from "./AdminBadge"
import { AdminFeedbackModal, FeedbackState } from "./AdminActionPopup"
import { rupiah } from "@/lib/utils"
import { Icon } from "@/components/ui/Icon"

interface RentalBooking {
  id: string
  kodeReferensi: string
  namaPenyewa: string
  teleponPenyewa: string
  tanggalMulai: string | Date
  tanggalSelesai: string | Date
  status: string
  mobil: {
    merk: string
    model: string
    nomorPlat: string
  }
  pengambilan?: {
    waktuAmbil: string | Date
    kondisiAmbil: string
  } | null
  pengembalian?: {
    waktuKembali: string | Date
    kondisiKembali: string
    dendaKeterlambatan: number
  } | null
}

export function AdminRentalsContent({ initialBookings }: { initialBookings: RentalBooking[] }) {
  const router = useRouter()
  const [bookings, setBookings] = useState<RentalBooking[]>(initialBookings)
  const [tab, setTab] = useState<"ACTIVE" | "DONE">("ACTIVE")
  const [search, setSearch] = useState("")

  // Modal State
  const [pickupModalOpen, setPickupModalOpen] = useState(false)
  const [returnModalOpen, setReturnModalOpen] = useState(false)
  const [targetBooking, setTargetBooking] = useState<RentalBooking | null>(null)

  const [kondisiAmbil, setKondisiAmbil] = useState("Bodi bersih, bahan bakar penuh, perlengkapan standar lengkap.")
  const [kondisiKembali, setKondisiKembali] = useState("Kondisi baik, bahan bakar sesuai, tanpa kerusakan baru.")
  const [dendaManual, setDendaManual] = useState(0)

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)

  const filtered = bookings.filter((b) => {
    const isDone = b.status === "SELESAI"
    const matchTab = tab === "ACTIVE" ? !isDone : isDone
    const q = search.toLowerCase()
    const matchSearch =
      b.kodeReferensi.toLowerCase().includes(q) ||
      b.namaPenyewa.toLowerCase().includes(q) ||
      b.mobil.nomorPlat.toLowerCase().includes(q)
    return matchTab && matchSearch
  })

  const openPickupModal = (b: RentalBooking) => {
    setTargetBooking(b)
    setKondisiAmbil("Bodi bersih, bahan bakar penuh, perlengkapan standar lengkap.")
    setErrorMsg("")
    setPickupModalOpen(true)
  }

  const openReturnModal = (b: RentalBooking) => {
    setTargetBooking(b)
    setKondisiKembali("Kondisi baik, bahan bakar sesuai, tanpa kerusakan baru.")

    // Cek keterlambatan otomatis
    const now = new Date()
    const scheduledEnd = new Date(b.tanggalSelesai)
    let autoFine = 0
    if (now > scheduledEnd) {
      const diffHours = Math.ceil((now.getTime() - scheduledEnd.getTime()) / (1000 * 60 * 60))
      autoFine = Math.max(diffHours * 50000, 0)
    }
    setDendaManual(autoFine)
    setErrorMsg("")
    setReturnModalOpen(true)
  }

  const handlePickupSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!targetBooking) return

    setLoading(true)
    setErrorMsg("")

    try {
      const res = await fetch("/api/admin/rentals/pickup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: targetBooking.id,
          kondisiAmbil,
        }),
      })
      const result = await res.json()

      if (result.success) {
        setBookings((prev) =>
          prev.map((item) =>
            item.id === targetBooking.id
              ? {
                  ...item,
                  status: "SEDANG_DISEWA",
                  pengambilan: {
                    waktuAmbil: new Date(),
                    kondisiAmbil,
                  },
                }
              : item
          )
        )
        setPickupModalOpen(false)
        setFeedback({
          variant: "success",
          title: "Pengambilan Unit Tercatat",
          message: `Unit ${targetBooking.mobil.merk} ${targetBooking.mobil.model} (${targetBooking.mobil.nomorPlat}) telah diserahkan ke ${targetBooking.namaPenyewa}. Status kini Sedang Disewa.`,
        })
        router.refresh()
      } else {
        setErrorMsg(result.error || "Gagal mencatat pengambilan")
      }
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan.")
    } finally {
      setLoading(false)
    }
  }

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!targetBooking) return

    setLoading(true)
    setErrorMsg("")

    try {
      const res = await fetch("/api/admin/rentals/return", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: targetBooking.id,
          kondisiKembali,
          dendaKeterlambatan: dendaManual,
        }),
      })
      const result = await res.json()

      if (result.success) {
        setBookings((prev) =>
          prev.map((item) =>
            item.id === targetBooking.id
              ? {
                  ...item,
                  status: "SELESAI",
                  pengembalian: {
                    waktuKembali: new Date(),
                    kondisiKembali,
                    dendaKeterlambatan: dendaManual,
                  },
                }
              : item
          )
        )
        setReturnModalOpen(false)
        setFeedback({
          variant: "success",
          title: "Pengembalian Selesai",
          message: `Unit ${targetBooking.mobil.merk} ${targetBooking.mobil.model} telah kembali ke garasi${dendaManual > 0 ? ` dengan denda ${rupiah(dendaManual)}` : ""}. Status pesanan kini Selesai.`,
        })
        router.refresh()
      } else {
        setErrorMsg(result.error || "Gagal mencatat pengembalian")
      }
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#142b4a] tracking-tight">
          Pencatatan Serah Terima Kendaraan
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Catat pengambilan unit saat armada dibawa pelanggan dan pengembalian saat mobil kembali ke garasi.
        </p>
      </div>

      {/* Tabs & Search */}
      <div className="bg-white p-4 rounded-md border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setTab("ACTIVE")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              tab === "ACTIVE"
                ? "bg-[#2563eb] text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Serah Terima Aktif (Siap Ambil / Di Jalan)
          </button>
          <button
            type="button"
            onClick={() => setTab("DONE")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              tab === "DONE"
                ? "bg-[#2563eb] text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Riwayat Selesai
          </button>
        </div>
        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Cari kode, penyewa, atau plat..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs px-3 py-1.5 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#f8fafc] text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Ref Pesanan</th>
                <th className="py-3 px-4">Penyewa</th>
                <th className="py-3 px-4">Kendaraan</th>
                <th className="py-3 px-4">Jadwal Sewa</th>
                <th className="py-3 px-4">Catatan Kondisi</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi Operasional</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Tidak ada data serah terima pada daftar ini.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {b.kodeReferensi}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{b.namaPenyewa}</p>
                      <p className="text-[10px] text-slate-400">{b.teleponPenyewa}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">
                        {b.mobil.merk} {b.mobil.model}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">{b.mobil.nomorPlat}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-800">
                        {new Date(b.tanggalMulai).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}{" "}
                        –{" "}
                        {new Date(b.tanggalSelesai).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      {b.pengembalian ? (
                        <div>
                          <p className="text-[10px] text-slate-400">Kembali:</p>
                          <p className="truncate text-slate-700">{b.pengembalian.kondisiKembali}</p>
                          {b.pengembalian.dendaKeterlambatan > 0 && (
                            <span className="text-[10px] text-rose-600 font-semibold block">
                              Denda: {rupiah(b.pengembalian.dendaKeterlambatan)}
                            </span>
                          )}
                        </div>
                      ) : b.pengambilan ? (
                        <div>
                          <p className="text-[10px] text-slate-400">Ambil:</p>
                          <p className="truncate text-slate-700">{b.pengambilan.kondisiAmbil}</p>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Belum serah terima</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <AdminBadge status={b.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      {b.status === "DIKONFIRMASI" && (
                        <button
                          type="button"
                          onClick={() => openPickupModal(b)}
                          className="px-3 py-1 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-medium rounded transition-colors"
                        >
                          Catat Pengambilan
                        </button>
                      )}
                      {b.status === "SEDANG_DISEWA" && (
                        <button
                          type="button"
                          onClick={() => openReturnModal(b)}
                          className="px-3 py-1 bg-[#15925e] hover:bg-[#12794e] text-white text-xs font-medium rounded transition-colors"
                        >
                          Catat Pengembalian
                        </button>
                      )}
                      {b.status === "SELESAI" && (
                        <span className="text-slate-400 text-[11px] font-medium">Selesai</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form Pengambilan */}
      {pickupModalOpen && targetBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-md border border-slate-200 shadow-xl max-w-md w-full">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[#142b4a]">
                Catat Pengambilan Unit
              </h2>
              <button
                type="button"
                onClick={() => setPickupModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <form onSubmit={handlePickupSubmit} className="p-5 space-y-4 text-xs">
              {errorMsg && (
                <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md">
                  {errorMsg}
                </div>
              )}

              <div className="p-3 bg-slate-50 rounded border border-slate-100 space-y-1">
                <p className="font-semibold text-slate-900">
                  {targetBooking.mobil.merk} {targetBooking.mobil.model} ({targetBooking.mobil.nomorPlat})
                </p>
                <p className="text-slate-500">
                  Penyewa: {targetBooking.namaPenyewa} · Ref: {targetBooking.kodeReferensi}
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Catatan Kondisi Fisik Saat Serah Terima *
                </label>
                <textarea
                  required
                  rows={3}
                  value={kondisiAmbil}
                  onChange={(e) => setKondisiAmbil(e.target.value)}
                  placeholder="Catatan bodi, kebersihan kabin, indikator bensin, dll..."
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPickupModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading || kondisiAmbil.trim().length < 3}
                  className="px-3 py-1.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium rounded transition-colors disabled:opacity-50"
                >
                  {loading ? "Menyimpan..." : "Simpan & Jadikan Sedang Disewa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Form Pengembalian */}
      {returnModalOpen && targetBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-md border border-slate-200 shadow-xl max-w-md w-full">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[#142b4a]">
                Catat Pengembalian Unit
              </h2>
              <button
                type="button"
                onClick={() => setReturnModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <form onSubmit={handleReturnSubmit} className="p-5 space-y-4 text-xs">
              {errorMsg && (
                <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md">
                  {errorMsg}
                </div>
              )}

              <div className="p-3 bg-slate-50 rounded border border-slate-100 space-y-1">
                <p className="font-semibold text-slate-900">
                  {targetBooking.mobil.merk} {targetBooking.mobil.model} ({targetBooking.mobil.nomorPlat})
                </p>
                <p className="text-slate-500">
                  Penyewa: {targetBooking.namaPenyewa} · Ref: {targetBooking.kodeReferensi}
                </p>
                <p className="text-[11px] text-slate-400">
                  Jadwal Selesai: {new Date(targetBooking.tanggalSelesai).toLocaleString("id-ID")}
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Catatan Kondisi Fisik Saat Pengembalian *
                </label>
                <textarea
                  required
                  rows={3}
                  value={kondisiKembali}
                  onChange={(e) => setKondisiKembali(e.target.value)}
                  placeholder="Kondisi bodi, bahan bakar kembali, kebersihan, dll..."
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Denda Keterlambatan / Kerusakan (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={dendaManual}
                  onChange={(e) => setDendaManual(Number(e.target.value))}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Tarif standar keterlambatan: Rp50.000 / jam jika melebihi jadwal sewa.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setReturnModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading || kondisiKembali.trim().length < 3}
                  className="px-3 py-1.5 bg-[#15925e] hover:bg-[#12794e] text-white font-medium rounded transition-colors disabled:opacity-50"
                >
                  {loading ? "Menyimpan..." : "Simpan & Selesaikan Sewa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminFeedbackModal feedback={feedback} onClose={() => setFeedback(null)} />
    </div>
  )
}
