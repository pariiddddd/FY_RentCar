"use client"

import Link from "next/link"
import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { Icon } from "@/components/ui/Icon"

export function DashboardTop({
  title,
  subtitle,
}: {
  title: string
  subtitle: string
}) {
  const { data: session } = useSession()
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    async function fetchUnread() {
      try {
        const res = await fetch("/api/notifications")
        const json = await res.json()
        if (json.ok) {
          setUnread(json.unread || 0)
        }
      } catch {
        // silent
      }
    }
    fetchUnread()
  }, [])

  const userName = session?.user?.name || "Pengguna"
  const initials = userName
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  const roleLabel =
    session?.user?.role === "ADMIN"
      ? "Administrator"
      : session?.user?.role === "PEMILIK"
      ? "Pemilik"
      : "Pelanggan"

  return (
    <header className="mb-8 pb-5 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#142b4a] tracking-tight">
          {title}
        </h1>
        <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/account/notifications"
          aria-label="Lihat notifikasi"
          className="relative w-9 h-9 rounded-md bg-white border border-slate-200/80 text-[#142b4a] hover:border-[#2563eb] flex items-center justify-center transition-colors"
        >
          <Icon name="shield" size={16} />
          {unread > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2563eb] text-white text-[10px] font-bold flex items-center justify-center">
              {unread}
            </span>
          )}
        </Link>

        <div className="flex items-center gap-2.5 bg-white px-3 py-1.5 rounded-md border border-slate-200/80">
          <span className="w-7 h-7 rounded-full bg-[#142b4a] text-white text-[10px] font-bold flex items-center justify-center">
            {initials}
          </span>
          <div className="leading-tight">
            <b className="block text-xs font-semibold text-[#142b4a]">{userName}</b>
            <small className="text-[10px] text-slate-400">{roleLabel}</small>
          </div>
        </div>
      </div>
    </header>
  )
}
