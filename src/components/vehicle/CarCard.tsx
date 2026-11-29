"use client"

import { useState } from "react"
import Link from "next/link"
import { Icon } from "@/components/ui/Icon"
import { rupiah } from "@/lib/utils"

export type VehicleCardProps = {
  id: string
  merk: string
  model: string
  kategori: string
  tarifHarian: number
  transmisi: string
  kapasitasKursi: number
  bahanBakar: string
  gambarUtama: string
  available?: boolean
  start?: string
  end?: string
}

export function CarCard({
  vehicle,
  start = "",
  end = "",
  available = true,
}: {
  vehicle: VehicleCardProps
  start?: string
  end?: string
  available?: boolean
}) {
  const [imgError, setImgError] = useState(false)
  const detailUrl = `/vehicle/${vehicle.id}${start && end ? `?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}` : ""}`

  return (
    <article className="car-card">
      <div className="car-image">
        {imgError ? (
          <div
            style={{
              width: "100%",
              height: "100%",
              background: "#142b4a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: "-0.3px",
              textAlign: "center",
              padding: "12px",
            }}
          >
            {vehicle.merk} {vehicle.model}
          </div>
        ) : (
          <img
            src={vehicle.gambarUtama}
            alt={`${vehicle.merk} ${vehicle.model}`}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        )}
        <span className={`availability ${available ? "" : "unavailable"}`}>
          <i /> {available ? "Tersedia" : "Tidak tersedia"}
        </span>
      </div>
      <div className="car-body">
        <div className="car-heading">
          <div>
            <small>{vehicle.kategori}</small>
            <h3>
              {vehicle.merk} {vehicle.model}
            </h3>
          </div>
          <span className="rating">
            <Icon name="star" size={14} /> 4.9
          </span>
        </div>
        <div className="specs">
          <span>
            <Icon name="settings" size={16} />
            {vehicle.transmisi}
          </span>
          <span>
            <Icon name="seat" size={16} />
            {vehicle.kapasitasKursi} Kursi
          </span>
          <span>
            <Icon name="fuel" size={16} />
            {vehicle.bahanBakar}
          </span>
        </div>
        <div className="card-foot">
          <div>
            <small>Mulai dari</small>
            <strong>
              {rupiah(vehicle.tarifHarian)} <em>/hari</em>
            </strong>
          </div>
          <Link href={detailUrl} className="btn btn-secondary">
            Lihat Detail
          </Link>
        </div>
      </div>
    </article>
  )
}
