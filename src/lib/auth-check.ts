import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { Peran } from "@prisma/client"

export async function checkRole(allowedRoles: Peran[]) {
  const session = await auth()

  if (!session?.user) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { success: false, error: "Autentikasi diperlukan. Silakan masuk terlebih dahulu." },
        { status: 401 }
      ),
    }
  }

  const userRole = session.user.role as Peran

  if (!allowedRoles.includes(userRole)) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { success: false, error: "Akses ditolak. Anda tidak memiliki izin untuk tindakan ini." },
        { status: 403 }
      ),
    }
  }

  return {
    authorized: true as const,
    user: session.user,
  }
}
