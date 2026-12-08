"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AdminBadge } from "./AdminBadge"
import { AdminConfirmModal, AdminFeedbackModal, FeedbackState } from "./AdminActionPopup"
import { rupiah } from "@/lib/utils"
import { Icon } from "@/components/ui/Icon"

interface PaymentItem {
  id: string
  kodeReferensi: string
  jumlah: number
  metode: string
  status: string
  buktiPembayaran?: string | null
  tanggalBayar: string | Date
  tanggalVerifikasi?: string | Date | null
  pemesanan: {
    id: string
    kodeReferensi: string
    namaPenyewa: string
    teleponPenyewa: string
    totalBiaya: number
    mobil: {
      merk: string
      model: string
      nomorPlat: string
    }
  }
}

export function AdminPaymentsContent({ initialPayments }: { initialPayments: PaymentItem[] }) {
  const router = useRouter()
  const [payments, setPayments] = useState<PaymentItem[]>(initialPayments)
  const [filterStatus, setFilterStatus] = useState<string>("MENUNGGU_VERIFIKASI")
  const [search, setSearch] = useState("")

  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [selectedPayment, setSelectedPayment] = useState<PaymentItem | null>(null)
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState("")
  const [loading, setLoading] = useState(false)
  const [actionError, setActionError] = useState("")
  const [confirmApprovePayment, setConfirmApprovePayment] = useState<PaymentItem | null>(null)
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)

  const filtered = payments.filter((p) => {
    const matchStatus = filterStatus === "ALL" || p.status === filterStatus
    const q = search.toLowerCase()
    const matchSearch =
      p.kodeReferensi.toLowerCase().includes(q) ||
      p.pemesanan.kodeReferensi.toLowerCase().includes(q) ||
      p.pemesanan.namaPenyewa.toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  const executeApprove = async () => {
    if (!confirmApprovePayment) return
    const target = confirmApprovePayment

    setLoading(true)
    try {
      const res = await fetch(`/api/admin/payments/${target.id}/approve`, {
        method: "POST",
      })
      const result = await res.json()

      if (result.success) {
        setPayments((prev) =>
          prev.map((item) =>
            item.id === target.id
              ? { ...item, status: "LUNAS", tanggalVerifikasi: new Date() }
              : item
          )
        )
        setConfirmApprovePayment(null)
        setFeedback({
          variant: "success",
          title: "Pembayaran Diterima & Lunas",
          message: `Pembayaran ${target.kodeReferensi} dari ${target.pemesanan.namaPenyewa} (${rupiah(target.jumlah)}) telah diverifikasi dan status pesanan kini Lunas.`,
        })
        router.refresh()
      } else {
        setConfirmApprovePayment(null)
        setFeedback({
          variant: "error",
          title: "Verifikasi Gagal",
          message: result.error || "Gagal menyetujui pembayaran.",
        })
      }
    } catch {
      setConfirmApprovePayment(null)
      setFeedback({
        variant: "error",
        title: "Terjadi Kesalahan",
        message: "Terjadi kesalahan jaringan saat memverifikasi pembayaran.",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPayment) return

    setLoading(true)
    setActionError("")

    try {
      const res = await fetch(`/api/admin/payments/${selectedPayment.id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alasan: rejectReason }),
      })
      const result = await res.json()

      if (result.success) {
        const rejectedTarget = selectedPayment
        setPayments((prev) =>
          prev.map((item) =>
            item.id === rejectedTarget.id ? { ...item, status: "DITOLAK" } : item
          )
        )
        setRejectModalOpen(false)
        setSelectedPayment(null)
        setRejectReason("")
        setFeedback({
          variant: "success",
          title: "Pembayaran Ditolak",
          message: `Bukti pembayaran ${rejectedTarget.kodeReferensi} telah ditolak. Notifikasi alasan penolakan dikirim ke ${rejectedTarget.pemesanan.namaPenyewa}.`,
        })
        router.refresh()
      } else {
        setActionError(result.error || "Gagal menolak pembayaran.")
      }
    } catch {
      setActionError("Terjadi kesalahan sistem.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#142b4a] tracking-tight">
          Verifikasi Pembayaran
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Validasi bukti transfer pelanggan dan setujui pelunasan sewa armada.
        </p>
      </div>

      {/* Filter Tabs & Search */}
      <div className="bg-white p-4 rounded-md border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {[
            { label: "Menunggu Verifikasi", value: "MENUNGGU_VERIFIKASI" },
            { label: "Lunas", value: "LUNAS" },
            { label: "Ditolak", value: "DITOLAK" },
            { label: "Semua", value: "ALL" },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilterStatus(tab.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors shrink-0 ${
                filterStatus === tab.value
                  ? "bg-[#2563eb] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Cari kode atau penyewa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs px-3 py-1.5 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
          />
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#f8fafc] text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Ref Pembayaran</th>
                <th className="py-3 px-4">Pesanan / Pelanggan</th>
                <th className="py-3 px-4">Mobil</th>
                <th className="py-3 px-4">Nominal & Metode</th>
                <th className="py-3 px-4">Bukti Transfer</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Tidak ada transaksi pembayaran pada status ini.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-mono font-medium text-slate-900">{p.kodeReferensi}</p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(p.tanggalBayar).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{p.pemesanan.namaPenyewa}</p>
                      <p className="font-mono text-[10px] text-slate-400">
                        {p.pemesanan.kodeReferensi}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">
                        {p.pemesanan.mobil.merk} {p.pemesanan.mobil.model}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {p.pemesanan.mobil.nomorPlat}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{rupiah(p.jumlah)}</p>
                      <p className="text-[10px] text-slate-400">{p.metode}</p>
                    </td>
                    <td className="py-3 px-4">
                      {p.buktiPembayaran ? (
                        <button
                          type="button"
                          onClick={() => setPreviewImage(p.buktiPembayaran || null)}
                          className="group relative inline-block rounded overflow-hidden border border-slate-200"
                        >
                          <img
                            src={p.buktiPembayaran}
                            alt="Bukti Transfer"
                            className="w-12 h-10 object-cover group-hover:opacity-80 transition-opacity"
                          />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 text-white text-[9px] font-medium transition-opacity">
                            Lihat
                          </span>
                        </button>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Tanpa lampiran</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <AdminBadge status={p.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      {p.status === "MENUNGGU_VERIFIKASI" ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmApprovePayment(p)}
                            disabled={loading}
                            className="px-2.5 py-1 text-xs font-medium text-white bg-[#15925e] hover:bg-[#12794e] rounded transition-colors disabled:opacity-50"
                          >
                            Setujui
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPayment(p)
                              setRejectModalOpen(true)
                              setRejectReason("")
                              setActionError("")
                            }}
                            disabled={loading}
                            className="px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded transition-colors disabled:opacity-50"
                          >
                            Tolak
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">
                          {p.tanggalVerifikasi
                            ? `Diverifikasi ${new Date(p.tanggalVerifikasi).toLocaleDateString("id-ID")}`
                            : "-"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Preview Bukti Bayar */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-md border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 text-sm">Bukti Transfer Pembayaran</h3>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <Icon name="x" size={18} />
              </button>
            </div>
            <div className="p-4 flex justify-center bg-slate-50 max-h-[75vh] overflow-auto">
              <img
                src={previewImage}
                alt="Bukti Transfer Resolusi Penuh"
                className="max-h-[65vh] w-auto object-contain rounded border border-slate-200"
              />
            </div>
            <div className="p-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 rounded"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tolak Pembayaran */}
      {rejectModalOpen && selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-md border border-slate-200 shadow-xl max-w-md w-full">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-rose-700">
                Tolak Bukti Pembayaran {selectedPayment.kodeReferensi}
              </h2>
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <form onSubmit={handleRejectSubmit} className="p-5 space-y-4 text-xs">
              {actionError && (
                <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md">
                  {actionError}
                </div>
              )}

              <p className="text-slate-600">
                Penyewa: <b>{selectedPayment.pemesanan.namaPenyewa}</b> (Nominal: {rupiah(selectedPayment.jumlah)})
              </p>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Alasan Penolakan Bukti Transfer *
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Contoh: Nominal transfer kurang, bukti transfer buram/tidak terbaca, atau nomor rekening tujuan salah..."
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading || rejectReason.trim().length < 3}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded transition-colors disabled:opacity-50"
                >
                  {loading ? "Menolak..." : "Tolak Pembayaran"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminConfirmModal
        open={!!confirmApprovePayment}
        title="Verifikasi Pembayaran"
        description="Pastikan nominal transfer dan bukti pembayaran sudah sesuai sebelum menyetujui pelunasan ini."
        details={
          confirmApprovePayment
            ? [
                { label: "Kode Pembayaran", value: confirmApprovePayment.kodeReferensi },
                { label: "Penyewa", value: confirmApprovePayment.pemesanan.namaPenyewa },
                {
                  label: "Kendaraan",
                  value: `${confirmApprovePayment.pemesanan.mobil.merk} ${confirmApprovePayment.pemesanan.mobil.model}`,
                },
                { label: "Metode", value: confirmApprovePayment.metode },
                { label: "Nominal", value: rupiah(confirmApprovePayment.jumlah) },
              ]
            : undefined
        }
        confirmLabel="Terima & Tandai Lunas"
        variant="success"
        loading={loading}
        onConfirm={executeApprove}
        onCancel={() => setConfirmApprovePayment(null)}
      />

      <AdminFeedbackModal feedback={feedback} onClose={() => setFeedback(null)} />
    </div>
  )
}
