import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { notificationService } from "@/services/notification.service"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, message: "Akses tidak diizinkan" }, { status: 401 })
  }

  try {
    const list = await notificationService.getNotifications(session.user.id)
    const unread = await notificationService.getUnreadCount(session.user.id)
    return NextResponse.json({ ok: true, data: list, unread })
  } catch (error: any) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 })
  }
}

export async function PATCH() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, message: "Akses tidak diizinkan" }, { status: 401 })
  }

  try {
    await notificationService.markAllAsRead(session.user.id)
    return NextResponse.json({ ok: true, message: "Semua notifikasi ditandai dibaca" })
  } catch (error: any) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 })
  }
}

