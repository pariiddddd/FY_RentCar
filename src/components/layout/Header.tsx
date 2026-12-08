"use client"

import Link from "next/link"
import { useSession } from "next-auth/react"
import { Logo } from "@/components/ui/Logo"
import { Icon } from "@/components/ui/Icon"

export function Header() {
  const { data: session } = useSession()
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

        <div className="flex items-center gap-3">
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
      </div>
    </header>
  )
}
