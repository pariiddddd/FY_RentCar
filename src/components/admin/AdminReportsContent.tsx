"use client"

import { useState } from "react"
import { AdminBadge } from "./AdminBadge"
import { rupiah } from "@/lib/utils"
import { Icon } from "@/components/ui/Icon"
import { downloadReportExcel } from "@/lib/export-report-excel"

interface ReportBooking {
  id: string
  kodeReferensi: string
  namaPenyewa: string
  teleponPenyewa: string
  tanggalMulai: string | Date
  tanggalSelesai: string | Date
  jumlahHari: number
  tarifHarian: number
  biayaLayanan: number
  totalBiaya: number
  status: string
  statusPembayaran: string
  dibuatPada: string | Date
  mobil: {
    merk: string
    model: string
    nomorPlat: string
    kategori: string
  }
  pengembalian?: {
    dendaKeterlambatan: number
  } | null
}

interface CategoryStat {
  kategori: string
  count: number
  revenue: number
  percentage: number
}

interface TopVehicleStat {
  name: string
  plat: string
  kategori: string
  count: number
  revenue: number
}

interface ReportData {
  totalBookings: number
  completedBookings: number
  cancelledBookings: number
  paidBookingsCount: number
  totalRevenue: number
  totalFines: number
  avgOrderValue: number
  completionRate: number
  categoryBreakdown: CategoryStat[]
  topVehicles: TopVehicleStat[]
  bookings: ReportBooking[]
}

