import { Suspense } from "react"
import { AuthForm } from "@/components/auth/AuthForm"

export const metadata = {
  title: "Daftar Akun - FY Rent Car",
  description: "Daftar akun baru FY Rent Car",
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="container py-12 text-center">Memuat...</div>}>
      <AuthForm initialMode="register" />
    </Suspense>
  )
}

