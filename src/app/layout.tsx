import type { Metadata } from "next"
import { Inter, Cormorant_Garamond } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/providers/SessionProvider"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
})

export const metadata: Metadata = {
  title: "FY Rent Car - Sewa Mobil Lepas Kunci & Nyaman",
  description: "Sistem Pemesanan dan Manajemen Rental Mobil FY Rent Car",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <body className={`${inter.className} ${inter.variable} ${cormorant.variable} bg-[#f5f7fa] text-[#132238] antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
