import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { paymentService } from "@/services/payment.service"
import { Peran } from "@prisma/client"
import { z } from "zod"

const paymentSchema = z.object({
  bookingId: z.string().min(1, "ID pemesanan harus ada"),
  method: z.string().min(1, "Metode pembayaran harus dipilih"),
  proofUrl: z.string().optional(),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, message: "Akses tidak diizinkan" }, { status: 401 })
  }

  try {
    const payments = await paymentService.getPaymentsByUser(session.user.id)
    return NextResponse.json({ ok: true, data: payments })
  } catch (error: any) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, message: "Silakan masuk terlebih dahulu" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const validated = paymentSchema.parse(body)

    const payment = await paymentService.submitPayment({
      bookingId: validated.bookingId,
      userId: session.user.id,
      method: validated.method,
      proofUrl: validated.proofUrl,
      userRole: session.user.role as Peran,
    })

    return NextResponse.json({
      ok: true,
      message: "Bukti pembayaran berhasil diajukan dan menunggu verifikasi admin.",
      data: payment,
    })
  } catch (error: any) {
    return NextResponse.json(
      { ok: false, message: error.message || "Gagal mengajukan pembayaran." },
      { status: 400 },
    )
  }
}

