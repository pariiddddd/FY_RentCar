import { NextRequest, NextResponse } from "next/server"
import { vehicleService } from "@/services/vehicle.service"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const vehicle = await vehicleService.getVehicleById(id)

    if (!vehicle || !vehicle.aktif) {
      return NextResponse.json({ ok: false, message: "Kendaraan tidak ditemukan." }, { status: 404 })
    }

    const { searchParams } = req.nextUrl
    const pickupDateStr = searchParams.get("pickupDate")
    const returnDateStr = searchParams.get("returnDate")

    let availability = { available: true, message: "Tersedia" }
    if (pickupDateStr && returnDateStr) {
      availability = await vehicleService.checkAvailability(
        id,
        new Date(pickupDateStr),
        new Date(returnDateStr)
      )
    }

    return NextResponse.json({ ok: true, data: { ...vehicle, availability } })
  } catch (error: any) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 })
  }
}

