import Link from "next/link"
import { Icon } from "@/components/ui/Icon"

export const metadata = {
  title: "Akses Tidak Diizinkan - FY Rent Car",
}

export default function UnauthorizedPage() {
  return (
    <main className="error-page">
      <span>
        <Icon name="shield" size={40} />
      </span>
      <h1>Akses tidak diizinkan</h1>
      <p>
        Halaman ini membutuhkan peran yang berbeda. Masuk dengan akun yang sesuai.
      </p>
      <Link href="/login" className="btn btn-primary">
        Masuk dengan Akun Lain
      </Link>
    </main>
  )
}

