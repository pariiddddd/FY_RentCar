"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AdminBadge } from "./AdminBadge"
import { AdminConfirmModal, AdminFeedbackModal, FeedbackState } from "./AdminActionPopup"
import { rupiah } from "@/lib/utils"
import { Icon } from "@/components/ui/Icon"

interface Booking {
  id: string
  kodeReferensi: string
  namaPenyewa: string
  emailPenyewa: string
  teleponPenyewa: string
  alamatPenyewa: string
  tanggalMulai: string | Date
  tanggalSelesai: string | Date
  jumlahHari: number
  tarifHarian: number
  biayaLayanan: number
  totalBiaya: number
  status: string
  statusPembayaran: string
  catatan?: string | null
  dibuatPada: string | Date
  mobil: {
    merk: string
    model: string
    nomorPlat: string
    gambarUtama: string
    kategori: string
  }
  pembayaran?: Array<{
    id: string
    jumlah: number
    status: string
    metode: string
    buktiPembayaran?: string | null
  }>
}

const STATUS_FILTERS = [
  { label: "Semua Status", value: "ALL" },
  { label: "Menunggu Konfirmasi", value: "MENUNGGU_KONFIRMASI" },
  { label: "Dikonfirmasi", value: "DIKONFIRMASI" },
  { label: "Sedang Disewa", value: "SEDANG_DISEWA" },
  { label: "Selesai", value: "SELESAI" },
  { label: "Ditolak", value: "DITOLAK" },
  { label: "Dibatalkan", value: "DIBATALKAN" },
]

