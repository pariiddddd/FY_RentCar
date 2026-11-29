"use client"

import { useState } from "react"
import { Icon } from "@/components/ui/Icon"
import { Button } from "@/components/ui/Button"
import { Status } from "@/components/ui/Status"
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
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>{booking.kodeReferensi}</h2>
            <p>Dibuat {formatDate(booking.dibuatPada)}</p>
          </div>
          <button onClick={onClose} aria-label="Tutup modal">
            <Icon name="x" />
          </button>
        </div>

        <div className="detail-list">
          <div>
            <span>Pelanggan</span>
            <b>{booking.namaPenyewa}</b>
          </div>
          <div>
            <span>Kendaraan</span>
            <b>
              {booking.mobil ? `${booking.mobil.merk} ${booking.mobil.model}` : "-"}
            </b>
          </div>
          <div>
            <span>Periode</span>
            <b>
              {formatDate(booking.tanggalMulai)}–{formatDate(booking.tanggalSelesai)}
            </b>
          </div>
          <div>
            <span>Lokasi</span>
            <b>{booking.lokasi}</b>
          </div>
          <div>
            <span>Total</span>
            <b>{rupiah(booking.totalBiaya)}</b>
          </div>
          <div>
            <span>Status</span>
            <Status>{booking.status}</Status>
          </div>
          <div>
            <span>Pembayaran</span>
            <Status>{booking.statusPembayaran}</Status>
          </div>
        </div>

        <div className="modal-actions">
          {booking.status === "MENUNGGU_KONFIRMASI" && (
            <Button
              variant="danger"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? "Membatalkan..." : "Batalkan Pemesanan"}
            </Button>
          )}

          {booking.status === "DIKONFIRMASI" &&
            booking.statusPembayaran !== "LUNAS" &&
            booking.statusPembayaran !== "MENUNGGU_VERIFIKASI" &&
            onOpenPayment && (
              <Button
                onClick={() => {
                  onClose()
                  onOpenPayment(booking)
                }}
              >
                Ajukan Pembayaran
              </Button>
            )}

          <Button variant="ghost" onClick={onClose}>
            Tutup
          </Button>
        </div>
      </div>
    </div>
  )
}

