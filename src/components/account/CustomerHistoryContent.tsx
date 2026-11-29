"use client"

import { useState } from "react"
import { DashboardTop } from "@/components/account/DashboardTop"
import { BookingTable } from "@/components/account/BookingTable"
import { BookingDetailModal, BookingDetailItem } from "@/components/account/BookingDetailModal"
import { Toast } from "@/components/ui/Toast"

export function CustomerHistoryContent({
  initialBookings,
}: {
  initialBookings: BookingDetailItem[]
}) {
  const [bookings, setBookings] = useState<BookingDetailItem[]>(initialBookings)
  const [selectedDetail, setSelectedDetail] = useState<BookingDetailItem | null>(null)
  const [toast, setToast] = useState("")

  const refreshData = async () => {
    try {
      const res = await fetch("/api/bookings")
      const json = await res.json()
      if (json.ok) {
        setBookings(
          json.data.filter((b: any) =>
            ["SELESAI", "DIBATALKAN", "DITOLAK"].includes(b.status),
          ),
        )
      }
    } catch {
      // silent
    }
  }

  return (
    <>
      <DashboardTop
        title="Riwayat Penyewaan"
        subtitle="Daftar perjalanan yang telah selesai atau dibatalkan."
      />

      <section className="table-card">
        <div className="table-head">
          <div>
            <h3>Riwayat penyewaan</h3>
            <p>Booking selesai, dibatalkan, atau ditolak.</p>
          </div>
        </div>

        <BookingTable
          bookings={bookings}
          onDetail={(b) => setSelectedDetail(b)}
          emptyTitle="Belum ada riwayat"
          emptyText="Penyewaan yang telah selesai atau dibatalkan akan tercatat di sini."
        />
      </section>

      {selectedDetail && (
        <BookingDetailModal
          booking={selectedDetail}
          onClose={() => setSelectedDetail(null)}
          onToast={(msg) => setToast(msg)}
          onRefresh={refreshData}
        />
      )}

      <Toast text={toast} onClose={() => setToast("")} />
    </>
  )
}

