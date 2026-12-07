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
    <div className="space-y-6">
      <DashboardTop
        title="Riwayat Penyewaan"
        subtitle="Daftar perjalanan yang telah selesai atau dibatalkan."
      />

      <section className="bg-white rounded-md border border-slate-200/80 overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
            Arsip Penyewaan
          </h2>
          <p className="text-xs text-slate-500">
            Booking selesai, dibatalkan, atau ditolak.
          </p>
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
    </div>
  )
}
