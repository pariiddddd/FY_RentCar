"use client"

import { useState } from "react"
import { AdminBadge } from "./AdminBadge"
import { rupiah } from "@/lib/utils"
import { Icon } from "@/components/ui/Icon"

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
}

interface CategoryStat {
  kategori: string
  count: number
  revenue: number
  percentage: number
}

interface ReportData {
  totalBookings: number
  completedBookings: number
  totalRevenue: number
  categoryBreakdown: CategoryStat[]
  bookings: ReportBooking[]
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
  const [loading, setLoading] = useState(false)

  const handleApplyFilter = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch(`/api/admin/reports?start=${startDate}&end=${endDate}`)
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

  const handleExportCSV = () => {
    if (data.bookings.length === 0) {
      alert("Tidak ada data pesanan pada periode ini untuk diekspor.")
      return
    }

    const headers = [
      "Kode Referensi",
      "Tanggal Pemesanan",
      "Tanggal Mulai",
      "Tanggal Selesai",
      "Nama Penyewa",
      "No Telepon",
      "Kendaraan",
      "Kategori",
      "Nomor Plat",
      "Durasi (Hari)",
      "Tarif Harian (IDR)",
      "Biaya Layanan (IDR)",
      "Total Biaya (IDR)",
      "Status Pesanan",
      "Status Pembayaran",
    ]

    const rows = data.bookings.map((b) => [
      `"${b.kodeReferensi}"`,
      `"${new Date(b.dibuatPada).toISOString().slice(0, 10)}"`,
      `"${new Date(b.tanggalMulai).toISOString().slice(0, 10)}"`,
      `"${new Date(b.tanggalSelesai).toISOString().slice(0, 10)}"`,
      `"${b.namaPenyewa.replace(/"/g, '""')}"`,
      `"${b.teleponPenyewa}"`,
      `"${b.mobil.merk} ${b.mobil.model}"`,
      `"${b.mobil.kategori}"`,
      `"${b.mobil.nomorPlat}"`,
      b.jumlahHari,
      b.tarifHarian,
      b.biayaLayanan,
      b.totalBiaya,
      `"${b.status}"`,
      `"${b.statusPembayaran}"`,
    ])

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n")

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute(
      "download",
      `laporan-penyewaan-fyrent-${startDate}-sd-${endDate}.csv`
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#142b4a] tracking-tight">
            Laporan Finansial & Armada
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Rekap pendapatan, volume sewa, dan distribusi kategori armada per rentang tanggal.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#15925e] hover:bg-[#12794e] text-white text-xs font-medium rounded-md transition-colors shrink-0"
        >
          <Icon name="check" size={14} />
          <span>Ekspor Laporan (CSV)</span>
        </button>
      </div>

      {/* Date Range Filter Bar */}
      <form
        onSubmit={handleApplyFilter}
        className="bg-white p-4 rounded-md border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-end"
      >
        <div className="w-full sm:w-auto flex-1">
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Tanggal Awal Periode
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
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Tanggal Akhir Periode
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
          className="w-full sm:w-auto px-4 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-medium rounded-md transition-colors disabled:opacity-50 shrink-0"
        >
          {loading ? "Memproses..." : "Terapkan Periode"}
        </button>
      </form>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-md border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Total Pendapatan Terverifikasi
          </span>
          <p className="text-2xl font-bold text-[#15925e] mt-2">
            {rupiah(data.totalRevenue)}
          </p>
          <span className="text-[10px] text-slate-400">Status pembayaran lunas</span>
        </div>
        <div className="bg-white p-5 rounded-md border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Total Volume Pesanan
          </span>
          <p className="text-2xl font-bold text-[#142b4a] mt-2">
            {data.totalBookings} <span className="text-xs font-normal text-slate-500">pesanan</span>
          </p>
          <span className="text-[10px] text-slate-400">Seluruh status di periode ini</span>
        </div>
        <div className="bg-white p-5 rounded-md border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Pesanan Selesai Sempurna
          </span>
          <p className="text-2xl font-bold text-[#2563eb] mt-2">
            {data.completedBookings} <span className="text-xs font-normal text-slate-500">unit</span>
          </p>
          <span className="text-[10px] text-slate-400">Armada telah kembali ke garasi</span>
        </div>
      </div>

      {/* Category Breakdown Table */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-serif text-lg font-semibold text-[#142b4a]">
            Ringkasan Pendapatan & Pesanan per Kategori
          </h2>
          <span className="text-xs text-slate-400 font-mono">6 Kategori Resmi</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#f8fafc] text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Kategori Armada</th>
                <th className="py-3 px-4 text-center">Jumlah Pesanan</th>
                <th className="py-3 px-4">Total Pendapatan (IDR)</th>
                <th className="py-3 px-4">Porsi Pendapatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.categoryBreakdown.map((cat) => (
                <tr key={cat.kategori} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-900">{cat.kategori}</td>
                  <td className="py-3 px-4 text-center font-medium text-slate-800">
                    {cat.count}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    {rupiah(cat.revenue)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2 max-w-xs">
                      <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          style={{ width: `${cat.percentage}%` }}
                          className="bg-[#2563eb] h-full rounded-full"
                        />
                      </div>
                      <span className="text-[10px] font-medium text-slate-500 shrink-0">
                        {cat.percentage}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bookings Details in Period */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-serif text-lg font-semibold text-[#142b4a]">
            Rincian Transaksi pada Periode Ini
          </h2>
          <span className="text-xs text-slate-400">
            {data.bookings.length} transaksi tercatat
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#f8fafc] text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Kode Ref</th>
                <th className="py-3 px-4">Penyewa</th>
                <th className="py-3 px-4">Mobil & Kategori</th>
                <th className="py-3 px-4">Durasi</th>
                <th className="py-3 px-4">Total Biaya</th>
                <th className="py-3 px-4">Status Pesanan</th>
                <th className="py-3 px-4 text-right">Status Bayar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.bookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Tidak ada transaksi pada periode yang dipilih.
                  </td>
                </tr>
              ) : (
                data.bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {b.kodeReferensi}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{b.namaPenyewa}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">
                        {b.mobil.merk} {b.mobil.model}
                      </p>
                      <p className="text-[10px] text-slate-400">{b.mobil.kategori}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{b.jumlahHari} hari</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {rupiah(b.totalBiaya)}
                    </td>
                    <td className="py-3 px-4">
                      <AdminBadge status={b.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <AdminBadge status={b.statusPembayaran} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
