"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { Logo } from "@/components/ui/Logo"
import { Icon, IconName } from "@/components/ui/Icon"

const customerNav: [string, IconName, string][] = [
  ["overview", "dashboard", "Ringkasan"],
  ["bookings", "calendar", "Pemesanan Saya"],
  ["history", "clock", "Riwayat Penyewaan"],
  ["payments", "wallet", "Pembayaran"],
  ["profile", "user", "Profil Saya"],
  ["notifications", "shield", "Notifikasi"],
]

export function CustomerSidebar() {
  const pathname = usePathname()
  const currentKey = pathname.split("/")[2] || "overview"

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" })
  }

  return (
    <aside className="dash-sidebar">
      <Logo light />
      <nav>
        {customerNav.map(([key, icon, label]) => (
          <Link
            key={key}
            href={`/account/${key}`}
            className={currentKey === key ? "active" : ""}
          >
            <Icon name={icon} />
            {label}
          </Link>
        ))}
        <button
          type="button"
          className="mobile-dash-logout"
          onClick={handleLogout}
        >
          <Icon name="x" />
          Keluar
        </button>
      </nav>
      <button
        type="button"
        className="logout"
        onClick={handleLogout}
      >
        ← Keluar
      </button>
    </aside>
  )
}

