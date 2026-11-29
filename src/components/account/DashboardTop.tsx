"use client"

import Link from "next/link"
import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"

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
    <header className="dash-top">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div>
        <Link
          href="/account/notifications"
          className="notification"
          aria-label="Lihat notifikasi"
        >
          {unread > 0 ? unread : "○"}
        </Link>
        <div className="admin-user">
          <span>{initials}</span>
          <div>
            <b>{userName}</b>
            <small>{roleLabel}</small>
          </div>
        </div>
      </div>
    </header>
  )
}

