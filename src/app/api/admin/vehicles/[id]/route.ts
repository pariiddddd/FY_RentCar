import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { checkRole } from "@/lib/auth-check"
import { Peran, Transmisi } from "@prisma/client"
import { vehicleService } from "@/services/vehicle.service"
import { vehicleSchema } from "@/lib/validations/vehicle.schema"

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const { id } = await params
    const body = await req.json()
    const parsed = vehicleSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      )
    }

    const updated = await vehicleService.updateVehicle(id, {
      ...parsed.data,
      transmisi: parsed.data.transmisi as Transmisi,
    })

    revalidatePath("/")
    revalidatePath("/mobil")

    return NextResponse.json({ success: true, data: updated })
  } catch (error: any) {
    console.error("[ADMIN UPDATE VEHICLE ERROR]", error)
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "Nomor plat kendaraan sudah digunakan mobil lain" },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui kendaraan" },
      { status: 500 }
    )
  }
}
