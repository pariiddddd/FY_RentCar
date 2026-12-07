"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { DashboardTop } from "@/components/account/DashboardTop"
import { BookingTable } from "@/components/account/BookingTable"
import { BookingDetailModal, BookingDetailItem } from "@/components/account/BookingDetailModal"
import { PaymentModal } from "@/components/account/PaymentModal"
import { Toast } from "@/components/ui/Toast"

export function CustomerBookingsContent({
  initialBookings,
}: {
  initialBookings: BookingDetailItem[]
}) {
  const searchParams = useSearchParams()
  const detailId = searchParams.get("detail")

  const [bookings, setBookings] = useState<BookingDetailItem[]>(initialBookings)
  const [selectedDetail, setSelectedDetail] = useState<BookingDetailItem | null>(null)
  const [paymentBooking, setPaymentBooking] = useState<BookingDetailItem | null>(null)
  const [toast, setToast] = useState("")

  useEffect(() => {
    if (detailId) {
      const found = bookings.find((b) => b.id === detailId)
      if (found) {
        setSelectedDetail(found)
      }
    }
  }, [detailId, bookings])

  const refreshData = async () => {
    try {
      const res = await fetch("/api/bookings")
      const json = await res.json()
      if (json.ok) {
        setBookings(json.data)
      }
    } catch {
      // silent
    }
  }

  return (
    <div className="space-y-6">
      <DashboardTop
        title="Pemesanan Saya"
        subtitle="Semua daftar pemesanan rental mobil Anda."
      />

      <section className="bg-white rounded-md border border-slate-200/80 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
              Daftar Pemesanan
            </h2>
            <p className="text-xs text-slate-500">
              Semua booking milik akun ini. Klik Detail untuk melihat rincian atau membayar.
            </p>
          </div>
          <Link
            href="/mobil"
            className="inline-flex items-center px-4 py-2 rounded-md bg-[#2563eb] hover:bg-blue-600 text-white text-xs font-medium transition-colors self-start sm:self-auto"
          >
            Buat Pemesanan
          </Link>
        </div>

        <BookingTable
          bookings={bookings}
          onDetail={(b) => setSelectedDetail(b)}
          emptyTitle="Belum ada pemesanan"
          emptyText="Jelajahi armada kami dan buat pemesanan pertama Anda."
        />
      </section>

      {selectedDetail && (
        <BookingDetailModal
          booking={selectedDetail}
          onClose={() => setSelectedDetail(null)}
          onToast={(msg) => setToast(msg)}
          onRefresh={refreshData}
          onOpenPayment={(b) => setPaymentBooking(b)}
        />
      )}

      {paymentBooking && (
        <PaymentModal
          booking={paymentBooking}
          onClose={() => setPaymentBooking(null)}
          onSuccess={(msg) => {
            setToast(msg)
            refreshData()
          }}
        />
      )}

      <Toast text={toast} onClose={() => setToast("")} />
    </div>
  )
}
