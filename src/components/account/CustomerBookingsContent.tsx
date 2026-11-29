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
    <>
      <DashboardTop
        title="Pemesanan Saya"
        subtitle="Semua daftar pemesanan rental mobil Anda."
      />

      <section className="table-card">
        <div className="table-head">
          <div>
            <h3>Pemesanan saya</h3>
            <p>Semua booking milik akun ini.</p>
          </div>
          <Link href="/catalog" className="btn btn-primary">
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
    </>
  )
}

