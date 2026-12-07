import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { checkRole } from "@/lib/auth-check"
import { Peran } from "@prisma/client"
import { vehicleService } from "@/services/vehicle.service"

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const { id } = await params
    const updated = await vehicleService.toggleActive(id)
    revalidatePath("/")
    revalidatePath("/mobil")
    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error("[ADMIN TOGGLE VEHICLE ERROR]", error)
    return NextResponse.json(
      { success: false, error: "Gagal mengubah status aktif kendaraan" },
      { status: 500 }
    )
  }
}
