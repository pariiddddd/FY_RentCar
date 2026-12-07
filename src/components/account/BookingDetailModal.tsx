"use client"

import { useState } from "react"
import { Icon } from "@/components/ui/Icon"
import { AdminBadge } from "@/components/admin/AdminBadge"
import { rupiah } from "@/lib/utils"

export type BookingDetailItem = {
  id: string
  kodeReferensi: string
  tanggalMulai: string | Date
  tanggalSelesai: string | Date
  lokasi: string
  totalBiaya: number
  status: string
  statusPembayaran: string
  catatan?: string | null
  dibuatPada: string | Date
  namaPenyewa: string
  mobil?: {
    id: string
    merk: string
    model: string
  }
}

export function BookingDetailModal({
  booking,
  onClose,
  onToast,
  onRefresh,
  onOpenPayment,
}: {
  booking: BookingDetailItem
  onClose: () => void
  onToast: (msg: string) => void
  onRefresh: () => void
  onOpenPayment?: (b: BookingDetailItem) => void
}) {
  const [cancelling, setCancelling] = useState(false)

  const handleCancel = async () => {
    if (!confirm(`Apakah Anda yakin ingin membatalkan pemesanan ${booking.kodeReferensi}?`)) {
      return
    }

    setCancelling(true)
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      })
      const json = await res.json()
      if (!res.ok || !json.ok) {
        onToast(json.message || "Gagal membatalkan pemesanan.")
      } else {
        onToast("Pemesanan berhasil dibatalkan.")
        onRefresh()
        onClose()
      }
    } catch {
      onToast("Terjadi kesalahan koneksi.")
    } finally {
      setCancelling(false)
    }
  }

  const formatDate = (val: string | Date) => {
    const d = new Date(val)
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onMouseDown={onClose}
    >
      <div
        className="bg-white rounded-md border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Detail Pemesanan
            </span>
            <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
              {booking.kodeReferensi}
            </h2>
            <p className="text-[11px] text-slate-400">
              Dibuat {formatDate(booking.dibuatPada)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <div className="p-6 divide-y divide-slate-100 text-xs">
          <div className="py-2.5 flex justify-between">
            <span className="text-slate-500">Pelanggan</span>
            <b className="text-slate-900">{booking.namaPenyewa}</b>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-slate-500">Kendaraan</span>
            <b className="text-slate-900">
              {booking.mobil ? `${booking.mobil.merk} ${booking.mobil.model}` : "-"}
            </b>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-slate-500">Periode</span>
            <b className="text-slate-900">
              {formatDate(booking.tanggalMulai)} – {formatDate(booking.tanggalSelesai)}
            </b>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-slate-500">Lokasi</span>
            <b className="text-slate-900">{booking.lokasi}</b>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-slate-500">Total Biaya</span>
            <b className="text-sm font-bold text-[#142b4a]">{rupiah(booking.totalBiaya)}</b>
          </div>
          <div className="py-2.5 flex justify-between items-center">
            <span className="text-slate-500">Status Pesanan</span>
            <AdminBadge status={booking.status} />
          </div>
          <div className="py-2.5 flex justify-between items-center">
            <span className="text-slate-500">Status Pembayaran</span>
            <AdminBadge status={booking.statusPembayaran} />
          </div>
        </div>

        <div className="p-5 border-t border-slate-100 bg-[#f8fafc] flex flex-wrap items-center justify-end gap-2.5">
          {booking.status === "MENUNGGU_KONFIRMASI" && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelling}
              className="px-3.5 py-2 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium transition-colors disabled:opacity-50"
            >
              {cancelling ? "Membatalkan..." : "Batalkan Pemesanan"}
            </button>
          )}

          {booking.status === "DIKONFIRMASI" &&
            booking.statusPembayaran !== "LUNAS" &&
            booking.statusPembayaran !== "MENUNGGU_VERIFIKASI" &&
            onOpenPayment && (
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onOpenPayment(booking)
                }}
                className="px-4 py-2 rounded-md bg-[#2563eb] hover:bg-blue-600 text-white text-xs font-medium transition-colors"
              >
                Ajukan Pembayaran
              </button>
            )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}
