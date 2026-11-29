"use client"

import { Status } from "@/components/ui/Status"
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

  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>ID Booking</th>
            <th>Kendaraan</th>
            <th>Periode</th>
            <th>Total</th>
            <th>Status</th>
            <th>Pembayaran</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td>
                <b>{booking.kodeReferensi}</b>
              </td>
              <td>
                {booking.mobil ? `${booking.mobil.merk} ${booking.mobil.model}` : "-"}
              </td>
              <td>
                {formatDate(booking.tanggalMulai)}–{formatDate(booking.tanggalSelesai)}
              </td>
              <td>{rupiah(booking.totalBiaya)}</td>
              <td>
                <Status>{booking.status}</Status>
              </td>
              <td>
                <Status>{booking.statusPembayaran}</Status>
              </td>
              <td>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => onDetail(booking)}
                >
                  Detail
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!bookings.length && (
        <EmptyState title={emptyTitle} text={emptyText} />
      )}
    </div>
  )
}

