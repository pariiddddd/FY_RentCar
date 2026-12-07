"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { DashboardTop } from "@/components/account/DashboardTop"
import { StatCard } from "@/components/account/StatCard"
import { BookingTable } from "@/components/account/BookingTable"
import { BookingDetailModal, BookingDetailItem } from "@/components/account/BookingDetailModal"
import { PaymentModal } from "@/components/account/PaymentModal"
import { Toast } from "@/components/ui/Toast"

export function CustomerOverviewContent({
  initialBookings,
  stats,
}: {
  initialBookings: BookingDetailItem[]
  stats: {
    totalBookings: number
    activeRentals: number
    pendingPayments: number
    totalDaysCompleted: number
  }
}) {
  const router = useRouter()
  const [bookings, setBookings] = useState<BookingDetailItem[]>(initialBookings)
  const [selectedDetail, setSelectedDetail] = useState<BookingDetailItem | null>(null)
  const [paymentBooking, setPaymentBooking] = useState<BookingDetailItem | null>(null)
  const [toast, setToast] = useState("")

  const refreshData = async () => {
    try {
      const res = await fetch("/api/bookings")
      const json = await res.json()
      if (json.ok) {
        setBookings(json.data)
      }
    } catch {
      router.refresh()
    }
  }

  const activeBookings = bookings.filter((b) =>
    ["MENUNGGU_KONFIRMASI", "DIKONFIRMASI", "SEDANG_DISEWA"].includes(b.status),
  )

  return (
    <div className="space-y-6">
      <DashboardTop
        title="Ringkasan Akun"
        subtitle="Kelola perjalanan dan data akun milikmu."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon="calendar"
          label="Total Pemesanan"
          value={String(stats.totalBookings)}
          note="Seluruh riwayat"
        />
        <StatCard
          icon="car"
          label="Sewa Aktif"
          value={String(stats.activeRentals)}
          note="Sedang berjalan"
        />
        <StatCard
          icon="wallet"
          label="Menunggu Pembayaran"
          value={String(stats.pendingPayments)}
          note="Perlu tindakan"
        />
        <StatCard
          icon="clock"
          label="Total Perjalanan"
          value={`${stats.totalDaysCompleted} hari`}
          note="Rental selesai"
        />
      </div>

      <section className="bg-white rounded-md border border-slate-200/80 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
              Pemesanan Aktif
            </h2>
            <p className="text-xs text-slate-500">
              Status terbaru dari pesanan Anda.
            </p>
          </div>
          <Link
            href="/mobil"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-200 text-xs font-medium text-[#142b4a] hover:bg-slate-50 transition-colors self-start sm:self-auto"
          >
            Sewa Lagi &rarr;
          </Link>
        </div>

        <BookingTable
          bookings={activeBookings}
          onDetail={(b) => setSelectedDetail(b)}
          emptyTitle="Belum ada pemesanan aktif"
          emptyText="Pemesanan yang sedang menunggu konfirmasi atau aktif akan tampil di sini."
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
