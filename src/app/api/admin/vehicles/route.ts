import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { checkRole } from "@/lib/auth-check"
import { Peran, Transmisi } from "@prisma/client"
import { vehicleService } from "@/services/vehicle.service"
import { vehicleSchema } from "@/lib/validations/vehicle.schema"

export async function GET() {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const vehicles = await vehicleService.getAllAdmin()
    return NextResponse.json({ success: true, data: vehicles })
  } catch (error) {
    console.error("[ADMIN GET VEHICLES ERROR]", error)
    return NextResponse.json(
      { success: false, error: "Gagal mengambil daftar kendaraan" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const body = await req.json()
    const parsed = vehicleSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      )
    }

    const vehicle = await vehicleService.createVehicle({
      ...parsed.data,
      transmisi: parsed.data.transmisi as Transmisi,
    })

    revalidatePath("/")
    revalidatePath("/mobil")

    return NextResponse.json({ success: true, data: vehicle }, { status: 201 })
  } catch (error: any) {
    console.error("[ADMIN CREATE VEHICLE ERROR]", error)
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "Nomor plat kendaraan sudah terdaftar" },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { success: false, error: "Gagal menambahkan kendaraan" },
      { status: 500 }
    )
  }
}
