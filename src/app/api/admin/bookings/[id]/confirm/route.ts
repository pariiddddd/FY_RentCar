import { NextRequest, NextResponse } from "next/server"
import { checkRole } from "@/lib/auth-check"
import { Peran } from "@prisma/client"
import { bookingService } from "@/services/booking.service"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const { id } = await params
    const updated = await bookingService.confirmBookingByAdmin(id)
    return NextResponse.json({
      success: true,
      message: "Pesanan berhasil dikonfirmasi.",
      data: updated,
    })
  } catch (error: any) {
    console.error("[ADMIN CONFIRM BOOKING ERROR]", error)
    return NextResponse.json(
      { success: false, error: error.message || "Gagal mengonfirmasi pesanan." },
      { status: 400 }
    )
  }
}
