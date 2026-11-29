import { NextRequest, NextResponse } from "next/server"
import { checkRole } from "@/lib/auth-check"
import { Peran } from "@prisma/client"
import { rentalService } from "@/services/rental.service"
import { z } from "zod"

const returnSchema = z.object({
  bookingId: z.string().min(1, "ID Pemesanan wajib diisi"),
  kondisiKembali: z.string().min(3, "Catatan kondisi fisik kendaraan minimal 3 karakter"),
  waktuKembali: z.string().optional(),
  dendaKeterlambatan: z.coerce.number().min(0).optional(),
})

export async function POST(req: NextRequest) {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const body = await req.json()
    const parsed = returnSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      )
    }

    const result = await rentalService.recordReturn({
      bookingId: parsed.data.bookingId,
      kondisiKembali: parsed.data.kondisiKembali,
      waktuKembali: parsed.data.waktuKembali ? new Date(parsed.data.waktuKembali) : undefined,
      dendaKeterlambatan: parsed.data.dendaKeterlambatan,
    })

    return NextResponse.json({
      success: true,
      message: "Pengembalian kendaraan berhasil dicatat. Status pesanan kini Selesai.",
      data: result,
    })
  } catch (error: any) {
    console.error("[ADMIN RETURN ERROR]", error)
    return NextResponse.json(
      { success: false, error: error.message || "Gagal mencatat pengembalian." },
      { status: 400 }
    )
  }
}
