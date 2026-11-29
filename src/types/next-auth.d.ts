import { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: "PELANGGAN" | "ADMIN" | "PEMILIK"
    } & DefaultSession["user"]
  }

  interface User {
    role: "PELANGGAN" | "ADMIN" | "PEMILIK"
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string
    role?: "PELANGGAN" | "ADMIN" | "PEMILIK"
  }
}

