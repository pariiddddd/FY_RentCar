import { NextRequest, NextResponse } from "next/server"
import { checkRole } from "@/lib/auth-check"
import { Peran } from "@prisma/client"
import { paymentService } from "@/services/payment.service"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const { id } = await params
    const updated = await paymentService.approvePayment(id)
    return NextResponse.json({
      success: true,
      message: "Pembayaran berhasil disetujui dan berstatus LUNAS.",
      data: updated,
    })
  } catch (error: any) {
    console.error("[ADMIN APPROVE PAYMENT ERROR]", error)
    return NextResponse.json(
      { success: false, error: error.message || "Gagal menyetujui pembayaran." },
      { status: 400 }
    )
  }
}
