"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Icon } from "@/components/ui/Icon"
import { calculateDays, rupiah } from "@/lib/utils"

export type VehicleBookingProps = {
  id: string
  merk: string
  model: string
  kategori: string
  tarifHarian: number
  transmisi: string
  kapasitasKursi: number
  gambarUtama: string
  pemesanan?: { tanggalMulai: string | Date; tanggalSelesai: string | Date; status: string }[]
  perawatan?: { tanggalMulai: string | Date; tanggalSelesai: string | Date }[]
}

export function BookingWizard({
  vehicle,
  serviceFee = 0,
  initialUser,
  initialStart,
  initialEnd,
}: {
  vehicle: VehicleBookingProps
  serviceFee?: number
  initialUser?: {
    name?: string | null
    email?: string | null
    phone?: string | null
    address?: string | null
  }
  initialStart?: string
  initialEnd?: string
}) {
  const router = useRouter()
  const today = new Date().toISOString().slice(0, 10)
  const defaultStart = initialStart || new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  const defaultEnd = initialEnd || new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10)

  const [step, setStep] = useState(1)
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [imgError, setImgError] = useState(false)
  const [createdBooking, setCreatedBooking] = useState<{
    id: string
    kodeReferensi: string
    status: string
  } | null>(null)

  const [form, setForm] = useState({
    start: defaultStart,
    startTime: "09:00",
    end: defaultEnd,
    endTime: "09:00",
    location: "Cabang Kota Padang",
    name: initialUser?.name || "",
    phone: initialUser?.phone || "",
    email: initialUser?.email || "",
    address: initialUser?.address || "",
    terms: false,
  })

  const pickupAt = new Date(`${form.start}T${form.startTime}:00`)
  const returnAt = new Date(`${form.end}T${form.endTime}:00`)
  const days = calculateDays(pickupAt, returnAt)
  const subtotal = days * vehicle.tarifHarian
  const total = subtotal + serviceFee

  const checkAvailability = () => {
    if (pickupAt >= returnAt) {
      return "Waktu pengembalian harus setelah waktu penjemputan."
    }

    if (vehicle.pemesanan) {
      const overlap = vehicle.pemesanan.some((b) => {
        if (!["DIKONFIRMASI", "SEDANG_DISEWA"].includes(b.status)) return false
        const bStart = new Date(b.tanggalMulai).getTime()
        const bEnd = new Date(b.tanggalSelesai).getTime()
        return pickupAt.getTime() < bEnd && returnAt.getTime() > bStart
      })
      if (overlap) {
        return "Kendaraan sudah terpesan pada rentang jadwal yang dipilih. Silakan pilih jadwal lain."
      }
    }

    if (vehicle.perawatan) {
      const maintOverlap = vehicle.perawatan.some((m) => {
        const mStart = new Date(m.tanggalMulai).getTime()
        const mEnd = new Date(m.tanggalSelesai).getTime()
        return pickupAt.getTime() < mEnd && returnAt.getTime() > mStart
      })
      if (maintOverlap) {
        return "Kendaraan sedang dalam jadwal perawatan berkala pada rentang tanggal tersebut."
      }
    }

    return null
  }

  const handleNext = async () => {
    setError("")

    if (step === 1) {
      const availErr = checkAvailability()
      if (availErr) {
        setError(availErr)
        return
      }
      setStep(2)
      return
    }

    if (step === 2) {
      if (!form.name.trim() || !form.phone.trim() || !form.email.trim() || !form.address.trim()) {
        setError("Harap lengkapi semua data identitas penyewa.")
        return
      }
      setStep(3)
      return
    }

    if (step === 3) {
      if (!form.terms) {
        setError("Anda harus menyetujui syarat & ketentuan penyewaan.")
        return
      }

      setSubmitting(true)
      try {
        const res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vehicleId: vehicle.id,
            pickupAt: pickupAt.toISOString(),
            returnAt: returnAt.toISOString(),
            location: form.location,
            customerName: form.name,
            customerEmail: form.email,
            customerPhone: form.phone,
            address: form.address,
          }),
        })

        const json = await res.json()
        if (!res.ok || !json.ok) {
          setError(json.message || "Gagal membuat pemesanan.")
          setSubmitting(false)
          return
        }

        setCreatedBooking({
          id: json.data.id,
          kodeReferensi: json.data.kodeReferensi,
          status: json.data.status,
        })
        setStep(4)
      } catch (err: any) {
        setError(err.message || "Terjadi kesalahan koneksi.")
      } finally {
        setSubmitting(false)
      }
    }
  }

  const formatDateStr = (d: Date) => {
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  return (
    <main className="min-h-screen bg-[#f5f7fa] pb-16">
      {/* Navy Header */}
      <section className="bg-[#142b4a] text-white border-b border-white/10">
        <div className="container mx-auto px-6 py-8 max-w-5xl">
          <Link
            href={`/vehicle/${vehicle.id}`}
            className="inline-flex items-center gap-1.5 text-xs text-white/70 hover:text-white transition-colors mb-4"
          >
            ← Kembali ke detail mobil
          </Link>
          <span className="block text-[10px] uppercase tracking-[0.25em] text-sky-200/85 font-semibold">
            Pemesanan Unit
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-white mt-1">
            Selesaikan Pemesanan Anda
          </h1>
          <p className="text-xs text-white/70 mt-1.5 font-light">
            Ikuti 4 langkah singkat untuk mengamankan jadwal unit pilihan Anda.
          </p>
        </div>
      </section>

      <div className="container mx-auto px-6 pt-8 max-w-5xl">
        {/* Stepper */}
        <div className="grid grid-cols-4 gap-2 sm:gap-4 mb-8">
          {["Pilih Jadwal", "Data Penyewa", "Ringkasan", "Konfirmasi"].map((label, i) => {
            const active = step >= i + 1
            const done = step > i + 1
            return (
              <div key={label} className="flex flex-col items-center text-center">
                <div className="w-full flex items-center">
                  <div
                    className={`flex-1 h-0.5 ${
                      i === 0 ? "bg-transparent" : active ? "bg-[#2563eb]" : "bg-slate-200"
                    }`}
                  />
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                      active
                        ? "bg-[#2563eb] text-white"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {done ? <Icon name="check" size={14} /> : i + 1}
                  </span>
                  <div
                    className={`flex-1 h-0.5 ${
                      i === 3 ? "bg-transparent" : step > i + 1 ? "bg-[#2563eb]" : "bg-slate-200"
                    }`}
                  />
                </div>
                <span
                  className={`mt-2 text-[11px] font-medium ${
                    active ? "text-[#142b4a]" : "text-slate-400"
                  }`}
                >
                  {label}
                </span>
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          {/* Form Card */}
          <section className="bg-white rounded-md border border-slate-200/80 p-6 sm:p-8">
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#142b4a]">
                    Atur Jadwal Sewa
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Ketersediaan diperiksa terhadap booking terkonfirmasi dan rental aktif.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                      Tanggal Penjemputan
                    </label>
                    <input
                      type="date"
                      min={today}
                      value={form.start}
                      onChange={(e) => setForm({ ...form, start: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                      Waktu Penjemputan
                    </label>
                    <input
                      type="time"
                      value={form.startTime}
                      onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                      Tanggal Pengembalian
                    </label>
                    <input
                      type="date"
                      min={form.start}
                      value={form.end}
                      onChange={(e) => setForm({ ...form, end: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                      Waktu Pengembalian
                    </label>
                    <input
                      type="time"
                      value={form.endTime}
                      onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                      Lokasi Penjemputan
                    </label>
                    <select
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md bg-white focus:outline-hidden focus:border-[#2563eb]"
                    >
                      <option value="Cabang Kota Padang">Cabang Kota Padang (Pusat)</option>
                      <option value="Bandara Internasional Minangkabau (BIM)">
                        Bandara Internasional Minangkabau (BIM)
                      </option>
                      <option value="Cabang Bukittinggi">Cabang Bukittinggi</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#142b4a]">
                    Data Penyewa
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Gunakan data identitas yang benar untuk verifikasi penyewaan.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                      Nama Lengkap
                    </label>
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                      Nomor Telepon
                    </label>
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                      Alamat Email
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                      Alamat Lengkap
                    </label>
                    <textarea
                      rows={3}
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      required
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                    />
                  </div>
                  <div className="sm:col-span-2 p-3.5 bg-[#f5f7fa] border border-slate-200/80 rounded-md text-xs text-slate-600">
                    <span className="font-semibold text-[#142b4a] block mb-0.5">
                      Dokumen Identitas (KTP / SIM A)
                    </span>
                    Dokumen asli akan diverifikasi oleh staf kami saat serah terima unit.
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#142b4a]">
                    Ringkasan Pesanan
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Periksa rincian di bawah ini sebelum mengirim pemesanan.
                  </p>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Kendaraan</span>
                    <b className="text-slate-900">{vehicle.merk} {vehicle.model}</b>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Periode Sewa</span>
                    <b className="text-slate-900">{formatDateStr(pickupAt)} – {formatDateStr(returnAt)}</b>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Lokasi Pengambilan</span>
                    <b className="text-slate-900">{form.location}</b>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Durasi</span>
                    <b className="text-slate-900">{days} hari</b>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Tarif Harian</span>
                    <b className="text-slate-900">{rupiah(vehicle.tarifHarian)}</b>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Biaya Layanan</span>
                    <b className="text-slate-900">{serviceFee > 0 ? rupiah(serviceFee) : "Gratis"}</b>
                  </div>
                  <div className="py-3 flex justify-between items-baseline">
                    <span className="font-semibold text-slate-800">Total Estimasi</span>
                    <b className="text-lg font-bold text-[#2563eb]">{rupiah(total)}</b>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={form.terms}
                    onChange={(e) => setForm({ ...form, terms: e.target.checked })}
                    className="accent-[#2563eb]"
                  />
                  <span>Saya memahami dan menyetujui syarat penyewaan FY Rent Car.</span>
                </label>
              </div>
            )}

            {step === 4 && createdBooking && (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#15925e] border border-emerald-200 flex items-center justify-center mx-auto">
                  <Icon name="check" size={28} />
                </div>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-slate-400 font-semibold">
                  Referensi Pemesanan
                </span>
                <h2 className="font-serif text-3xl font-semibold text-[#142b4a]">
                  {createdBooking.kodeReferensi}
                </h2>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  Pemesanan tersimpan dan sedang menunggu konfirmasi admin. Pembayaran diajukan setelah pesanan disetujui.
                </p>
                <div className="max-w-sm mx-auto p-3 rounded-md bg-[#f5f7fa] border border-slate-200/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Status Pemesanan</span>
                  <span className="px-2.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                    Menunggu Konfirmasi
                  </span>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => router.push(`/account/bookings?detail=${createdBooking.id}`)}
                    className="px-6 py-2.5 rounded-md bg-[#2563eb] hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
                  >
                    Lihat Detail Pemesanan
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {error}
              </div>
            )}

            {step < 4 && (
              <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="px-4 py-2 rounded-md border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Kembali
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#2563eb] hover:bg-blue-600 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  <span>
                    {submitting
                      ? "Menyimpan..."
                      : step === 3
                      ? "Buat Pemesanan"
                      : "Lanjutkan"}
                  </span>
                  <Icon name="arrow" size={14} />
                </button>
              </div>
            )}
          </section>

          {/* Mini Summary */}
          <aside className="bg-white rounded-md border border-slate-200/80 p-5 space-y-4 lg:sticky lg:top-20">
            <h3 className="font-serif text-lg font-semibold text-[#142b4a]">
              Ringkasan Kendaraan
            </h3>

            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              {imgError ? (
                <div className="w-20 h-14 rounded bg-[#142b4a] flex items-center justify-center text-white text-[10px] font-semibold text-center px-1 shrink-0">
                  {vehicle.merk}
                </div>
              ) : (
                <img
                  src={vehicle.gambarUtama}
                  alt={`${vehicle.merk} ${vehicle.model}`}
                  onError={() => setImgError(true)}
                  className="w-20 h-14 rounded object-cover border border-slate-200 shrink-0"
                />
              )}
              <div className="min-w-0">
                <span className="block text-[10px] uppercase tracking-wider text-[#2563eb] font-semibold">
                  {vehicle.kategori}
                </span>
                <b className="block text-xs font-semibold text-[#142b4a] truncate">
                  {vehicle.merk} {vehicle.model}
                </b>
                <span className="text-[11px] text-slate-400">
                  {vehicle.transmisi} · {vehicle.kapasitasKursi} Kursi
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Durasi sewa</span>
                <b className="text-slate-900">{days} hari</b>
              </div>
              <div className="flex justify-between">
                <span>Tarif harian</span>
                <b className="text-slate-900">{rupiah(vehicle.tarifHarian)}</b>
              </div>
              <div className="flex justify-between">
                <span>Biaya layanan</span>
                <b className="text-slate-900">
                  {serviceFee > 0 ? rupiah(serviceFee) : "Gratis"}
                </b>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-slate-100">
                <span className="font-semibold text-slate-800">Total Estimasi</span>
                <b className="text-base font-bold text-[#142b4a]">{rupiah(total)}</b>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
