export function Status({ children }: { children: string }) {
  const positive = [
    "Lunas",
    "Selesai",
    "Dikonfirmasi",
    "Tersedia",
    "LUNAS",
    "SELESAI",
    "DIKONFIRMASI",
    "TERSEDIA",
  ].includes(children)

  const negative = [
    "Ditolak",
    "Dibatalkan",
    "DITOLAK",
    "DIBATALKAN",
  ].includes(children)

  const statusClass = positive
    ? "success"
    : negative
    ? "danger-status"
    : "pending"

  // User-friendly Indonesian text formatting if needed
  const label =
    children === "MENUNGGU_KONFIRMASI"
      ? "Menunggu Konfirmasi"
      : children === "DIKONFIRMASI"
      ? "Dikonfirmasi"
      : children === "SEDANG_DISEWA"
      ? "Sedang Disewa"
      : children === "SELESAI"
      ? "Selesai"
      : children === "DITOLAK"
      ? "Ditolak"
      : children === "DIBATALKAN"
      ? "Dibatalkan"
      : children === "BELUM_DIBAYAR"
      ? "Belum Dibayar"
      : children === "MENUNGGU_VERIFIKASI"
      ? "Menunggu Verifikasi"
      : children === "LUNAS"
      ? "Lunas"
      : children

  return (
    <span className={`status ${statusClass}`}>
      {label}
    </span>
  )
}

