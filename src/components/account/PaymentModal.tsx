"use client"

import { useState } from "react"
import { Icon } from "@/components/ui/Icon"
import { Button } from "@/components/ui/Button"
import { rupiah } from "@/lib/utils"

export function PaymentModal({
  booking,
  onClose,
  onSuccess,
}: {
  booking: {
    id: string
    kodeReferensi: string
    totalBiaya: number
    mobil?: { merk: string; model: string }
  }
  onClose: () => void
  onSuccess: (msg: string) => void
}) {
  const [method, setMethod] = useState("Transfer Bank BCA (8820-192-881)")
  const [fileName, setFileName] = useState("")
  const [proofUrl, setProofUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
      const reader = new FileReader()
      reader.onloadend = () => {
        setProofUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking.id,
          method,
          proofUrl: proofUrl || "bukti-transfer-simulasi.png",
        }),
      })

      const json = await res.json()
      if (!res.ok || !json.ok) {
        setError(json.message || "Gagal mengajukan pembayaran.")
        setLoading(false)
        return
      }

      onSuccess(json.message || "Bukti pembayaran berhasil diajukan!")
      onClose()
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan jaringan.")
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>Pengajuan Pembayaran</h2>
            <p>Booking {booking.kodeReferensi}</p>
          </div>
          <button onClick={onClose} aria-label="Tutup modal">
            <Icon name="x" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="detail-list" style={{ marginBottom: "20px" }}>
            <div>
              <span>Kendaraan</span>
              <b>{booking.mobil ? `${booking.mobil.merk} ${booking.mobil.model}` : "Kendaraan"}</b>
            </div>
            <div>
              <span>Total Pembayaran</span>
              <b style={{ color: "var(--blue)" }}>{rupiah(booking.totalBiaya)}</b>
            </div>
          </div>

          <div className="form-grid" style={{ marginBottom: "16px" }}>
            <label className="wide">
              <span>Metode Pembayaran</span>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                required
              >
                <option value="Transfer Bank BCA (8820-192-881 a/n FY Rent Car)">
                  BCA: 8820-192-881 (a/n FY Rent Car)
                </option>
                <option value="Transfer Bank Mandiri (111-00-9821-22 a/n FY Rent Car)">
                  Mandiri: 111-00-9821-22 (a/n FY Rent Car)
                </option>
                <option value="Transfer Bank BRI (0341-01-0021-50-2 a/n FY Rent Car)">
                  BRI: 0341-01-0021-50-2 (a/n FY Rent Car)
                </option>
                <option value="QRIS FY Rent Car">QRIS FY Rent Car</option>
              </select>
            </label>

            <label className="wide upload">
              <span>Unggah Bukti Transfer</span>
              <input
                type="file"
                accept="image/*,.pdf"
                id="proof-file"
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
              <button
                type="button"
                onClick={() => document.getElementById("proof-file")?.click()}
              >
                <Icon name="arrow" /> {fileName ? `Berkas terpilih: ${fileName}` : "Pilih foto bukti transfer"}
              </button>
              <small>Format JPG, PNG, atau PDF (maks. 5MB).</small>
            </label>
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="modal-actions">
            <Button variant="ghost" onClick={onClose} type="button">
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Mengirim..." : "Kirim Bukti Pembayaran"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

