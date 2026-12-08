import { NextRequest, NextResponse } from "next/server"
import { checkRole } from "@/lib/auth-check"
import { Peran } from "@prisma/client"
import { reportService } from "@/services/report.service"

export async function GET(req: NextRequest) {
  const authCheck = await checkRole([Peran.ADMIN, Peran.PEMILIK])
  if (!authCheck.authorized) return authCheck.response

  try {
    const { searchParams } = new URL(req.url)
    const startStr = searchParams.get("start")
    const endStr = searchParams.get("end")

    const now = new Date()
    const startDate = startStr
      ? new Date(`${startStr}T00:00:00`)
      : new Date(now.getFullYear(), now.getMonth(), 1)
    const endDate = endStr
      ? new Date(`${endStr}T23:59:59`)
      : new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)

    const report = await reportService.getReport(startDate, endDate)
    return NextResponse.json({ success: true, data: report })
  } catch (error) {
    console.error("[ADMIN GET REPORT ERROR]", error)
    return NextResponse.json(
      { success: false, error: "Gagal memproses data laporan." },
      { status: 500 }
    )
  }
}
