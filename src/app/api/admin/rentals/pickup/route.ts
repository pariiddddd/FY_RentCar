import { NextRequest, NextResponse } from "next/server"
import { checkRole } from "@/lib/auth-check"
import { Peran } from "@prisma/client"
import { rentalService } from "@/services/rental.service"
import { z } from "zod"

const pickupSchema = z.object({
  bookingId: z.string().min(1, "ID Pemesanan wajib diisi"),
  kondisiAmbil: z.string().min(3, "Catatan kondisi fisik kendaraan minimal 3 karakter"),
  waktuAmbil: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const body = await req.json()
    const parsed = pickupSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      )
    }

    const result = await rentalService.recordPickup({
      bookingId: parsed.data.bookingId,
      kondisiAmbil: parsed.data.kondisiAmbil,
      waktuAmbil: parsed.data.waktuAmbil ? new Date(parsed.data.waktuAmbil) : undefined,
    })

    return NextResponse.json({
      success: true,
      message: "Pengambilan kendaraan berhasil dicatat. Status pesanan kini Sedang Disewa.",
      data: result,
    })
  } catch (error: any) {
    console.error("[ADMIN PICKUP ERROR]", error)
    return NextResponse.json(
      { success: false, error: error.message || "Gagal mencatat pengambilan." },
      { status: 400 }
    )
  }
}
