import Link from "next/link"
import { Logo } from "@/components/ui/Logo"

export function ClosingSection() {
  return (
    <footer id="kontak" className="w-full bg-[#0d2038] text-white">
      {/* Editorial Luxury CTA Section */}
      <div className="container mx-auto px-6 py-24 sm:py-32 border-b border-white/10">
        <div className="max-w-3xl">
          <span className="text-xs uppercase tracking-[0.25em] text-blue-300/80 font-medium block mb-4">
            RESERVASI EKSKLUSIF
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-light text-white tracking-tight leading-[1.15] mb-8">
            Kenyamanan dan kepastian armada terbaik untuk setiap kilometer perjalanan Anda.
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/catalog"
              className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-[#2563eb] text-white hover:bg-blue-600 text-xs font-semibold uppercase tracking-widest transition-all duration-300 shadow-xl shadow-blue-900/30"
            >
              Mulai Pesan Sekarang
            </Link>
            <a
              href="tel:+622150882026"
              className="inline-flex items-center justify-center px-8 py-4 rounded-full border border-white/30 text-white hover:bg-white/10 text-xs font-medium uppercase tracking-widest transition-all duration-300"
            >
              Hubungi Layanan Konsumen
            </a>
          </div>
        </div>
      </div>

      {/* Information Grid & Contacts */}
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-white/10 pb-16">
          <div className="flex flex-col gap-4">
            <Logo light />
            <p className="text-xs text-white/60 leading-relaxed font-light">
              Layanan rental mobil lepas kunci terpercaya di Sumatera Barat dengan standar kenyamanan, kebersihan prima, dan transparansi penuh.
            </p>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-white/90 mb-5">
              Kantor Pusat
            </h3>
            <p className="text-xs text-white/60 leading-relaxed font-light">
              Lubuk Buaya, Koto Tangah
              <br />
              Kota Padang, Sumatera Barat 25173
              <br />
              Indonesia
            </p>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-white/90 mb-5">
              Kontak & Operasional
            </h3>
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
            <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-white/90 mb-5">
              Tautan Cepat
            </h3>
            <ul className="flex flex-col gap-2.5 text-xs text-white/60 font-light">
              <li>
                <Link href="#armada" className="hover:text-white transition-colors">
                  Armada Pilihan
                </Link>
              </li>
              <li>
                <Link href="#cara-sewa" className="hover:text-white transition-colors">
                  4 Langkah Pemesanan
                </Link>
              </li>
              <li>
                <Link href="/catalog" className="hover:text-white transition-colors">
                  Katalog Kendaraan
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Akses Akun Pelanggan
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/40 font-light">
          <span>© 2026 FY Rent Car. Seluruh hak dilindungi.</span>
          <span>Sistem Pemesanan dan Manajemen Rental Mobil FY Rent Car</span>
        </div>
      </div>
    </footer>
  )
}
