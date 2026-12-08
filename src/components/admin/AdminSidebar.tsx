"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { Logo } from "@/components/ui/Logo"
import { Icon, IconName } from "@/components/ui/Icon"

interface AdminSidebarProps {
  role: string
  userName: string
}

interface MenuItem {
  name: string
  href: string
  icon: IconName
  ownerAllowed: boolean
}

const MENU_ITEMS: MenuItem[] = [
  { name: "Dashboard", href: "/admin", icon: "dashboard", ownerAllowed: true },
  { name: "Armada Mobil", href: "/admin/mobil", icon: "car", ownerAllowed: false },
  { name: "Pesanan", href: "/admin/pesanan", icon: "calendar", ownerAllowed: false },
  { name: "Pembayaran", href: "/admin/pembayaran", icon: "wallet", ownerAllowed: false },
  { name: "Pengambilan & Kembali", href: "/admin/pengambilan", icon: "settings", ownerAllowed: false },
  { name: "Pelanggan", href: "/admin/pelanggan", icon: "user", ownerAllowed: false },
  { name: "Laporan", href: "/admin/laporan", icon: "chart", ownerAllowed: true },
]

export function AdminSidebar({ role, userName }: AdminSidebarProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isOwner = role === "PEMILIK"
  const visibleItems = MENU_ITEMS.filter((item) => (isOwner ? item.ownerAllowed : true))

  const NavContent = () => (
    <div className="flex flex-col h-full bg-[#142b4a] text-white p-5 border-r border-white/10">
      {/* Brand Logo */}
      <div className="pb-6 border-b border-white/10 flex items-center justify-between">
        <Logo light />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="md:hidden text-white/70 hover:text-white p-1"
          aria-label="Tutup Menu"
        >
          <Icon name="x" size={18} />
        </button>
      </div>

      {/* Role Pill */}
      <div className="my-5 px-3 py-2 bg-white/5 rounded-md border border-white/10 flex items-center justify-between">
        <div className="truncate">
          <p className="text-xs font-medium text-white truncate">{userName}</p>
          <p className="text-[10px] tracking-[0.15em] uppercase text-sky-200/80">
            {role === "PEMILIK" ? "Role: Pemilik" : "Role: Admin"}
          </p>
        </div>
        <span className="w-2 h-2 rounded-full bg-[#2563eb]" />
      </div>

      {/* Nav Menu */}
      <div className="flex-1 space-y-6 overflow-y-auto">
        <div>
          <span className="block px-3 mb-2 text-[10px] tracking-[0.2em] uppercase text-white/40 font-semibold">
            Menu Utama
          </span>
          <nav className="space-y-1">
            {visibleItems.map((item) => {
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname === item.href || pathname.startsWith(item.href + "/")
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-[#2563eb] text-white"
                      : "text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon name={item.icon} size={15} />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Footer Info & Logout */}
      <div className="pt-4 mt-auto border-t border-white/10">
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors"
        >
          <Icon name="x" size={15} />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Topbar with Hamburger */}
      <div className="md:hidden print:hidden sticky top-0 z-40 bg-[#142b4a] text-white px-4 py-3 flex items-center justify-between border-b border-white/10">
        <Logo light />
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="p-1.5 text-white/80 hover:text-white bg-white/5 rounded-md border border-white/10"
          aria-label="Buka Menu"
        >
          <Icon name="menu" size={20} />
        </button>
      </div>

      {/* Mobile Backdrop & Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full shadow-2xl z-10">
            <NavContent />
          </div>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block print:hidden w-64 h-screen sticky top-0 shrink-0">
        <NavContent />
      </aside>
    </>
  )
}
