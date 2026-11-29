import Link from "next/link"
import { AdminBadge } from "./AdminBadge"
import { rupiah } from "@/lib/utils"

interface DashboardProps {
  data: {
    pendingOrdersCount: number
    activeRentalsCount: number
    monthlyRevenue: number
    latestOrders: Array<{
      id: string
      kodeReferensi: string
      namaPenyewa: string
      totalBiaya: number
      status: string
      dibuatPada: Date
      mobil: {
        merk: string
        model: string
        nomorPlat: string
      }
    }>
    sixMonthsRevenue: Array<{
      month: string
      total: number
    }>
  }
}

export function AdminDashboard({ data }: DashboardProps) {
  const maxRevenue = Math.max(...data.sixMonthsRevenue.map((m) => m.total), 1000000)

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#142b4a] tracking-tight">
          Ringkasan Operasional
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Pantau volume pesanan, status persewaan mobil, dan pertumbuhan pendapatan.
        </p>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Pesanan Menunggu */}
        <div className="bg-white p-5 rounded-md border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Pesanan Menunggu
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-[#142b4a]">
              {data.pendingOrdersCount}
            </span>
            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60 font-medium">
              Perlu Konfirmasi
            </span>
          </div>
        </div>

        {/* Mobil Sedang Disewa */}
        <div className="bg-white p-5 rounded-md border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Mobil Sedang Disewa
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-[#142b4a]">
              {data.activeRentalsCount}
            </span>
            <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded border border-purple-200/60 font-medium">
              Di Jalan
            </span>
          </div>
        </div>

        {/* Pendapatan Bulan Ini */}
        <div className="bg-white p-5 rounded-md border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Pendapatan Bulan Ini
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#15925e]">
              {rupiah(data.monthlyRevenue)}
            </span>
            <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60 font-medium">
              Lunas
            </span>
          </div>
        </div>
      </div>

      {/* Grafik Pendapatan 6 Bulan */}
      <div className="bg-white p-6 rounded-md border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
              Tren Pendapatan 6 Bulan Terakhir
            </h2>
            <p className="text-xs text-slate-500">
              Akumulasi pembayaran sewa terverifikasi per bulan.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-400">IDR (Rupiah)</span>
        </div>

        {/* Lightweight SVG Bar Chart */}
        <div className="h-56 w-full flex items-end gap-2 sm:gap-6 pt-8 pb-4 px-2 border-b border-slate-100">
          {data.sixMonthsRevenue.map((item, idx) => {
            const heightPercent = Math.max(Math.round((item.total / maxRevenue) * 100), 4)
            return (
              <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                <span className="text-[10px] font-medium text-slate-500 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {rupiah(item.total)}
                </span>
                <div className="w-full max-w-[48px] bg-slate-100 rounded-t-sm h-full flex items-end overflow-hidden">
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] transition-all rounded-t-sm"
                  />
                </div>
                <span className="text-[11px] text-slate-600 mt-2 font-medium">
                  {item.month}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 5 Pesanan Terbaru */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
              5 Pesanan Terbaru
            </h2>
            <p className="text-xs text-slate-500">
              Transaksi terakhir yang masuk ke dalam sistem.
            </p>
          </div>
          <Link
            href="/admin/pesanan"
            className="text-xs font-semibold text-[#2563eb] hover:underline"
          >
            Lihat Semua Pesanan &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#f8fafc] text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Kode Referensi</th>
                <th className="py-3 px-4">Penyewa</th>
                <th className="py-3 px-4">Kendaraan</th>
                <th className="py-3 px-4">Total Biaya</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.latestOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Belum ada pesanan terbaru.
                  </td>
                </tr>
              ) : (
                data.latestOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {order.kodeReferensi}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {order.namaPenyewa}
                    </td>
                    <td className="py-3 px-4">
                      {order.mobil.merk} {order.mobil.model}{" "}
                      <span className="text-slate-400 text-[10px]">
                        ({order.mobil.nomorPlat})
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {rupiah(order.totalBiaya)}
                    </td>
                    <td className="py-3 px-4">
                      <AdminBadge status={order.status} />
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400">
                      {new Date(order.dibuatPada).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                      })}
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
