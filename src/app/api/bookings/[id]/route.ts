import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { bookingService } from "@/services/booking.service"
import { StatusPemesanan, Peran } from "@prisma/client"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, message: "Akses tidak diizinkan" }, { status: 401 })
  }

  const { id } = await params
  const booking = await bookingService.getBookingById(id)

  if (!booking) {
    return NextResponse.json({ ok: false, message: "Pemesanan tidak ditemukan" }, { status: 404 })
  }

  // Customers can only see their own bookings
  if (session.user.role === "PELANGGAN" && booking.penggunaId !== session.user.id) {
    return NextResponse.json({ ok: false, message: "Akses tidak diizinkan" }, { status: 403 })
  }

  return NextResponse.json({ ok: true, data: booking })
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, message: "Akses tidak diizinkan" }, { status: 401 })
  }

  const { id } = await params
  try {
    const body = await req.json()
    const { action, note } = body

    if (action === "cancel") {
      const updated = await bookingService.updateBookingStatus(
        id,
        StatusPemesanan.DIBATALKAN,
        session.user.role as Peran,
        session.user.id,
        note,
      )
      return NextResponse.json({
        ok: true,
        message: "Pemesanan berhasil dibatalkan.",
        data: updated,
      })
    }

    return NextResponse.json({ ok: false, message: "Aksi tidak dikenali." }, { status: 400 })
  } catch (error: any) {
    return NextResponse.json({ ok: false, message: error.message || "Gagal memperbarui status." }, { status: 400 })
  }
}

