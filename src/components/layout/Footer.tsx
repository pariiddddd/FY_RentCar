import Link from "next/link"
import { Logo } from "@/components/ui/Logo"

export function Footer() {
  return (
    <footer id="kontak" className="bg-[#0e213b] text-white border-t border-white/10">
      <div className="container mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <Logo light />
          <p className="mt-4 text-xs text-white/60 leading-relaxed font-light max-w-xs">
            Layanan sewa mobil lepas kunci dengan standar armada terawat dan proses pemesanan yang transparan di Padang, Sumatera Barat.
          </p>
        </div>

        <div>
          <h4 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-white/90 mb-4">
            Kantor Pusat
          </h4>
          <p className="text-xs text-white/60 leading-relaxed font-light">
            Lubuk Buaya, Koto Tangah
            <br />
            Kota Padang, Sumatera Barat 25173
            <br />
            Indonesia
          </p>
        </div>

        <div>
          <h4 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-white/90 mb-4">
            Kontak &amp; Operasional
          </h4>
          <p className="text-xs text-white/60 leading-relaxed font-light mb-2">
            Telepon: +62 21 5088 2026
            <br />
            Email: halo@fyrentcar.id
          </p>
          <span className="inline-block text-[10px] uppercase tracking-wider text-blue-300 font-medium">
            Layanan 24 Jam
          </span>
        </div>

        <div>
          <h4 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-white/90 mb-4">
            Tautan Cepat
          </h4>
          <ul className="flex flex-col gap-2 text-xs text-white/60 font-light">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                Beranda
              </Link>
            </li>
            <li>
              <Link href="/mobil" className="hover:text-white transition-colors">
                Daftar Mobil
              </Link>
            </li>
            <li>
              <Link href="/#cara-sewa" className="hover:text-white transition-colors">
                4 Langkah Pemesanan
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/45">
          <span>© 2026 FY Rent Car. Seluruh hak dilindungi.</span>
          <span>Padang, Sumatera Barat</span>
        </div>
      </div>
    </footer>
  )
}
