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
    annualRevenue: Array<{
      month: string
      total: number
    }>
    currentYear: number
    currentMonthIndex: number
  }
}

function formatCompactRupiah(val: number): string {
  if (val <= 0) return "Rp0"
  if (val >= 1_000_000) {
    const jt = val / 1_000_000
    return `Rp${Number.isInteger(jt) ? jt : jt.toFixed(1).replace(".", ",")}jt`
  }
  if (val >= 1_000) {
    return `Rp${Math.round(val / 1_000)}rb`
  }
  return `Rp${val}`
}

export function AdminDashboard({ data }: DashboardProps) {
  const rawMax = Math.max(...data.annualRevenue.map((m) => m.total), 1_000_000)
  const step = rawMax > 10_000_000 ? 5_000_000 : rawMax > 4_000_000 ? 2_000_000 : 1_000_000
  const maxRevenue = Math.ceil(rawMax / step) * step
  const totalYearRevenue = data.annualRevenue.reduce((sum, m) => sum + m.total, 0)
  const yTicks = [1, 0.75, 0.5, 0.25, 0].map((ratio) => Math.round(maxRevenue * ratio))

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

      {/* Grafik Pendapatan Tahunan (12 Bulan, Jan - Des) */}
      <div className="bg-white p-6 rounded-md border border-slate-200/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
              Tren Pendapatan Tahun {data.currentYear}
            </h2>
            <p className="text-xs text-slate-500">
              Akumulasi pembayaran lunas bulanan dimulai dari 1 Januari – 31 Desember {data.currentYear}.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              Total Tahun {data.currentYear}
            </span>
            <span className="text-sm font-bold text-[#142b4a]">
              {rupiah(totalYearRevenue)}
            </span>
          </div>
        </div>

        {/* Lightweight 12-Month Chart with Y-Axis & Gridlines */}
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[540px] flex gap-3 sm:gap-4 items-stretch pt-4">
            {/* Y-Axis Labels */}
            <div className="h-52 flex flex-col justify-between text-[10px] text-slate-400 font-medium text-right pr-1 pb-0.5 shrink-0">
              {yTicks.map((tick, i) => (
                <span key={i} className="leading-none">
                  {formatCompactRupiah(tick)}
                </span>
              ))}
            </div>

            {/* Plot Area */}
            <div className="flex-1 flex flex-col">
              <div className="relative h-52 border-b border-slate-200 grid grid-cols-12 gap-1.5 sm:gap-2.5 items-end px-1 sm:px-2">
                {/* Horizontal Dashed Gridlines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  {yTicks.map((_, i) => (
                    <div
                      key={i}
                      className={`w-full ${
                        i === yTicks.length - 1
                          ? "border-b border-transparent"
                          : "border-t border-dashed border-slate-200/80"
                      }`}
                    />
                  ))}
                </div>

                {/* 12 Bars (Jan - Des) */}
                {data.annualRevenue.map((item, idx) => {
                  const heightPercent =
                    item.total > 0 ? Math.max((item.total / maxRevenue) * 100, 3) : 0
                  const isCurrentMonth = idx === data.currentMonthIndex
                  return (
                    <div
                      key={item.month}
                      title={`${item.month} ${data.currentYear}: ${rupiah(item.total)}`}
                      className="relative z-10 flex flex-col items-center justify-end h-full group"
                    >
                      {item.total > 0 && (
                        <span className="text-[9px] sm:text-[10px] font-semibold mb-1.5 whitespace-nowrap text-[#142b4a]">
                          {formatCompactRupiah(item.total).replace("Rp", "")}
                        </span>
                      )}
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-[32px] rounded-t transition-all duration-300 ${
                          item.total === 0
                            ? "h-0"
                            : isCurrentMonth
                            ? "bg-[#2563eb] group-hover:bg-blue-700"
                            : "bg-[#142b4a]/85 group-hover:bg-[#142b4a]"
                        }`}
                      />
                    </div>
                  )
                })}
              </div>

              {/* X-Axis Month Labels */}
              <div className="grid grid-cols-12 gap-1.5 sm:gap-2.5 px-1 sm:px-2 pt-2.5">
                {data.annualRevenue.map((item, idx) => (
                  <span
                    key={item.month}
                    className={`text-center text-[10px] sm:text-[11px] font-medium ${
                      idx === data.currentMonthIndex
                        ? "text-[#2563eb] font-semibold"
                        : "text-slate-500"
                    }`}
                  >
                    {item.month}
                  </span>
                ))}
              </div>
            </div>
          </div>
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
