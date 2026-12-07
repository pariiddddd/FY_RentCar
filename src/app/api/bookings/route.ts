import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { bookingService } from "@/services/booking.service"
import { z } from "zod"

const createBookingSchema = z.object({
  vehicleId: z.string().min(1, "Kendaraan harus dipilih"),
  pickupAt: z.string().datetime().or(z.string().min(1)),
  returnAt: z.string().datetime().or(z.string().min(1)),
  location: z.string().min(1, "Lokasi penjemputan harus diisi"),
  customerName: z.string().min(1, "Nama penyewa harus diisi"),
  customerEmail: z.string().email("Format email tidak valid"),
  customerPhone: z.string().min(8, "Nomor telepon minimal 8 karakter"),
  address: z.string().min(5, "Alamat lengkap minimal 5 karakter"),
  note: z.string().optional(),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, message: "Akses tidak diizinkan" }, { status: 401 })
  }

  try {
    const bookings = await bookingService.getBookingsByUser(session.user.id)
    return NextResponse.json({ ok: true, data: bookings })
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
    const dbUser = await prisma.pengguna.findUnique({
      where: { id: session.user.id },
      select: { id: true },
    })

    if (!dbUser) {
      return NextResponse.json(
        {
          ok: false,
          message: "Sesi akun Anda sudah kedaluwarsa. Silakan keluar (Logout) lalu masuk kembali.",
        },
        { status: 401 }
      )
    }

    const body = await req.json()
    const validated = createBookingSchema.parse(body)

    const pickupDate = new Date(validated.pickupAt)
    const returnDate = new Date(validated.returnAt)

    const booking = await bookingService.createBooking({
      userId: session.user.id,
      vehicleId: validated.vehicleId,
      pickupAt: pickupDate,
      returnAt: returnDate,
      location: validated.location,
      customerName: validated.customerName,
      customerEmail: validated.customerEmail,
      customerPhone: validated.customerPhone,
      address: validated.address,
      note: validated.note,
    })

    return NextResponse.json({
      ok: true,
      message: "Pemesanan berhasil dibuat",
      data: booking,
    })
  } catch (error: any) {
    return NextResponse.json(
      { ok: false, message: error.message || "Gagal membuat pemesanan" },
      { status: 400 },
    )
  }
}

