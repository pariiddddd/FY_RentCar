import NextAuth from "next-auth"
import { authConfig } from "@/lib/auth.config"
import { NextResponse } from "next/server"

const { auth } = NextAuth(authConfig)

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth
  const userRole = req.auth?.user?.role

  const isAdminRoute = nextUrl.pathname.startsWith("/admin")
  const isAccountRoute = nextUrl.pathname.startsWith("/account")

  if (isAdminRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL(`/login?callbackUrl=${encodeURIComponent(nextUrl.pathname)}`, nextUrl))
    }
    if (userRole !== "ADMIN" && userRole !== "PEMILIK") {
      return NextResponse.redirect(new URL("/unauthorized", nextUrl))
    }

    // Role PEMILIK hanya diizinkan membuka Dashboard (/admin) dan Laporan (/admin/laporan)
    if (userRole === "PEMILIK") {
      const isAllowedForOwner = nextUrl.pathname === "/admin" || nextUrl.pathname.startsWith("/admin/laporan")
      if (!isAllowedForOwner) {
        return NextResponse.redirect(new URL("/unauthorized", nextUrl))
      }
    }
  }

  if (isAccountRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL(`/login?callbackUrl=${encodeURIComponent(nextUrl.pathname)}`, nextUrl))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"],
}
