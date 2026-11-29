import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { Peran } from "@prisma/client"

const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter."),
  email: z.string().email("Format email tidak valid."),
  phone: z.string().min(9, "Nomor telepon minimal 9 digit."),
  address: z.string().min(5, "Alamat minimal 5 karakter."),
  password: z.string().min(8, "Kata sandi minimal 8 karakter."),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const validated = registerSchema.parse(body)

    const existingUser = await prisma.pengguna.findUnique({
      where: { email: validated.email.toLowerCase().trim() },
    })

    if (existingUser) {
      return NextResponse.json(
        { ok: false, message: "Email sudah terdaftar. Silakan masuk." },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(validated.password, 10)

    const user = await prisma.pengguna.create({
      data: {
        nama: validated.name,
        email: validated.email.toLowerCase().trim(),
        nomorTelepon: validated.phone,
        alamat: validated.address,
        kataSandi: hashedPassword,
        peran: Peran.PELANGGAN,
        pelanggan: {
          create: {
            nama: validated.name,
            nomorTelepon: validated.phone,
            alamat: validated.address,
          },
        },
      },
    })

    return NextResponse.json({
      ok: true,
      message: "Pendaftaran berhasil. Silakan masuk.",
      userId: user.id,
    })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { ok: false, message: error.errors[0]?.message || "Data tidak valid." },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { ok: false, message: error.message || "Terjadi kesalahan server." },
      { status: 500 }
    )
  }
}