function toInputDate(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function formatIdDate(dateStr: string) {
  try {
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  } catch {
    return dateStr
  }
}

export function AdminReportsContent({
  initialData,
  initialStart,
  initialEnd,
}: {
  initialData: ReportData
  initialStart: string
  initialEnd: string
}) {
  const [data, setData] = useState<ReportData>(initialData)
  const [startDate, setStartDate] = useState(initialStart)
  const [endDate, setEndDate] = useState(initialEnd)
  const [activePreset, setActivePreset] = useState<string>("this_month")
  const [loading, setLoading] = useState(false)

  const fetchReport = async (s: string, e: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/reports?start=${s}&end=${e}`)
      const result = await res.json()
      if (result.success) {
        setData(result.data)
      } else {
        alert(result.error || "Gagal mengambil data laporan")
      }
    } catch {
      alert("Terjadi kesalahan jaringan.")
    } finally {
      setLoading(false)
    }
  }

  const handleApplyFilter = async (e: React.FormEvent) => {
    e.preventDefault()
    setActivePreset("custom")
    await fetchReport(startDate, endDate)
  }

  const applyPreset = async (preset: "this_month" | "last_month" | "3_months" | "this_year") => {
    const now = new Date()
    let s: Date
    let e: Date

    if (preset === "this_month") {
      s = new Date(now.getFullYear(), now.getMonth(), 1)
      e = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    } else if (preset === "last_month") {
      s = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      e = new Date(now.getFullYear(), now.getMonth(), 0)
    } else if (preset === "3_months") {
      s = new Date(now.getFullYear(), now.getMonth() - 2, 1)
      e = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    } else {
      s = new Date(now.getFullYear(), 0, 1)
      e = new Date(now.getFullYear(), 11, 31)
    }

    const sStr = toInputDate(s)
    const eStr = toInputDate(e)
    setStartDate(sStr)
    setEndDate(eStr)
    setActivePreset(preset)
    await fetchReport(sStr, eStr)
  }

  const [exporting, setExporting] = useState(false)

  const handleExportExcel = async () => {
    setExporting(true)
    try {
      await downloadReportExcel({
        startDate,
        endDate,
        periodLabel: `${formatIdDate(startDate)} – ${formatIdDate(endDate)}`,
        totalRevenue: data.totalRevenue,
        totalFines: data.totalFines,
        avgOrderValue: data.avgOrderValue,
        totalBookings: data.totalBookings,
        completedBookings: data.completedBookings,
        cancelledBookings: data.cancelledBookings,
        paidBookingsCount: data.paidBookingsCount,
        completionRate: data.completionRate,
        categoryBreakdown: data.categoryBreakdown,
        topVehicles: data.topVehicles,
        bookings: data.bookings,
      })
    } catch {
      alert("Gagal membuat file Excel.")
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6 print:space-y-4">
      {/* Print-Only Formal Letterhead */}
      <div className="hidden print:block border-b-2 border-[#142b4a] pb-3 mb-4">
        <div className="flex items-end justify-between">
          <div>
            <span className="block text-[9px] uppercase tracking-[0.2em] text-[#2563eb] font-semibold">
              Laporan Resmi Perusahaan
            </span>
            <h1 className="font-serif text-2xl font-bold text-[#142b4a] leading-tight">
              FY Rent Car · Padang
            </h1>
            <p className="text-[11px] text-slate-600">
              Laporan Kinerja Finansial &amp; Operasional Armada
            </p>
          </div>
          <div className="text-right text-[11px] text-slate-600">
            <p className="font-semibold text-[#142b4a]">
              Periode: {formatIdDate(startDate)} – {formatIdDate(endDate)}
            </p>
            <p>
              Dicetak:{" "}
              {new Date().toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Screen Title & Actions */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="block text-[10px] uppercase tracking-[0.2em] text-[#2563eb] font-semibold">
            Ringkasan Eksekutif
          </span>
          <h1 className="font-serif text-3xl font-semibold text-[#142b4a] tracking-tight mt-0.5">
            Laporan Finansial &amp; Armada
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Periode {formatIdDate(startDate)} – {formatIdDate(endDate)}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 text-[#142b4a] border border-slate-200 text-xs font-medium rounded-md transition-colors"
          >
            <Icon name="chart" size={14} />
            <span>Cetak / PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={exporting}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#15925e] hover:bg-[#12794e] text-white text-xs font-medium rounded-md transition-colors disabled:opacity-50"
          >
            <Icon name="check" size={14} />
            <span>{exporting ? "Menyiapkan Excel..." : "Ekspor Excel (.xlsx)"}</span>
          </button>
        </div>
      </div>

      {/* Period Filter & Quick Presets */}
      <div className="print:hidden bg-white p-4 rounded-md border border-slate-200/80 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-500 mr-1">
            Periode Cepat:
          </span>
          {[
            { id: "this_month", label: "Bulan Ini" },
            { id: "last_month", label: "Bulan Lalu" },
            { id: "3_months", label: "3 Bulan Terakhir" },
            { id: "this_year", label: "Tahun Ini" },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={loading}
              onClick={() => applyPreset(p.id as any)}
              className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                activePreset === p.id
                  ? "bg-[#142b4a] text-white border-[#142b4a]"
                  : "bg-[#f8fafc] text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleApplyFilter}
          className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-3 items-end"
        >
          <div className="w-full sm:w-auto flex-1">
            <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
              Tanggal Awal
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
            />
          </div>
          <div className="w-full sm:w-auto flex-1">
            <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
              Tanggal Akhir
            </label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-medium rounded-md transition-colors disabled:opacity-50 shrink-0"
          >
            {loading ? "Memuat..." : "Terapkan Tanggal"}
          </button>
        </form>
      </div>

      {/* 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 gap-4 print:gap-2.5">
        <div className="bg-white p-5 print:p-3 rounded-md border border-slate-200/80">
          <span className="text-[10px] print:text-[9px] font-semibold tracking-wider text-slate-500 uppercase">
            Total Pendapatan Lunas
          </span>
          <p className="text-2xl print:text-base font-bold text-[#15925e] mt-2 print:mt-1">
            {rupiah(data.totalRevenue)}
          </p>
          <span className="text-[11px] print:text-[9px] text-slate-400 mt-1 block">
            {data.paidBookingsCount} transaksi terbayar
            {data.totalFines > 0 ? ` (+denda ${rupiah(data.totalFines)})` : ""}
          </span>
        </div>

        <div className="bg-white p-5 print:p-3 rounded-md border border-slate-200/80">
          <span className="text-[10px] print:text-[9px] font-semibold tracking-wider text-slate-500 uppercase">
            Rata-rata Transaksi
          </span>
          <p className="text-2xl print:text-base font-bold text-[#142b4a] mt-2 print:mt-1">
            {rupiah(data.avgOrderValue)}
          </p>
          <span className="text-[11px] print:text-[9px] text-slate-400 mt-1 block">
            Nilai rata-rata sewa lunas
          </span>
        </div>

        <div className="bg-white p-5 print:p-3 rounded-md border border-slate-200/80">
          <span className="text-[10px] print:text-[9px] font-semibold tracking-wider text-slate-500 uppercase">
            Volume Pesanan
          </span>
          <p className="text-2xl print:text-base font-bold text-[#142b4a] mt-2 print:mt-1">
            {data.totalBookings}{" "}
            <span className="text-xs print:text-[10px] font-normal text-slate-500">pesanan</span>
          </p>
          <span className="text-[11px] print:text-[9px] text-slate-400 mt-1 block">
            {data.cancelledBookings} dibatalkan / ditolak
          </span>
        </div>

        <div className="bg-white p-5 print:p-3 rounded-md border border-slate-200/80">
          <span className="text-[10px] print:text-[9px] font-semibold tracking-wider text-slate-500 uppercase">
            Tingkat Penyelesaian
          </span>
          <p className="text-2xl print:text-base font-bold text-[#2563eb] mt-2 print:mt-1">
            {data.completionRate}%
          </p>
          <span className="text-[11px] print:text-[9px] text-slate-400 mt-1 block">
            {data.completedBookings} dari {data.totalBookings} unit selesai
          </span>
        </div>
      </div>

      {/* 2-Column Analytical Grid: Category Performance + Top 5 Vehicles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 print:grid-cols-2 gap-6 print:gap-3 print:break-inside-avoid">
        {/* Category Breakdown */}
        <div className="bg-white rounded-md border border-slate-200/80 overflow-hidden">
          <div className="p-5 print:p-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg print:text-base font-semibold text-[#142b4a]">
                Kontribusi per Kategori
              </h2>
              <p className="text-[11px] print:text-[9px] text-slate-400">
                Distribusi pendapatan 6 kategori armada
              </p>
            </div>
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              6 Kategori
            </span>
          </div>

          <div className="p-5 print:p-3 space-y-4 print:space-y-2">
            {data.categoryBreakdown.map((cat) => (
              <div key={cat.kategori} className="space-y-1.5 print:space-y-1">
                <div className="flex items-center justify-between text-xs print:text-[10px]">
                  <div>
                    <span className="font-semibold text-[#142b4a]">{cat.kategori}</span>
                    <span className="text-[11px] print:text-[9px] text-slate-400 ml-2">
                      ({cat.count} pesanan)
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-slate-900">
                      {rupiah(cat.revenue)}
                    </span>
                    <span className="text-[10px] print:text-[9px] text-slate-400 ml-1.5">
                      {cat.percentage}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 print:h-1.5 overflow-hidden">
                  <div
                    style={{ width: `${cat.percentage}%` }}
                    className="bg-[#2563eb] h-full rounded-full transition-all duration-300"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top 5 Vehicles */}
        <div className="bg-white rounded-md border border-slate-200/80 overflow-hidden">
          <div className="p-5 print:p-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg print:text-base font-semibold text-[#142b4a]">
                Armada Paling Diminati
              </h2>
              <p className="text-[11px] print:text-[9px] text-slate-400">
                5 unit dengan omzet tertinggi di periode ini
              </p>
            </div>
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              Top 5 Unit
            </span>
          </div>

          {data.topVehicles.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              Belum ada aktivitas penyewaan unit pada periode ini.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.topVehicles.map((v, idx) => (
                <div
                  key={`${v.plat}-${idx}`}
                  className="px-5 py-3.5 print:px-3 print:py-2 flex items-center justify-between gap-3 hover:bg-slate-50/60"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 print:w-5 print:h-5 rounded-full bg-[#f5f7fa] border border-slate-200 text-[#142b4a] text-[11px] print:text-[9px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs print:text-[10px] font-semibold text-[#142b4a] truncate">
                        {v.name}
                      </p>
                      <p className="text-[10px] print:text-[9px] text-slate-400">
                        {v.kategori} · <span className="font-mono">{v.plat}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs print:text-[10px] font-bold text-[#142b4a]">
                      {rupiah(v.revenue)}
                    </p>
                    <p className="text-[10px] print:text-[9px] text-slate-400">{v.count}× disewa</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bookings Details Table */}
      <div className="bg-white rounded-md border border-slate-200/80 overflow-hidden">
        <div className="p-5 print:p-3 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg print:text-base font-semibold text-[#142b4a]">
              Rincian Transaksi Periode Ini
            </h2>
            <p className="text-[11px] print:text-[9px] text-slate-400">
              Daftar seluruh pemesanan masuk dalam rentang tanggal terpilih
            </p>
          </div>
          <span className="text-xs print:text-[10px] font-medium text-slate-500">
            {data.bookings.length} transaksi
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs print:text-[10px] text-slate-700">
            <thead className="bg-[#f8fafc] text-slate-500 font-semibold uppercase text-[10px] print:text-[9px] tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-4 print:py-2 print:px-2.5">Kode Ref</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5">Tanggal</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5">Penyewa</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5">Mobil &amp; Kategori</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5">Durasi</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5">Total (+Denda)</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5">Status Pesanan</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5 text-right">Status Bayar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.bookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    Tidak ada transaksi pada periode yang dipilih.
                  </td>
                </tr>
              ) : (
                data.bookings.map((b) => {
                  const fine = b.pengembalian?.dendaKeterlambatan || 0
                  return (
                    <tr key={b.id} className="hover:bg-slate-50/70 transition-colors print:break-inside-avoid">
                      <td className="py-3 px-4 print:py-1.5 print:px-2.5 font-mono font-medium text-slate-900">
                        {b.kodeReferensi}
                      </td>
                      <td className="py-3 px-4 print:py-1.5 print:px-2.5 text-slate-500 whitespace-nowrap">
                        {new Date(b.dibuatPada).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </td>
                      <td className="py-3 px-4 print:py-1.5 print:px-2.5 font-medium text-slate-900">
                        {b.namaPenyewa}
                      </td>
                      <td className="py-3 px-4 print:py-1.5 print:px-2.5">
                        <p className="font-medium text-slate-900">
                          {b.mobil.merk} {b.mobil.model}
                        </p>
                        <p className="text-[10px] print:text-[8px] text-slate-400">{b.mobil.kategori}</p>
                      </td>
                      <td className="py-3 px-4 print:py-1.5 print:px-2.5 text-slate-600 whitespace-nowrap">
                        {b.jumlahHari} hari
                      </td>
                      <td className="py-3 px-4 print:py-1.5 print:px-2.5 whitespace-nowrap">
                        <span className="font-semibold text-slate-900">
                          {rupiah(b.totalBiaya + fine)}
                        </span>
                        {fine > 0 && (
                          <span className="block text-[10px] print:text-[8px] text-rose-600">
                            incl. denda {rupiah(fine)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 print:py-1.5 print:px-2.5">
                        <AdminBadge status={b.status} />
                      </td>
                      <td className="py-3 px-4 print:py-1.5 print:px-2.5 text-right">
                        <AdminBadge status={b.statusPembayaran} />
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
            {data.bookings.length > 0 && (
              <tfoot className="bg-[#f8fafc] border-t border-slate-200 text-xs print:text-[10px]">
                <tr>
                  <td colSpan={5} className="py-3 px-4 print:py-2 print:px-2.5 font-semibold text-[#142b4a]">
                    Total Pendapatan Terverifikasi (Lunas)
                  </td>
                  <td colSpan={3} className="py-3 px-4 print:py-2 print:px-2.5 font-bold text-[#15925e] text-sm print:text-xs">
                    {rupiah(data.totalRevenue)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Print-Only Formal Signature Block */}
      <div className="hidden print:flex justify-end pt-6 print:break-inside-avoid">
        <div className="text-center w-52 text-[11px] text-slate-700">
          <p>
            Padang,{" "}
            {new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <p className="font-semibold text-[#142b4a] mt-0.5">Mengetahui, Pemilik FY Rent Car</p>
          <div className="h-14" />
          <div className="border-t border-slate-400 pt-1 font-medium text-[#142b4a]">
            ( ________________________ )
          </div>
        </div>
      </div>
    </div>
  )
}
