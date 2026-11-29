"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Icon } from "@/components/ui/Icon"
import { Button } from "@/components/ui/Button"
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

  // Date calculation
  const pickupAt = new Date(`${form.start}T${form.startTime}:00`)
  const returnAt = new Date(`${form.end}T${form.endTime}:00`)
  const days = calculateDays(pickupAt, returnAt)
  const subtotal = days * vehicle.tarifHarian
  const total = subtotal + serviceFee

  const checkAvailability = () => {
    if (pickupAt >= returnAt) {
      return "Waktu pengembalian harus setelah waktu penjemputan."
    }

    // Check overlaps with confirmed/active bookings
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

    // Check maintenance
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
    <main className="booking-page">
      <div className="container narrow">
        <Link href={`/vehicle/${vehicle.id}`} className="back-link">
          ← Kembali ke detail mobil
        </Link>

        <div className="booking-title">
          <span>PEMESANAN MOBIL</span>
          <h1>Selesaikan pemesananmu</h1>
          <p>Setiap perubahan akan tersimpan di sistem FY Rent Car.</p>
        </div>

        <div className="progress">
          {["Pilih Jadwal", "Data Penyewa", "Ringkasan", "Konfirmasi"].map((label, i) => (
            <div className={step >= i + 1 ? "active" : ""} key={label}>
              <span>
                {step > i + 1 ? <Icon name="check" size={15} /> : i + 1}
              </span>
              <small>{label}</small>
            </div>
          ))}
        </div>

        <div className="booking-layout">
          <section className="form-card">
            {step === 1 && (
              <>
                <h2>Atur jadwal sewa</h2>
                <p>Ketersediaan diperiksa terhadap booking terkonfirmasi dan rental aktif.</p>
                <div className="form-grid">
                  <label>
                    <span>Tanggal penjemputan</span>
                    <input
                      type="date"
                      min={today}
                      value={form.start}
                      onChange={(e) => setForm({ ...form, start: e.target.value })}
                    />
                  </label>
                  <label>
                    <span>Waktu penjemputan</span>
                    <input
                      type="time"
                      value={form.startTime}
                      onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    />
                  </label>
                  <label>
                    <span>Tanggal pengembalian</span>
                    <input
                      type="date"
                      min={form.start}
                      value={form.end}
                      onChange={(e) => setForm({ ...form, end: e.target.value })}
                    />
                  </label>
                  <label>
                    <span>Waktu pengembalian</span>
                    <input
                      type="time"
                      value={form.endTime}
                      onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    />
                  </label>
                  <label className="wide">
                    <span>Lokasi penjemputan</span>
                    <select
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    >
                      <option value="Cabang Kota Padang">Cabang Kota Padang (Pusat)</option>
                      <option value="Bandara Internasional Minangkabau (BIM)">
                        Bandara Internasional Minangkabau (BIM)
                      </option>
                      <option value="Cabang Bukittinggi">Cabang Bukittinggi</option>
                    </select>
                  </label>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2>Data penyewa</h2>
                <p>Gunakan data identitas yang benar untuk verifikasi penyewaan.</p>
                <div className="form-grid">
                  <label>
                    <span>Nama lengkap</span>
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </label>
                  <label>
                    <span>Nomor telepon</span>
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                    />
                  </label>
                  <label className="wide">
                    <span>Alamat email</span>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </label>
                  <label className="wide">
                    <span>Alamat lengkap</span>
                    <textarea
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      required
                    />
                  </label>
                  <label className="wide upload">
                    <span>Dokumen identitas (KTP / SIM)</span>
                    <button
                      type="button"
                      onClick={() => alert("Dokumen identitas dapat ditunjukkan saat verifikasi pengambilan mobil.")}
                    >
                      <Icon name="arrow" /> Simulasikan pemilihan dokumen identitas
                    </button>
                    <small>Dokumen asli diverifikasi staf sebelum serah terima unit.</small>
                  </label>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2>Ringkasan pesanan</h2>
                <p>Periksa rincian sebelum membuat pemesanan.</p>
                <div className="summary-list">
                  <div>
                    <span>Kendaraan</span>
                    <b>{vehicle.merk} {vehicle.model}</b>
                  </div>
                  <div>
                    <span>Periode</span>
                    <b>{formatDateStr(pickupAt)} – {formatDateStr(returnAt)}</b>
                  </div>
                  <div>
                    <span>Durasi</span>
                    <b>{days} hari</b>
                  </div>
                  <div>
                    <span>Tarif harian</span>
                    <b>{rupiah(vehicle.tarifHarian)}</b>
                  </div>
                  <div>
                    <span>Biaya layanan</span>
                    <b>{serviceFee > 0 ? rupiah(serviceFee) : "Gratis"}</b>
                  </div>
                  <div className="sum-total">
                    <span>Total estimasi</span>
                    <b>{rupiah(total)}</b>
                  </div>
                </div>

                <label className="terms">
                  <input
                    type="checkbox"
                    checked={form.terms}
                    onChange={(e) => setForm({ ...form, terms: e.target.checked })}
                  />
                  <span>
                    <Icon name="check" size={13} />
                  </span>
                  Saya memahami dan menyetujui syarat penyewaan FY Rent Car.
                </label>
              </>
            )}

            {step === 4 && createdBooking && (
              <div className="success-state">
                <span>
                  <Icon name="check" size={32} />
                </span>
                <small>REFERENSI PEMESANAN</small>
                <h2>{createdBooking.kodeReferensi}</h2>
                <p>
                  Pemesanan tersimpan dan sedang menunggu konfirmasi admin. Pembayaran
                  diajukan setelah pesanan disetujui.
                </p>
                <div className="status-box">
                  <span>Status pemesanan</span>
                  <b>Menunggu Konfirmasi</b>
                </div>
                <Button
                  className="full"
                  onClick={() => router.push(`/account/bookings?detail=${createdBooking.id}`)}
                >
                  Lihat Detail Pemesanan
                </Button>
              </div>
            )}

            {error && <div className="form-error">{error}</div>}

            {step < 4 && (
              <div className="form-actions">
                {step > 1 ? (
                  <Button variant="ghost" onClick={() => setStep(step - 1)}>
                    Kembali
                  </Button>
                ) : (
                  <span />
                )}
                <Button onClick={handleNext} disabled={submitting} icon="arrow">
                  {submitting
                    ? "Menyimpan..."
                    : step === 3
                    ? "Buat Pemesanan"
                    : "Lanjutkan"}
                </Button>
              </div>
            )}
          </section>

          <aside className="mini-summary">
            <h3>Ringkasan kendaraan</h3>
            <div className="summary-car">
              <img
                src={vehicle.gambarUtama}
                alt={`${vehicle.merk} ${vehicle.model}`}
                onError={(e) => {
                  const el = e.currentTarget
                  el.style.display = "none"
                  const fallback = document.createElement("div")
                  fallback.style.cssText = "width:90px;height:68px;border-radius:8px;background:#142b4a;display:flex;align-items:center;justify-content:center;color:#fff;font-size:10px;font-weight:700;text-align:center;padding:4px"
                  fallback.textContent = `${vehicle.merk} ${vehicle.model}`
                  el.parentElement?.insertBefore(fallback, el)
                }}
              />
              <div>
                <small>{vehicle.kategori}</small>
                <b>{vehicle.merk} {vehicle.model}</b>
                <span>{vehicle.transmisi} · {vehicle.kapasitasKursi} Kursi</span>
              </div>
            </div>
            <div className="summary-list">
              <div>
                <span>Durasi sewa</span>
                <b>{days} hari</b>
              </div>
              <div>
                <span>Tarif harian</span>
                <b>{rupiah(vehicle.tarifHarian)}</b>
              </div>
              <div>
                <span>Biaya layanan</span>
                <b>{serviceFee > 0 ? rupiah(serviceFee) : "Gratis"}</b>
              </div>
              <div className="sum-total">
                <span>Total estimasi</span>
                <b>{rupiah(total)}</b>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}

