import { NextRequest, NextResponse } from "next/server"
import { checkRole } from "@/lib/auth-check"
import { Peran } from "@prisma/client"
import { paymentService } from "@/services/payment.service"
import { z } from "zod"

const rejectSchema = z.object({
  alasan: z.string().min(3, "Alasan penolakan pembayaran wajib diisi minimal 3 karakter"),
})

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const { id } = await params
    const body = await req.json()
    const parsed = rejectSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Alasan penolakan tidak valid." },
        { status: 400 }
      )
    }

    const updated = await paymentService.rejectPayment(id, parsed.data.alasan)
    return NextResponse.json({
      success: true,
      message: "Pembayaran berhasil ditolak.",
      data: updated,
    })
  } catch (error: any) {
    console.error("[ADMIN REJECT PAYMENT ERROR]", error)
    return NextResponse.json(
      { success: false, error: error.message || "Gagal menolak pembayaran." },
      { status: 400 }
    )
  }
}
