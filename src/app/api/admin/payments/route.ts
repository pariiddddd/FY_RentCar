import { NextRequest, NextResponse } from "next/server"
import { checkRole } from "@/lib/auth-check"
import { Peran, StatusPembayaran } from "@prisma/client"
import { paymentService } from "@/services/payment.service"

export async function GET(req: NextRequest) {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const { searchParams } = new URL(req.url)
    const statusParam = searchParams.get("status")

    let status: StatusPembayaran | undefined
    if (statusParam && Object.values(StatusPembayaran).includes(statusParam as StatusPembayaran)) {
      status = statusParam as StatusPembayaran
    }

    const payments = await paymentService.getAllAdmin({ status })
    return NextResponse.json({ success: true, data: payments })
  } catch (error) {
    console.error("[ADMIN GET PAYMENTS ERROR]", error)
    return NextResponse.json(
      { success: false, error: "Gagal memuat data pembayaran." },
      { status: 500 }
    )
  }
}
