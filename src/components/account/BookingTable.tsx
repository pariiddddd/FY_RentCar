"use client"

import { AdminBadge } from "@/components/admin/AdminBadge"
import { EmptyState } from "./EmptyState"
import { rupiah } from "@/lib/utils"
import { BookingDetailItem } from "./BookingDetailModal"

export function BookingTable({
  bookings,
  onDetail,
  emptyTitle = "Belum ada data",
  emptyText = "Data yang sesuai akan muncul di sini.",
}: {
  bookings: BookingDetailItem[]
  onDetail: (booking: BookingDetailItem) => void
  emptyTitle?: string
  emptyText?: string
}) {
  const formatDate = (val: string | Date) => {
    const d = new Date(val)
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  if (!bookings.length) {
    return <EmptyState title={emptyTitle} text={emptyText} />
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs text-slate-700">
        <thead className="bg-[#f8fafc] text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-100">
          <tr>
            <th className="py-3 px-4">ID Booking</th>
            <th className="py-3 px-4">Kendaraan</th>
            <th className="py-3 px-4">Periode</th>
            <th className="py-3 px-4">Total</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4">Pembayaran</th>
            <th className="py-3 px-4 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {bookings.map((booking) => (
            <tr key={booking.id} className="hover:bg-slate-50/70 transition-colors">
              <td className="py-3 px-4 font-mono font-medium text-slate-900">
                {booking.kodeReferensi}
              </td>
              <td className="py-3 px-4 font-medium text-slate-900">
                {booking.mobil ? `${booking.mobil.merk} ${booking.mobil.model}` : "-"}
              </td>
              <td className="py-3 px-4 text-slate-600">
                {formatDate(booking.tanggalMulai)} – {formatDate(booking.tanggalSelesai)}
              </td>
              <td className="py-3 px-4 font-semibold text-slate-900">
                {rupiah(booking.totalBiaya)}
              </td>
              <td className="py-3 px-4">
                <AdminBadge status={booking.status} />
              </td>
              <td className="py-3 px-4">
                <AdminBadge status={booking.statusPembayaran} />
              </td>
              <td className="py-3 px-4 text-right">
                <button
                  type="button"
                  onClick={() => onDetail(booking)}
                  className="px-2.5 py-1 text-xs font-medium text-[#2563eb] bg-blue-50 hover:bg-blue-100 rounded border border-blue-200/60 transition-colors"
                >
                  Detail
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
