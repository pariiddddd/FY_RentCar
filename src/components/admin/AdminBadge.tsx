import React from "react"

export function AdminBadge({ status }: { status: string }) {
  const s = status.toUpperCase().replace(/\s+/g, "_")

  let colorClass = "bg-slate-100 text-slate-700 border-slate-200"
  let label = status

  switch (s) {
    case "MENUNGGU_KONFIRMASI":
      colorClass = "bg-amber-50 text-amber-800 border-amber-200"
      label = "Menunggu Konfirmasi"
      break
    case "MENUNGGU_VERIFIKASI":
      colorClass = "bg-amber-50 text-amber-800 border-amber-200"
      label = "Menunggu Verifikasi"
      break
    case "BELUM_DIBAYAR":
      colorClass = "bg-amber-50 text-amber-800 border-amber-200"
      label = "Belum Dibayar"
      break
    case "DIKONFIRMASI":
      colorClass = "bg-blue-50 text-blue-700 border-blue-200"
      label = "Dikonfirmasi"
      break
    case "SEDANG_DISEWA":
      colorClass = "bg-purple-50 text-purple-700 border-purple-200"
      label = "Sedang Disewa"
      break
    case "SELESAI":
    case "LUNAS":
      colorClass = "bg-emerald-50 text-[#15925e] border-emerald-200"
      label = s === "LUNAS" ? "Lunas" : "Selesai"
      break
    case "DITOLAK":
      colorClass = "bg-rose-50 text-rose-700 border-rose-200"
      label = "Ditolak"
      break
    case "DIBATALKAN":
      colorClass = "bg-rose-50 text-rose-700 border-rose-200"
      label = "Dibatalkan"
      break
    case "AKTIF":
      colorClass = "bg-emerald-50 text-[#15925e] border-emerald-200"
      label = "Aktif"
      break
    case "NONAKTIF":
      colorClass = "bg-slate-100 text-slate-500 border-slate-200"
      label = "Nonaktif"
      break
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-medium border ${colorClass}`}
    >
      {label}
    </span>
  )
}
