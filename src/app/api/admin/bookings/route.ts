import { NextRequest, NextResponse } from "next/server"
import { checkRole } from "@/lib/auth-check"
import { Peran, StatusPemesanan } from "@prisma/client"
import { bookingService } from "@/services/booking.service"

export async function GET(req: NextRequest) {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const { searchParams } = new URL(req.url)
    const statusParam = searchParams.get("status")
    const searchParam = searchParams.get("search") || undefined

    let status: StatusPemesanan | undefined
    if (statusParam && Object.values(StatusPemesanan).includes(statusParam as StatusPemesanan)) {
      status = statusParam as StatusPemesanan
    }

    const bookings = await bookingService.getAllAdmin({ status, search: searchParam })
    return NextResponse.json({ success: true, data: bookings })
  } catch (error) {
    console.error("[ADMIN GET BOOKINGS ERROR]", error)
    return NextResponse.json(
      { success: false, error: "Gagal memuat daftar pesanan" },
      { status: 500 }
    )
  }
}
