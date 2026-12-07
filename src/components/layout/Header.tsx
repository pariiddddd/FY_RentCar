"use client"

import { useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { Logo } from "@/components/ui/Logo"
import { Icon } from "@/components/ui/Icon"

export function Header() {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)

  const user = session?.user

  const getDashboardUrl = () => {
    if (!user) return "/login"
    if (user.role === "ADMIN" || user.role === "PEMILIK") return "/admin"
    return "/account/overview"
  }

  return (
    <header className="sticky top-0 left-0 right-0 z-50 bg-[#142b4a] border-b border-white/10 text-white">
      <div className="container mx-auto px-6 py-3.5 flex items-center justify-between">
        <Logo light />

        <nav className="hidden md:flex items-center gap-8 text-[11px] uppercase tracking-[0.2em] font-medium text-white/80">
          <Link href="/" className="hover:text-white transition-colors py-1">
            Beranda
          </Link>
          <Link href="/mobil" className="hover:text-white transition-colors py-1">
            Daftar Mobil
          </Link>
          <Link href="/#cara-sewa" className="hover:text-white transition-colors py-1">
            4 Langkah Sewa
          </Link>
          <Link href="/#kontak" className="hover:text-white transition-colors py-1">
            Kontak
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <Link
              href={getDashboardUrl()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#2563eb] hover:bg-blue-600 text-white text-xs font-medium transition-colors"
            >
              <Icon name="user" size={14} />
              <span>{user.name ? user.name.split(" ")[0] : "Akun"}</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 text-xs font-medium text-white/85 hover:text-white transition-colors"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-md bg-[#2563eb] hover:bg-blue-600 text-white text-xs font-medium transition-colors"
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden p-1.5 text-white/85 hover:text-white bg-white/5 rounded-md border border-white/10"
          onClick={() => setOpen(!open)}
          aria-label="Menu navigasi"
        >
          <Icon name={open ? "x" : "menu"} size={20} />
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-[#0e213b] border-t border-white/10 px-6 py-4 space-y-3">
          <nav className="flex flex-col gap-2.5 text-xs uppercase tracking-[0.18em] text-white/85">
            <Link href="/" onClick={() => setOpen(false)} className="py-1.5">
              Beranda
            </Link>
            <Link href="/mobil" onClick={() => setOpen(false)} className="py-1.5">
              Daftar Mobil
            </Link>
            <Link href="/#cara-sewa" onClick={() => setOpen(false)} className="py-1.5">
              4 Langkah Sewa
            </Link>
            <Link href="/#kontak" onClick={() => setOpen(false)} className="py-1.5">
              Kontak
            </Link>
          </nav>
          <div className="pt-3 border-t border-white/10 flex items-center gap-3">
            {user ? (
              <Link
                href={getDashboardUrl()}
                onClick={() => setOpen(false)}
                className="w-full text-center py-2.5 rounded-md bg-[#2563eb] text-white text-xs font-medium"
              >
                Area {user.role === "ADMIN" ? "Admin" : user.role === "PEMILIK" ? "Pemilik" : "Pelanggan"}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center py-2 rounded-md border border-white/20 text-white text-xs font-medium"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center py-2 rounded-md bg-[#2563eb] text-white text-xs font-medium"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
