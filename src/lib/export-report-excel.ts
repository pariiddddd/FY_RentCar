import type ExcelJS from "exceljs"

interface ExportCategoryStat {
  kategori: string
  count: number
  revenue: number
  percentage: number
}

interface ExportTopVehicle {
  name: string
  plat: string
  kategori: string
  count: number
  revenue: number
}

interface ExportBooking {
  kodeReferensi: string
  dibuatPada: string | Date
  tanggalMulai: string | Date
  tanggalSelesai: string | Date
  namaPenyewa: string
  teleponPenyewa: string
  jumlahHari: number
  tarifHarian: number
  biayaLayanan: number
  totalBiaya: number
  status: string
  statusPembayaran: string
  mobil: {
    merk: string
    model: string
    nomorPlat: string
    kategori: string
  }
  pengembalian?: {
    dendaKeterlambatan: number
  } | null
}

export interface ExportReportPayload {
  startDate: string
  endDate: string
  periodLabel: string
  totalRevenue: number
  totalFines: number
  avgOrderValue: number
  totalBookings: number
  completedBookings: number
  cancelledBookings: number
  paidBookingsCount: number
  completionRate: number
  categoryBreakdown: ExportCategoryStat[]
  topVehicles: ExportTopVehicle[]
  bookings: ExportBooking[]
}

const NAVY_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF142B4A" },
}

const ZEBRA_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFF8FAFC" },
}

const TOTAL_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFECFDF5" },
}

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FFE2E8F0" } },
  left: { style: "thin", color: { argb: "FFE2E8F0" } },
  bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
  right: { style: "thin", color: { argb: "FFE2E8F0" } },
}

const CURRENCY_FMT = '"Rp "#,##0'

function formatStatusLabel(raw: string): string {
  const map: Record<string, string> = {
    MENUNGGU_KONFIRMASI: "Menunggu Konfirmasi",
    DIKONFIRMASI: "Dikonfirmasi",
    SEDANG_DISEWA: "Sedang Disewa",
    SELESAI: "Selesai",
    DITOLAK: "Ditolak",
    DIBATALKAN: "Dibatalkan",
    BELUM_DIBAYAR: "Belum Dibayar",
    MENUNGGU_VERIFIKASI: "Menunggu Verifikasi",
    LUNAS: "Lunas",
  }
  return map[raw] || raw
}

function styleTableHeader(row: ExcelJS.Row) {
  row.height = 24
  row.eachCell((cell) => {
    cell.fill = NAVY_FILL
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10, name: "Calibri" }
    cell.alignment = { vertical: "middle", horizontal: "left" }
    cell.border = THIN_BORDER
  })
}

