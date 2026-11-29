"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Icon, IconName } from "@/components/ui/Icon"
import { Button } from "@/components/ui/Button"
import { rupiah, calculateDays } from "@/lib/utils"

export function VehicleDetailContent({
  vehicle,
  serviceFee = 0,
}: {
  vehicle: {
    id: string
    merk: string
    model: string
    kategori: string
    tarifHarian: number
    transmisi: string
    kapasitasKursi: number
    bahanBakar: string
    tahun: number
    nomorPlat: string
    gambarUtama: string
    galeri: string[]
    deskripsi: string
    pemesanan?: { tanggalMulai: string | Date; tanggalSelesai: string | Date }[]
    perawatan?: { tanggalMulai: string | Date; tanggalSelesai: string | Date }[]
  }
  serviceFee?: number
}) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const today = new Date().toISOString().slice(0, 10)
  const defaultStart = searchParams.get("start") || new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)
  const defaultEnd = searchParams.get("end") || new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10)

  const [start, setStart] = useState(defaultStart)
  const [end, setEnd] = useState(defaultEnd)
  const [selectedImage, setSelectedImage] = useState(vehicle.gambarUtama)
  const [mainImgError, setMainImgError] = useState(false)

  const startDate = new Date(start)
  const endDate = new Date(end)
  const days = calculateDays(startDate, endDate)
  const validDates = startDate < endDate

  // Check overlap with existing confirmed/active bookings or maintenance
  const isAvailable = (() => {
    if (!validDates) return false
    const s = startDate.getTime()
    const e = endDate.getTime()

    if (vehicle.pemesanan) {
      for (const b of vehicle.pemesanan) {
        const bs = new Date(b.tanggalMulai).getTime()
        const be = new Date(b.tanggalSelesai).getTime()
        if (bs < e && be > s) return false
      }
    }

    if (vehicle.perawatan) {
      for (const m of vehicle.perawatan) {
        const ms = new Date(m.tanggalMulai).getTime()
        const me = new Date(m.tanggalSelesai).getTime()
        if (ms < e && me > s) return false
      }
    }

    return true
  })()

  const subtotal = days * vehicle.tarifHarian
  const total = subtotal + serviceFee

  return (
    <main className="page-main">
      <div className="container">
        <div className="breadcrumb">
          <Link href="/">Beranda</Link>
          <Icon name="chevron" size={15} />
          <Link href="/catalog">Daftar Mobil</Link>
          <Icon name="chevron" size={15} />
          <span>
            {vehicle.merk} {vehicle.model}
          </span>
        </div>
        <div className="detail-layout">
          <section>
            <div className="gallery">
              {mainImgError ? (
                <div
                  className="main-photo"
                  style={{
                    background: "#142b4a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: 20,
                    textAlign: "center",
                    padding: "20px",
                    borderRadius: "16px",
                  }}
                >
                  {vehicle.merk} {vehicle.model}
                </div>
              ) : (
                <img
                  className="main-photo"
                  src={selectedImage}
                  alt={`${vehicle.merk} ${vehicle.model}`}
                  onError={() => setMainImgError(true)}
                />
              )}
              <div className="thumbs">
                {vehicle.galeri.map((image, i) => (
                  <button
                    className={selectedImage === image ? "active" : ""}
                    key={`${image}-${i}`}
                    onClick={() => setSelectedImage(image)}
                    type="button"
                  >
                    <img src={image} alt={`Tampilan ${i + 1}`} />
                  </button>
                ))}
              </div>
            </div>
            <div className="detail-copy">
              <span
                className={`availability ${isAvailable ? "" : "unavailable"}`}
              >
                <i />{" "}
                {isAvailable ? "Tersedia" : "Tidak tersedia pada jadwal ini"}
              </span>
              <small>{vehicle.kategori.toUpperCase()}</small>
              <h1>
                {vehicle.merk} {vehicle.model}
              </h1>
              <div className="detail-rating">
                <span>★★★★★</span>
                <b>4.9</b>
                <small>(48 ulasan)</small>
              </div>
              <div className="spec-grid">
                {[
                  ["settings", "Transmisi", vehicle.transmisi],
                  ["fuel", "Bahan bakar", vehicle.bahanBakar],
                  ["seat", "Kapasitas", `${vehicle.kapasitasKursi} Kursi`],
                  ["car", "Tahun", String(vehicle.tahun)],
                ].map(([icon, label, value]) => (
                  <div key={label}>
                    <span>
                      <Icon name={icon as IconName} />
                    </span>
                    <small>{label}</small>
                    <b>{value}</b>
                  </div>
                ))}
              </div>
              <h3>Tentang kendaraan</h3>
              <p>{vehicle.deskripsi}</p>
              <h3>Termasuk dalam penyewaan</h3>
              <div className="included">
                <span>
                  <Icon name="check" /> Asuransi kendaraan
                </span>
                <span>
                  <Icon name="check" /> Servis & perawatan
                </span>
                <span>
                  <Icon name="check" /> Bantuan darurat 24 jam
                </span>
                <span>
                  <Icon name="check" /> Batas 250 km/hari
                </span>
              </div>
            </div>
          </section>
          <aside className="booking-card">
            <div className="price-head">
              <div>
                <small>Harga sewa</small>
                <strong>
                  {rupiah(vehicle.tarifHarian)} <em>/ hari</em>
                </strong>
              </div>
              <span>
                <Icon name="shield" /> Harga transparan
              </span>
            </div>
            <div className="date-pair">
              <label>
                <span>Tanggal mulai</span>
                <input
                  type="date"
                  min={today}
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                />
              </label>
              <label>
                <span>Tanggal kembali</span>
                <input
                  type="date"
                  min={start}
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                />
              </label>
            </div>
            <div className="cost">
              <div>
                <span>
                  {rupiah(vehicle.tarifHarian)} × {days} hari
                </span>
                <b>{rupiah(subtotal)}</b>
              </div>
              <div>
                <span>Biaya layanan</span>
                <b>{serviceFee > 0 ? rupiah(serviceFee) : "Gratis"}</b>
              </div>
              <div className="cost-total">
                <span>Total estimasi</span>
                <b>{rupiah(total)}</b>
              </div>
            </div>
            {validDates && isAvailable ? (
              <Button
                className="full"
                onClick={() =>
                  router.push(`/booking/${vehicle.id}?start=${start}&end=${end}`)
                }
                icon="arrow"
              >
                Sewa Mobil Ini
              </Button>
            ) : (
              <div className="form-error">
                {!validDates
                  ? "Tanggal kembali harus setelah tanggal mulai."
                  : "Mobil sudah dipesan pada periode ini."}
              </div>
            )}
            <p className="safe-note">
              <Icon name="shield" size={16} /> Belum ada pembayaran pada tahap ini
            </p>
          </aside>
        </div>
      </div>
    </main>
  )
}

