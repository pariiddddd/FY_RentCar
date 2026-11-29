import { Suspense } from "react"
import { AuthForm } from "@/components/auth/AuthForm"

export const metadata = {
  title: "Masuk - FY Rent Car",
  description: "Masuk ke akun FY Rent Car Anda",
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container py-12 text-center">Memuat...</div>}>
      <AuthForm initialMode="login" />
    </Suspense>
  )
}