export async function downloadReportExcel(payload: ExportReportPayload) {
  const Excel = (await import("exceljs")).default
  const wb = new Excel.Workbook()
  wb.creator = "FY Rent Car"
  wb.created = new Date()

  // ==========================================
  // SHEET 1: RINGKASAN EKSEKUTIF
  // ==========================================
  const wsSummary = wb.addWorksheet("Ringkasan Eksekutif", {
    views: [{ showGridLines: true }],
  })

  wsSummary.getCell("A1").value = "FY RENT CAR — LAPORAN KINERJA & FINANSIAL"
  wsSummary.getCell("A1").font = { bold: true, size: 14, color: { argb: "FF142B4A" } }
  wsSummary.getCell("A2").value = `Periode Laporan: ${payload.periodLabel}`
  wsSummary.getCell("A2").font = { size: 10, color: { argb: "FF475569" } }
  wsSummary.getCell("A3").value = `Dicetak pada: ${new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })}`
  wsSummary.getCell("A3").font = { size: 10, color: { argb: "FF64748B" } }

  // 1. KPI Table
  wsSummary.getCell("A5").value = "1. RINGKASAN KINERJA UTAMA"
  wsSummary.getCell("A5").font = { bold: true, size: 11, color: { argb: "FF142B4A" } }

  const kpiHeader = wsSummary.getRow(6)
  kpiHeader.values = ["Indikator Kinerja", "Nilai", "Keterangan"]
  styleTableHeader(kpiHeader)

  const kpiRows: [string, number | string, string, boolean][] = [
    [
      "Total Pendapatan Lunas",
      payload.totalRevenue,
      `${payload.paidBookingsCount} transaksi lunas${payload.totalFines > 0 ? ` (termasuk denda Rp ${payload.totalFines.toLocaleString("id-ID")})` : ""}`,
      true,
    ],
    [
      "Rata-rata Nilai Transaksi",
      payload.avgOrderValue,
      "Rata-rata pendapatan per transaksi lunas",
      true,
    ],
    [
      "Total Volume Pesanan",
      payload.totalBookings,
      `${payload.cancelledBookings} dibatalkan / ditolak`,
      false,
    ],
    [
      "Tingkat Penyelesaian",
      `${payload.completionRate}%`,
      `${payload.completedBookings} dari ${payload.totalBookings} pesanan selesai`,
      false,
    ],
  ]

  kpiRows.forEach(([label, val, note, isCurrency], idx) => {
    const r = wsSummary.getRow(7 + idx)
    r.values = [label, val, note]
    r.height = 21
    r.eachCell((cell, col) => {
      cell.border = THIN_BORDER
      cell.font = { size: 10, bold: col === 2, color: { argb: col === 2 && idx === 0 ? "FF15925E" : "FF1E293B" } }
      cell.alignment = { vertical: "middle", horizontal: col === 2 ? "right" : "left" }
      if (idx % 2 === 1) cell.fill = ZEBRA_FILL
    })
    if (isCurrency) {
      r.getCell(2).numFmt = CURRENCY_FMT
    }
  })

  // 2. Category Breakdown
  const catStart = 13
  wsSummary.getCell(`A${catStart}`).value = "2. KONTRIBUSI PENDAPATAN PER KATEGORI"
  wsSummary.getCell(`A${catStart}`).font = { bold: true, size: 11, color: { argb: "FF142B4A" } }

  const catHeader = wsSummary.getRow(catStart + 1)
  catHeader.values = ["Kategori Armada", "Jumlah Pesanan", "Pendapatan Lunas (Rp)", "Porsi (%)"]
  styleTableHeader(catHeader)
  catHeader.getCell(2).alignment = { vertical: "middle", horizontal: "center" }
  catHeader.getCell(3).alignment = { vertical: "middle", horizontal: "right" }
  catHeader.getCell(4).alignment = { vertical: "middle", horizontal: "right" }

  payload.categoryBreakdown.forEach((cat, idx) => {
    const r = wsSummary.getRow(catStart + 2 + idx)
    r.values = [cat.kategori, cat.count, cat.revenue, `${cat.percentage}%`]
    r.height = 20
    r.eachCell((cell, col) => {
      cell.border = THIN_BORDER
      cell.font = { size: 10, color: { argb: "FF1E293B" } }
      cell.alignment = {
        vertical: "middle",
        horizontal: col === 2 ? "center" : col >= 3 ? "right" : "left",
      }
      if (idx % 2 === 1) cell.fill = ZEBRA_FILL
    })
    r.getCell(3).numFmt = CURRENCY_FMT
  })

  // 3. Top 5 Armada
  const topStart = catStart + 2 + payload.categoryBreakdown.length + 2
  wsSummary.getCell(`A${topStart}`).value = "3. ARMADA PALING DIMINATI (TOP 5)"
  wsSummary.getCell(`A${topStart}`).font = { bold: true, size: 11, color: { argb: "FF142B4A" } }

  const topHeader = wsSummary.getRow(topStart + 1)
  topHeader.values = ["Peringkat", "Nama Armada", "Plat Nomor", "Kategori", "Total Sewa", "Pendapatan (Rp)"]
  styleTableHeader(topHeader)
  topHeader.getCell(1).alignment = { vertical: "middle", horizontal: "center" }
  topHeader.getCell(5).alignment = { vertical: "middle", horizontal: "center" }
  topHeader.getCell(6).alignment = { vertical: "middle", horizontal: "right" }

  payload.topVehicles.forEach((v, idx) => {
    const r = wsSummary.getRow(topStart + 2 + idx)
    r.values = [idx + 1, v.name, v.plat, v.kategori, v.count, v.revenue]
    r.height = 20
    r.eachCell((cell, col) => {
      cell.border = THIN_BORDER
      cell.font = { size: 10, color: { argb: "FF1E293B" } }
      cell.alignment = {
        vertical: "middle",
        horizontal: col === 1 || col === 5 ? "center" : col === 6 ? "right" : "left",
      }
      if (idx % 2 === 1) cell.fill = ZEBRA_FILL
    })
    r.getCell(6).numFmt = CURRENCY_FMT
  })

  wsSummary.columns = [
    { width: 30 },
    { width: 22 },
    { width: 42 },
    { width: 22 },
    { width: 14 },
    { width: 22 },
  ]

  // ==========================================
  // SHEET 2: RINCIAN TRANSAKSI
  // ==========================================
  const wsTx = wb.addWorksheet("Rincian Transaksi", {
    views: [{ state: "frozen", ySplit: 4 }],
  })

  wsTx.getCell("A1").value = "RINCIAN TRANSAKSI PENYEWAAN — FY RENT CAR"
  wsTx.getCell("A1").font = { bold: true, size: 13, color: { argb: "FF142B4A" } }
  wsTx.getCell("A2").value = `Periode: ${payload.periodLabel}`
  wsTx.getCell("A2").font = { size: 10, color: { argb: "FF475569" } }

  const txHeader = wsTx.getRow(4)
  txHeader.values = [
    "No",
    "Kode Referensi",
    "Tgl Pesan",
    "Tgl Mulai",
    "Tgl Selesai",
    "Nama Penyewa",
    "No. Telepon",
    "Kendaraan",
    "Plat Nomor",
    "Kategori",
    "Durasi (Hari)",
    "Tarif Harian",
    "Denda",
    "Total (+Denda)",
    "Status Pesanan",
    "Status Bayar",
  ]
  styleTableHeader(txHeader)
  txHeader.getCell(1).alignment = { vertical: "middle", horizontal: "center" }
  txHeader.getCell(11).alignment = { vertical: "middle", horizontal: "center" }
  txHeader.getCell(12).alignment = { vertical: "middle", horizontal: "right" }
  txHeader.getCell(13).alignment = { vertical: "middle", horizontal: "right" }
  txHeader.getCell(14).alignment = { vertical: "middle", horizontal: "right" }

  payload.bookings.forEach((b, idx) => {
    const fine = b.pengembalian?.dendaKeterlambatan || 0
    const r = wsTx.getRow(5 + idx)
    r.values = [
      idx + 1,
      b.kodeReferensi,
      new Date(b.dibuatPada).toLocaleDateString("id-ID"),
      new Date(b.tanggalMulai).toLocaleDateString("id-ID"),
      new Date(b.tanggalSelesai).toLocaleDateString("id-ID"),
      b.namaPenyewa,
      b.teleponPenyewa,
      `${b.mobil.merk} ${b.mobil.model}`,
      b.mobil.nomorPlat,
      b.mobil.kategori,
      b.jumlahHari,
      b.tarifHarian,
      fine,
      b.totalBiaya + fine,
      formatStatusLabel(b.status),
      formatStatusLabel(b.statusPembayaran),
    ]
    r.height = 20
    r.eachCell((cell, col) => {
      cell.border = THIN_BORDER
      cell.font = { size: 10, color: { argb: "FF1E293B" } }
      cell.alignment = {
        vertical: "middle",
        horizontal:
          col === 1 || col === 11
            ? "center"
            : col >= 12 && col <= 14
            ? "right"
            : "left",
      }
      if (idx % 2 === 1) cell.fill = ZEBRA_FILL
    })
    r.getCell(12).numFmt = CURRENCY_FMT
    r.getCell(13).numFmt = CURRENCY_FMT
    r.getCell(14).numFmt = CURRENCY_FMT
  })

  // Total Footer Row
  const totalRowIdx = 5 + payload.bookings.length
  const totalRow = wsTx.getRow(totalRowIdx)
  totalRow.values = [
    "",
    "TOTAL PENDAPATAN LUNAS PERIODE INI",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    payload.totalRevenue,
    "",
    "",
  ]
  totalRow.height = 24
  totalRow.eachCell((cell, col) => {
    cell.fill = TOTAL_FILL
    cell.border = THIN_BORDER
    cell.font = { bold: true, size: 10, color: { argb: "FF15925E" } }
    cell.alignment = { vertical: "middle", horizontal: col === 14 ? "right" : "left" }
  })
  totalRow.getCell(14).numFmt = CURRENCY_FMT

  wsTx.columns = [
    { width: 5 },
    { width: 18 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 22 },
    { width: 15 },
    { width: 22 },
    { width: 14 },
    { width: 20 },
    { width: 12 },
    { width: 16 },
    { width: 14 },
    { width: 18 },
    { width: 20 },
    { width: 18 },
  ]

  // Trigger browser download
  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `laporan-fyrent-${payload.startDate}-sd-${payload.endDate}.xlsx`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