export function AdminBookingsContent({ initialBookings }: { initialBookings: Booking[] }) {
  const router = useRouter()
  const [bookings, setBookings] = useState<Booking[]>(initialBookings)
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [search, setSearch] = useState("")

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState("")
  const [loadingAction, setLoadingAction] = useState(false)
  const [actionError, setActionError] = useState("")
  const [confirmTarget, setConfirmTarget] = useState<Booking | null>(null)
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)

  const filtered = bookings.filter((b) => {
    const matchStatus = statusFilter === "ALL" || b.status === statusFilter
    const q = search.toLowerCase()
    const matchSearch =
      b.kodeReferensi.toLowerCase().includes(q) ||
      b.namaPenyewa.toLowerCase().includes(q) ||
      b.emailPenyewa.toLowerCase().includes(q) ||
      b.mobil.nomorPlat.toLowerCase().includes(q) ||
      `${b.mobil.merk} ${b.mobil.model}`.toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  const executeConfirm = async () => {
    if (!confirmTarget) return
    const target = confirmTarget

    setLoadingAction(true)
    setActionError("")

    try {
      const res = await fetch(`/api/admin/bookings/${target.id}/confirm`, {
        method: "POST",
      })
      const result = await res.json()

      if (result.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === target.id ? { ...b, status: "DIKONFIRMASI" } : b))
        )
        if (selectedBooking?.id === target.id) {
          setSelectedBooking((prev) => (prev ? { ...prev, status: "DIKONFIRMASI" } : null))
        }
        setConfirmTarget(null)
        setFeedback({
          variant: "success",
          title: "Pesanan Dikonfirmasi",
          message: `Pesanan ${target.kodeReferensi} untuk ${target.mobil.merk} ${target.mobil.model} telah dikonfirmasi dan email notifikasi dikirim ke pelanggan.`,
        })
        router.refresh()
      } else {
        setConfirmTarget(null)
        setFeedback({
          variant: "error",
          title: "Konfirmasi Ditolak",
          message: result.error || "Gagal mengonfirmasi pesanan.",
        })
      }
    } catch {
      setConfirmTarget(null)
      setFeedback({
        variant: "error",
        title: "Terjadi Kesalahan",
        message: "Terjadi kesalahan jaringan saat mengonfirmasi pesanan.",
      })
    } finally {
      setLoadingAction(false)
    }
  }

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedBooking) return

    setLoadingAction(true)
    setActionError("")

    try {
      const res = await fetch(`/api/admin/bookings/${selectedBooking.id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alasan: rejectReason }),
      })
      const result = await res.json()

      if (result.success) {
        const rejectedTarget = selectedBooking
        setBookings((prev) =>
          prev.map((b) =>
            b.id === rejectedTarget.id
              ? { ...b, status: "DITOLAK", catatan: rejectReason }
              : b
          )
        )
        setSelectedBooking((prev) =>
          prev ? { ...prev, status: "DITOLAK", catatan: rejectReason } : null
        )
        setRejectModalOpen(false)
        setRejectReason("")
        setFeedback({
          variant: "success",
          title: "Pesanan Ditolak",
          message: `Pesanan ${rejectedTarget.kodeReferensi} telah ditolak beserta alasan penolakan dan notifikasi telah dikirim ke ${rejectedTarget.namaPenyewa}.`,
        })
        router.refresh()
      } else {
        setActionError(result.error || "Gagal menolak pesanan.")
      }
    } catch {
      setActionError("Terjadi kesalahan sistem.")
    } finally {
      setLoadingAction(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#142b4a] tracking-tight">
          Kelola Pesanan Sewa
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Tinjau pengajuan sewa, lakukan konfirmasi, atau tolak pesanan dengan alasan yang jelas.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-md border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="Cari kode, penyewa, atau plat mobil..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-500 shrink-0">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs px-3 py-2 border border-slate-200 rounded-md bg-white focus:outline-hidden focus:border-[#2563eb]"
          >
            {STATUS_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#f8fafc] text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Kode Referensi</th>
                <th className="py-3 px-4">Penyewa</th>
                <th className="py-3 px-4">Kendaraan</th>
                <th className="py-3 px-4">Jadwal Sewa</th>
                <th className="py-3 px-4">Total Biaya</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Tidak ada pesanan yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {b.kodeReferensi}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{b.namaPenyewa}</p>
                      <p className="text-[10px] text-slate-400">{b.teleponPenyewa}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">
                        {b.mobil.merk} {b.mobil.model}
                      </p>
                      <p className="text-[10px] text-slate-400">{b.mobil.nomorPlat}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-800">
                        {new Date(b.tanggalMulai).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}{" "}
                        –{" "}
                        {new Date(b.tanggalSelesai).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                      <p className="text-[10px] text-slate-400">{b.jumlahHari} hari</p>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {rupiah(b.totalBiaya)}
                    </td>
                    <td className="py-3 px-4">
                      <AdminBadge status={b.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded border border-slate-200 transition-colors"
                        >
                          Detail
                        </button>
                        {b.status === "MENUNGGU_KONFIRMASI" && (
                          <>
                            <button
                              type="button"
                              onClick={() => setConfirmTarget(b)}
                              disabled={loadingAction}
                              className="px-2.5 py-1 text-xs font-medium text-white bg-[#2563eb] hover:bg-[#1d4ed8] rounded transition-colors disabled:opacity-50"
                            >
                              Konfirmasi
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedBooking(b)
                                setRejectModalOpen(true)
                                setRejectReason("")
                                setActionError("")
                              }}
                              disabled={loadingAction}
                              className="px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded transition-colors disabled:opacity-50"
                            >
                              Tolak
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Pesanan */}
      {selectedBooking && !rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-md border border-slate-200 shadow-xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">
                  Detail Pemesanan
                </span>
                <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
                  {selectedBooking.kodeReferensi}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs">
              {/* Status Header */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-md border border-slate-100">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                    Status Pesanan
                  </span>
                  <div className="mt-1">
                    <AdminBadge status={selectedBooking.status} />
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                    Status Bayar
                  </span>
                  <div className="mt-1">
                    <AdminBadge status={selectedBooking.statusPembayaran} />
                  </div>
                </div>
              </div>

              {/* Data Penyewa */}
              <div>
                <h3 className="font-semibold text-slate-900 border-b border-slate-100 pb-1 mb-2">
                  Informasi Penyewa
                </h3>
                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Nama Lengkap</span>
                    <span className="font-medium text-slate-900">{selectedBooking.namaPenyewa}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Nomor Telepon</span>
                    <span className="font-medium text-slate-900">{selectedBooking.teleponPenyewa}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Alamat Email</span>
                    <span className="font-medium text-slate-900">{selectedBooking.emailPenyewa}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Alamat Domisili</span>
                    <span className="font-medium text-slate-900">{selectedBooking.alamatPenyewa}</span>
                  </div>
                </div>
              </div>

              {/* Data Mobil & Jadwal */}
              <div>
                <h3 className="font-semibold text-slate-900 border-b border-slate-100 pb-1 mb-2">
                  Kendaraan & Jadwal Sewa
                </h3>
                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Kendaraan</span>
                    <span className="font-medium text-slate-900">
                      {selectedBooking.mobil.merk} {selectedBooking.mobil.model}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Plat Nomor</span>
                    <span className="font-mono font-medium text-slate-900">
                      {selectedBooking.mobil.nomorPlat}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Tanggal Mulai</span>
                    <span className="font-medium text-slate-900">
                      {new Date(selectedBooking.tanggalMulai).toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Tanggal Selesai</span>
                    <span className="font-medium text-slate-900">
                      {new Date(selectedBooking.tanggalSelesai).toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Rincian Biaya */}
              <div>
                <h3 className="font-semibold text-slate-900 border-b border-slate-100 pb-1 mb-2">
                  Rincian Biaya
                </h3>
                <div className="space-y-1.5 text-slate-600">
                  <div className="flex justify-between">
                    <span>
                      Tarif Harian ({selectedBooking.jumlahHari} hari × {rupiah(selectedBooking.tarifHarian)})
                    </span>
                    <span>{rupiah(selectedBooking.jumlahHari * selectedBooking.tarifHarian)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Biaya Layanan</span>
                    <span>{rupiah(selectedBooking.biayaLayanan)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 text-sm pt-2 border-t border-slate-100">
                    <span>Total Biaya</span>
                    <span className="text-[#2563eb]">{rupiah(selectedBooking.totalBiaya)}</span>
                  </div>
                </div>
              </div>

              {selectedBooking.catatan && (
                <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-md">
                  <span className="text-[10px] uppercase font-bold text-amber-800 block">
                    Catatan / Alasan:
                  </span>
                  <p className="text-slate-700 mt-0.5">{selectedBooking.catatan}</p>
                </div>
              )}

              {/* Action Buttons in Modal */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="px-4 py-2 border border-slate-200 rounded-md text-slate-600 hover:bg-slate-50"
                >
                  Tutup
                </button>

                {selectedBooking.status === "MENUNGGU_KONFIRMASI" && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRejectModalOpen(true)}
                      disabled={loadingAction}
                      className="px-3 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-md font-medium"
                    >
                      Tolak Pesanan
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmTarget(selectedBooking)}
                      disabled={loadingAction}
                      className="px-4 py-2 bg-[#2563eb] text-white hover:bg-[#1d4ed8] rounded-md font-medium"
                    >
                      {loadingAction ? "Memproses..." : "Konfirmasi Pesanan"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tolak Pesanan (Wajib Alasan) */}
      {rejectModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-md border border-slate-200 shadow-xl max-w-md w-full">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-rose-700">
                Tolak Pesanan {selectedBooking.kodeReferensi}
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
                Harap cantumkan alasan penolakan secara jelas. Alasan ini akan dikirimkan kepada pelanggan melalui email dan notifikasi akun.
              </p>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Alasan Penolakan *
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Contoh: Jadwal mobil sedang pemeliharaan darurat atau dokumen verifikasi tidak lengkap..."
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
                  disabled={loadingAction || rejectReason.trim().length < 3}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded transition-colors disabled:opacity-50"
                >
                  {loadingAction ? "Menolak..." : "Kirim Penolakan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminConfirmModal
        open={!!confirmTarget}
        title="Konfirmasi Pesanan"
        description="Sistem akan memastikan jadwal kendaraan tidak tumpang-tindih (anti double-booking) dan mengirimkan email konfirmasi ke pelanggan."
        details={
          confirmTarget
            ? [
                { label: "Kode Referensi", value: confirmTarget.kodeReferensi },
                { label: "Penyewa", value: confirmTarget.namaPenyewa },
                {
                  label: "Kendaraan",
                  value: `${confirmTarget.mobil.merk} ${confirmTarget.mobil.model} (${confirmTarget.mobil.nomorPlat})`,
                },
                { label: "Total Biaya", value: rupiah(confirmTarget.totalBiaya) },
              ]
            : undefined
        }
        confirmLabel="Ya, Konfirmasi Pesanan"
        variant="primary"
        loading={loadingAction}
        onConfirm={executeConfirm}
        onCancel={() => setConfirmTarget(null)}
      />

      <AdminFeedbackModal feedback={feedback} onClose={() => setFeedback(null)} />
    </div>
  )
}
