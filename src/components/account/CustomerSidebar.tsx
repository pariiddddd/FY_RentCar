"use client"

import { useState } from "react"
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

export function CustomerSidebar({ userName = "Pelanggan" }: { userName?: string }) {
  const pathname = usePathname()
  const currentKey = pathname.split("/")[2] || "overview"
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" })
  }

  const NavContent = () => (
    <div className="flex flex-col h-full bg-[#142b4a] text-white p-5 border-r border-white/10">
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

      <div className="my-5 px-3 py-2.5 bg-white/5 rounded-md border border-white/10 flex items-center justify-between">
        <div className="truncate">
          <p className="text-xs font-medium text-white truncate">{userName}</p>
          <p className="text-[10px] tracking-[0.15em] uppercase text-sky-200/80">
            Akun Pelanggan
          </p>
        </div>
        <span className="w-2 h-2 rounded-full bg-[#2563eb] shrink-0" />
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto">
        <div>
          <span className="block px-3 mb-2 text-[10px] tracking-[0.2em] uppercase text-white/40 font-semibold">
            Menu Akun
          </span>
          <nav className="space-y-1">
            {customerNav.map(([key, icon, label]) => {
              const active = currentKey === key
              return (
                <Link
                  key={key}
                  href={`/account/${key}`}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#2563eb] text-white"
                      : "text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon name={icon} size={15} />
                  <span>{label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        <div>
          <span className="block px-3 mb-2 text-[10px] tracking-[0.2em] uppercase text-white/40 font-semibold">
            Pintasan
          </span>
          <nav className="space-y-1">
            <Link
              href="/mobil"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium text-white/70 hover:bg-white/5 hover:text-white transition-colors"
            >
              <Icon name="car" size={15} />
              <span>Jelajahi Armada</span>
            </Link>
          </nav>
        </div>
      </div>

      <div className="pt-4 mt-auto border-t border-white/10">
        <button
          type="button"
          onClick={handleLogout}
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
      {/* Mobile Topbar */}
      <div className="md:hidden sticky top-0 z-40 bg-[#142b4a] text-white px-4 py-3 flex items-center justify-between border-b border-white/10">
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

      {/* Mobile Drawer */}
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

      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 h-screen sticky top-0 shrink-0">
        <NavContent />
      </aside>
    </>
  )
}
