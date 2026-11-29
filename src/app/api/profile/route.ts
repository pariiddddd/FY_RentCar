import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const updateProfileSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  phone: z.string().min(8, "Nomor telepon minimal 8 karakter"),
  address: z.string().min(5, "Alamat minimal 5 karakter"),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, message: "Akses tidak diizinkan" }, { status: 401 })
  }

  const user = await prisma.pengguna.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      nama: true,
      nomorTelepon: true,
      alamat: true,
      peran: true,
      dibuatPada: true,
    },
  })

  if (!user) {
    return NextResponse.json({ ok: false, message: "Pengguna tidak ditemukan" }, { status: 404 })
  }

  return NextResponse.json({ ok: true, data: user })
}

export async function PATCH(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, message: "Akses tidak diizinkan" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const validated = updateProfileSchema.parse(body)

    const updatedUser = await prisma.$transaction(async (tx) => {
      const u = await tx.pengguna.update({
        where: { id: session.user.id },
        data: {
          nama: validated.name,
          nomorTelepon: validated.phone,
          alamat: validated.address,
        },
      })

      // Upsert Pelanggan record
      await tx.pelanggan.upsert({
        where: { penggunaId: session.user.id },
        update: {
          nama: validated.name,
          nomorTelepon: validated.phone,
          alamat: validated.address,
        },
        create: {
          penggunaId: session.user.id,
          nama: validated.name,
          nomorTelepon: validated.phone,
          alamat: validated.address,
        },
      })

      return u
    })

    return NextResponse.json({
      ok: true,
      message: "Profil berhasil diperbarui.",
      data: {
        id: updatedUser.id,
        nama: updatedUser.nama,
        email: updatedUser.email,
        nomorTelepon: updatedUser.nomorTelepon,
        alamat: updatedUser.alamat,
      },
    })
  } catch (error: any) {
    return NextResponse.json(
      { ok: false, message: error.message || "Gagal memperbarui profil" },
      { status: 400 },
    )
  }
}

