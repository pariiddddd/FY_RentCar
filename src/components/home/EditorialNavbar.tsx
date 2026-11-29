"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { Logo } from "@/components/ui/Logo"
import { Icon } from "@/components/ui/Icon"

export function EditorialNavbar() {
  const { data: session } = useSession()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const user = session?.user

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) {
        setScrolled(true)
      } else {
        setScrolled(false)
      }
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const getDashboardUrl = () => {
    if (!user) return "/login"
    if (user.role === "ADMIN" || user.role === "PEMILIK") return "/admin/overview"
    return "/account/overview"
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${
        scrolled
          ? "bg-[#142b4a]/95 backdrop-blur-md border-b border-white/10 py-3 shadow-lg"
          : "bg-transparent border-b border-white/10 py-5"
      }`}
    >
      <div className="container flex items-center justify-between">
        {/* Logo */}
        <Logo light />

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-9 text-xs uppercase tracking-[0.2em] font-medium text-white/80">
          <Link
            href="#armada"
            className="hover:text-white transition-colors duration-200 py-1"
          >
            Armada
          </Link>
          <Link
            href="#cara-sewa"
            className="hover:text-white transition-colors duration-200 py-1"
          >
            4 Langkah Sewa
          </Link>
          <Link
            href="#tentang"
            className="hover:text-white transition-colors duration-200 py-1"
          >
            Tentang
          </Link>
          <Link
            href="#kontak"
            className="hover:text-white transition-colors duration-200 py-1"
          >
            Kontak
          </Link>
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <Link
              href={getDashboardUrl()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/30 text-xs font-medium tracking-wider text-white hover:bg-white/10 transition-colors"
            >
              <Icon name="user" size={14} />
              <span>{user.name ? user.name.split(" ")[0] : "Akun"}</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-xs font-medium uppercase tracking-widest text-white/80 hover:text-white px-3 py-2 transition-colors"
              >
                Masuk
              </Link>
              <Link
                href="/catalog"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white text-[#142b4a] hover:bg-gray-100 text-xs font-semibold tracking-wider transition-all duration-200"
              >
                Pesan Sekarang
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden flex items-center justify-center w-11 h-11 text-white border border-white/20 rounded-full"
          aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
        >
          <Icon name={mobileMenuOpen ? "x" : "menu"} size={20} />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#142b4a] border-t border-white/10 px-6 py-8 flex flex-col gap-6 text-sm uppercase tracking-widest text-white/90 animate-fadeIn">
          <Link
            href="#armada"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 border-b border-white/10 hover:text-white"
          >
            Armada
          </Link>
          <Link
            href="#cara-sewa"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 border-b border-white/10 hover:text-white"
          >
            4 Langkah Sewa
          </Link>
          <Link
            href="#tentang"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 border-b border-white/10 hover:text-white"
          >
            Tentang
          </Link>
          <Link
            href="#kontak"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 border-b border-white/10 hover:text-white"
          >
            Kontak
          </Link>

          <div className="pt-4 flex flex-col gap-3">
            {user ? (
              <Link
                href={getDashboardUrl()}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 py-3 rounded-full border border-white/30 text-white font-medium text-xs tracking-wider"
              >
                <Icon name="user" size={16} /> Area {user.role === "ADMIN" ? "Admin" : user.role === "PEMILIK" ? "Pemilik" : "Pelanggan"}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 text-center border border-white/20 rounded-full text-white text-xs font-medium"
                >
                  Masuk
                </Link>
                <Link
                  href="/catalog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 text-center bg-white text-[#142b4a] rounded-full text-xs font-semibold"
                >
                  Pesan Sekarang
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
