import { NextRequest, NextResponse } from "next/server"
import { vehicleService } from "@/services/vehicle.service"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const search = searchParams.get("search") || undefined
    const category = searchParams.get("category") || undefined
    const maxPrice = searchParams.get("maxPrice") ? parseInt(searchParams.get("maxPrice")!, 10) : undefined
    const transmission = searchParams.get("transmission") || undefined
    const seats = searchParams.get("seats") ? parseInt(searchParams.get("seats")!, 10) : undefined
    const pickupDateStr = searchParams.get("pickupDate")
    const returnDateStr = searchParams.get("returnDate")
    const sort = searchParams.get("sort") as "popular" | "cheapest" | "expensive" | undefined

    const pickupDate = pickupDateStr ? new Date(pickupDateStr) : undefined
    const returnDate = returnDateStr ? new Date(returnDateStr) : undefined

    const vehicles = await vehicleService.getVehicles({
      search,
      category,
      maxPrice,
      transmission,
      seats,
      pickupDate,
      returnDate,
      sort,
    })

    return NextResponse.json({ ok: true, data: vehicles })
  } catch (error: any) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 })
  }
}

