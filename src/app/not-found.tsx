import Link from "next/link"

export const metadata = {
  title: "Halaman Tidak Ditemukan - FY Rent Car",
}

export default function NotFound() {
  return (
    <main className="error-page">
      <b>404</b>
      <h1>Halaman tidak ditemukan</h1>
      <p>Tautan mungkin sudah berubah atau data tidak tersedia.</p>
      <Link href="/" className="btn btn-primary">
        Kembali ke Beranda
      </Link>
    </main>
  )
}

