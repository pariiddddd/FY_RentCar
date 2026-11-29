"use client"

import { useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { Logo } from "@/components/ui/Logo"
import { Button } from "@/components/ui/Button"
import { Icon } from "@/components/ui/Icon"

export function Header() {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)

  const user = session?.user

  const getDashboardUrl = () => {
    if (!user) return "/login"
    if (user.role === "ADMIN" || user.role === "PEMILIK") return "/admin/overview"
    return "/account/overview"
  }

  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Logo />
        <nav className={open ? "nav-links open" : "nav-links"}>
          <Link href="/" onClick={() => setOpen(false)}>Beranda</Link>
          <Link href="/catalog" onClick={() => setOpen(false)}>Daftar Mobil</Link>
          <Link href="/#cara-sewa" onClick={() => setOpen(false)}>Cara Sewa</Link>
          <Link href="/#tentang" onClick={() => setOpen(false)}>Tentang Kami</Link>
          <Link href="/#kontak" onClick={() => setOpen(false)}>Kontak</Link>
          {user && (
            <Link
              href={getDashboardUrl()}
              className="mobile-account-link"
              onClick={() => setOpen(false)}
            >
              Area {user.role === "ADMIN" ? "Admin" : user.role === "PEMILIK" ? "Pemilik" : "Pelanggan"}
            </Link>
          )}
        </nav>
        <div className="nav-actions">
          {user ? (
            <Link href={getDashboardUrl()} className="btn btn-primary">
              <Icon name="user" size={16} /> {user.name ? user.name.split(" ")[0] : "Akun"}
            </Link>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost">
                Masuk
              </Link>
              <Link href="/register" className="btn btn-primary">
                Daftar
              </Link>
            </>
          )}
        </div>
        <button
          className="menu-btn"
          onClick={() => setOpen(!open)}
          aria-label="Buka menu"
        >
          <Icon name={open ? "x" : "menu"} />
        </button>
      </div>
    </header>
  )
}

