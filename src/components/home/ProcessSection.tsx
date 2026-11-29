"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

interface StepItem {
  number: string
  title: string
  subtitle: string
  description: string
  images: (string | null)[]
}

interface ProcessSectionProps {
  stepImages?: {
    [key: string]: (string | null)[]
  }
}

export function ProcessSection({ stepImages = {} }: ProcessSectionProps) {
  const containerRef = useRef<HTMLElement>(null)

  const steps: StepItem[] = [
    {
      number: "01",
      title: "Pilih Mobil",
      subtitle: "Katalog Terkurasi & Transparan",
      description:
        "Telusuri koleksi armada kami dari berbagai kategori. Setiap unit dilengkapi informasi tarif harian, kapasitas, transmisi, dan dokumentasi kondisi asli.",
      images: stepImages["step-1"] || [null, null],
    },
    {
      number: "02",
      title: "Ajukan Pesanan",
      subtitle: "Proses Cepat Tanpa Kerumitan",
      description:
        "Tentukan jadwal sewa serta lokasi penjemputan. Lengkapi data identitas dalam formulir terenkripsi tanpa pungutan biaya di awal.",
      images: stepImages["step-2"] || [null, null],
    },
    {
      number: "03",
      title: "Bayar Setelah Dikonfirmasi",
      subtitle: "Verifikasi Jadwal Lebih Dulu",
      description:
        "Sesuai alur resmi FY Rent Car, tim admin memverifikasi ketersediaan jadwal Anda terlebih dahulu. Pembayaran hanya dilakukan setelah pesanan resmi disetujui.",
      images: stepImages["step-3"] || [null, null],
    },
    {
      number: "04",
      title: "Ambil dan Kembalikan",
      subtitle: "Kondisi Prima & Siap Jalan",
      description:
        "Ambil unit di kantor kami atau manfaatkan layanan antar jemput. Mobil diserahkan dalam kondisi bersih, bahan bakar prima, dan siap menemani agenda Anda.",
      images: stepImages["step-4"] || [null, null],
    },
  ]

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      // Animasi kartu gambar masuk dengan translateY 40px ke 0 dan opacity 0 ke 1
      const imageCards = gsap.utils.toArray<HTMLElement>(".process-card")
      imageCards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        )
      })

      // Teks sticky fade transition halus
      const textBlocks = gsap.utils.toArray<HTMLElement>(".process-text-block")
      textBlocks.forEach((block) => {
        gsap.fromTo(
          block,
          { opacity: 0.3, y: 15 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: block.parentElement,
              start: "top 60%",
              end: "bottom 40%",
              toggleActions: "play reverse play reverse",
            },
          }
        )
      })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="cara-sewa"
      ref={containerRef}
      className="w-full bg-[#f5f7fa] text-[#132238] overflow-hidden"
    >
      {/* Intro Header */}
      <div className="container mx-auto px-6 py-20 border-b border-[#e4e9f0]">
        <div className="max-w-2xl">
          <span className="text-xs uppercase tracking-[0.25em] text-[#2563eb] font-semibold block mb-3">
            PANDUAN PEMESANAN
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#142b4a] tracking-tight leading-tight mb-4">
            Empat Langkah Menuju Perjalanan Nyaman
          </h2>
          <p className="text-sm md:text-base text-[#66758a] font-light leading-relaxed">
            Alur sewa terstruktur dengan jaminan kepastian armada. Kami memverifikasi setiap pesanan sebelum pembayaran untuk memastikan jadwal Anda selalu terakomodasi.
          </p>
        </div>
      </div>

      {/* 4 Langkah Sewa (Alternating Sticky Split-Screen) */}
      {steps.map((step, idx) => {
        const isEven = idx % 2 === 1 // langkah 2 & 4 bergantian posisi

        return (
          <div
            key={step.number}
            className={`relative min-h-[100svh] md:min-h-[125svh] flex flex-col ${
              isEven ? "md:flex-row-reverse" : "md:flex-row"
            } border-b border-[#e4e9f0]`}
          >
            {/* Sticky Column: Text (CSS sticky, no ScrollTrigger pin) */}
            <div className="w-full md:w-1/2 md:sticky md:top-0 md:h-[100svh] flex items-center justify-center p-8 sm:p-12 md:p-16 z-10 bg-[#f5f7fa]">
              <div className="process-text-block max-w-md w-full">
                <div className="flex items-baseline gap-4 mb-4">
                  <span className="font-serif text-6xl md:text-8xl font-normal text-[#142b4a]/20 select-none">
                    {step.number}
                  </span>
                  <span className="text-xs uppercase tracking-[0.2em] font-semibold text-[#2563eb]">
                    Langkah {step.number}
                  </span>
                </div>

                <h3 className="font-serif text-3xl md:text-4xl text-[#142b4a] font-light mb-3">
                  {step.title}
                </h3>

                <p className="text-xs uppercase tracking-widest text-[#66758a] font-medium mb-4">
                  {step.subtitle}
                </p>

                <p className="text-sm text-[#506078] font-light leading-relaxed">
                  {step.description}
                </p>

                <div className="w-12 h-[1px] bg-[#2563eb] mt-8" />
              </div>
            </div>

            {/* Scrolling Column: 2-3 Vertical Images (3:4 ratio) */}
            <div className="w-full md:w-1/2 flex flex-col items-center justify-center gap-10 py-12 md:py-24 px-6 md:px-12 bg-white">
              {step.images.map((imgSrc, imgIdx) => (
                <div
                  key={imgIdx}
                  className="process-card w-full max-w-sm aspect-[3/4] relative overflow-hidden bg-[#142b4a] shadow-sm border border-[#e4e9f0]"
                >
                  {imgSrc ? (
                    <Image
                      src={imgSrc}
                      alt={`${step.title} - Dokumentasi ${imgIdx + 1}`}
                      fill
                      sizes="(max-width: 768px) 90vw, 40vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#142b4a] via-[#11243d] to-[#0d1a2c] flex flex-col justify-between p-8 text-white relative">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-[0.25em] text-blue-200">
                          FY RENT CAR
                        </span>
                        <span className="text-xs font-serif text-white/40">
                          {step.number}.{imgIdx + 1}
                        </span>
                      </div>
                      <div className="relative z-10">
                        <span className="text-[10px] uppercase tracking-widest text-white/50 block mb-1">
                          Tahapan {step.number}
                        </span>
                        <h4 className="font-serif text-xl font-normal text-white">
                          {step.title}
                        </h4>
                      </div>
                      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:16px_16px]" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </section>
  )
}
