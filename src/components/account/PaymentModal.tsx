"use client"

import { useState } from "react"
import { Icon } from "@/components/ui/Icon"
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
  const [method, setMethod] = useState("Transfer Bank BCA (8820-192-881 a/n FY Rent Car)")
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
              {booking.kodeReferensi}
            </span>
            <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
              Pengajuan Pembayaran
            </h2>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="p-3.5 rounded-md bg-[#f5f7fa] border border-slate-200/80 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Kendaraan</span>
              <b className="text-[#142b4a]">
                {booking.mobil ? `${booking.mobil.merk} ${booking.mobil.model}` : "Kendaraan"}
              </b>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-slate-500">Total Pembayaran</span>
              <b className="text-base font-bold text-[#2563eb]">
                {rupiah(booking.totalBiaya)}
              </b>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
              Metode Pembayaran
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              required
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md bg-white focus:outline-hidden focus:border-[#2563eb]"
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
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
              Unggah Bukti Transfer
            </label>
            <input
              type="file"
              accept="image/*,.pdf"
              id="proof-file"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => document.getElementById("proof-file")?.click()}
              className="w-full py-3 px-4 rounded-md border border-dashed border-slate-300 bg-[#f5f7fa] hover:border-[#2563eb] text-[#2563eb] font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Icon name="arrow" size={14} />
              <span>{fileName ? `Berkas terpilih: ${fileName}` : "Pilih foto bukti transfer"}</span>
            </button>
            <small className="block text-[10px] text-slate-400 mt-1">
              Format JPG, PNG, atau PDF (maks. 5MB).
            </small>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-md bg-[#2563eb] hover:bg-blue-600 text-white text-xs font-medium transition-colors disabled:opacity-50"
            >
              {loading ? "Mengirim..." : "Kirim Bukti Pembayaran"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
