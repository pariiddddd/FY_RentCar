import Link from "next/link"
import { Logo } from "@/components/ui/Logo"

export function Footer() {
  return (
    <footer id="kontak">
      <div className="container footer-grid">
        <div>
          <Logo light />
          <p>
            Solusi rental mobil tepercaya untuk perjalanan bisnis, keluarga, dan
            liburanmu.
          </p>
          <span className="socials">Instagram · LinkedIn · Facebook</span>
        </div>
        <div>
          <h4>Perusahaan</h4>
          <Link href="/#tentang">Tentang Kami</Link>
          <a href="#kontak">Hubungi Kami</a>
        </div>
        <div>
          <h4>Layanan</h4>
          <Link href="/catalog">Daftar Mobil</Link>
          <Link href="/#cara-sewa">Cara Sewa</Link>
        </div>
        <div>
          <h4>Hubungi kami</h4>
          <p>
            Lubuk Buaya
            <br />
            Padang, Sumatera Barat
          </p>
          <p>
            +62 21 5088 2026
            <br />
            halo@fyrentcar.id
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 FY Rent Car. Seluruh hak dilindungi.</span>
        <span>Sistem Pemesanan dan Manajemen Rental Mobil FY Rent Car.</span>
      </div>
    </footer>
  )
}

