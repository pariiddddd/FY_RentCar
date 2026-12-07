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
    <Link
      href={detailUrl}
      className="group bg-white rounded-md border border-slate-200/80 overflow-hidden hover:border-[#2563eb]/60 transition-colors flex flex-col"
    >
      <div className="relative h-48 bg-slate-100 overflow-hidden">
        {imgError ? (
          <div className="w-full h-full bg-[#142b4a] flex items-center justify-center text-white font-serif text-lg font-semibold text-center px-4">
            {vehicle.merk} {vehicle.model}
          </div>
        ) : (
          <img
            src={vehicle.gambarUtama}
            alt={`${vehicle.merk} ${vehicle.model}`}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
        )}
        <span
          className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-semibold border ${
            available
              ? "bg-emerald-50/95 text-[#15925e] border-emerald-200"
              : "bg-rose-50/95 text-rose-700 border-rose-200"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              available ? "bg-[#15925e]" : "bg-rose-600"
            }`}
          />
          {available ? "Tersedia" : "Tidak Tersedia"}
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="block text-[10px] uppercase tracking-[0.18em] text-[#2563eb] font-semibold">
              {vehicle.kategori}
            </span>
            <h3 className="font-serif text-xl font-semibold text-[#142b4a] mt-0.5 leading-snug group-hover:text-[#2563eb] transition-colors">
              {vehicle.merk} {vehicle.model}
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 shrink-0">
            <Icon name="star" size={13} /> 4.9
          </span>
        </div>

        <div className="mt-4 pt-3 pb-4 border-b border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="settings" size={14} />
            {vehicle.transmisi}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="seat" size={14} />
            {vehicle.kapasitasKursi} Kursi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="fuel" size={14} />
            {vehicle.bahanBakar}
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3">
          <div>
            <span className="block text-[10px] text-slate-400 uppercase tracking-wider">
              Mulai dari
            </span>
            <strong className="text-base font-bold text-[#142b4a]">
              {rupiah(vehicle.tarifHarian)}
              <span className="text-[11px] font-normal text-slate-400"> /hari</span>
            </strong>
          </div>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-[#142b4a] group-hover:bg-[#142b4a] group-hover:text-white group-hover:border-[#142b4a] transition-colors">
            Lihat Detail
          </span>
        </div>
      </div>
    </Link>
  )
}
