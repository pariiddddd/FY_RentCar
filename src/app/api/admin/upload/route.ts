import { NextRequest, NextResponse } from "next/server"
import { checkRole } from "@/lib/auth-check"
import { Peran } from "@prisma/client"
import fs from "fs"
import path from "path"

const MAX_SIZE = 2 * 1024 * 1024 // 2 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]

export async function POST(req: NextRequest) {
  const authCheck = await checkRole([Peran.ADMIN])
  if (!authCheck.authorized) return authCheck.response

  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Berkas gambar tidak ditemukan." },
        { status: 400 }
      )
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: "Tipe berkas tidak didukung. Harap unggah gambar JPG, PNG, atau WebP." },
        { status: 400 }
      )
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { success: false, error: "Ukuran berkas melebihi batas maksimal 2 MB." },
        { status: 400 }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const uploadsDir = path.join(process.cwd(), "public", "uploads")
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true })
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_").toLowerCase()
    const filename = `${Date.now()}-${safeName}`
    const filePath = path.join(uploadsDir, filename)

    fs.writeFileSync(filePath, buffer)

    return NextResponse.json({
      success: true,
      url: `/uploads/${filename}`,
    })
  } catch (error) {
    console.error("[UPLOAD ERROR]", error)
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengunggah gambar." },
      { status: 500 }
    )
  }
}
