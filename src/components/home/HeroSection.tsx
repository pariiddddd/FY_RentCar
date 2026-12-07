"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

interface HeroSectionProps {
  heroImages: (string | null)[]
  hasVideo?: boolean
}

export function HeroSection({ heroImages, hasVideo = false }: HeroSectionProps) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const heroRef = useRef<HTMLElement>(null)
  const bgContainerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  // Auto slide crossfade 6 detik
  useEffect(() => {
    // Cek prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReducedMotion || hasVideo) {
      return
    }

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length)
    }, 6000)

    return () => clearInterval(interval)
  }, [heroImages.length, hasVideo])

  // GSAP Parallax & Fade Out saat scroll keluar
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReducedMotion) {
      return
    }

    const ctx = gsap.context(() => {
      // Parallax background (bergerak ~15% lebih lambat dari scroll)
      if (bgContainerRef.current) {
        gsap.to(bgContainerRef.current, {
          yPercent: 15,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        })
      }

      // Teks fade out dan naik sedikit saat hero keluar
      if (contentRef.current) {
        gsap.to(contentRef.current, {
          y: -40,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        })
      }
    }, heroRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={heroRef}
      className="relative w-full h-[100svh] min-h-[100svh] flex items-end justify-center pb-20 sm:pb-24 overflow-hidden bg-[#142b4a]"
    >
      {/* Background Container dengan Parallax */}
      <div
        ref={bgContainerRef}
        className="absolute inset-0 w-full h-[115%] -top-[7.5%] will-change-transform pointer-events-none"
      >
        {hasVideo ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          >
            <source src="/media/hero.mp4" type="video/mp4" />
          </video>
        ) : (
          heroImages.map((imgSrc, idx) => (
            <div
              key={idx}
              className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
                idx === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
              }`}
            >
              {imgSrc ? (
                <Image
                  src={imgSrc}
                  alt={`FY Rent Car Hero ${idx + 1}`}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className="object-cover object-[center_55%]"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-b from-[#142b4a] via-[#0e213b] to-[#091527] relative">
                  <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:24px_24px]" />
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Overlay Gradien Tipis agar Objek Alam Tetap Jelas & Teks Kontras */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#142b4a]/30 via-[#142b4a]/10 to-[#142b4a]/75 z-20 pointer-events-none" />

      {/* Hero Content */}
      <div
        ref={contentRef}
        className="relative z-30 container mx-auto px-6 max-w-4xl text-center text-white flex flex-col items-center drop-shadow-[0_2px_14px_rgba(10,25,47,0.65)]"
      >
        <span className="inline-block text-[11px] sm:text-xs font-semibold tracking-[0.3em] uppercase text-sky-200/90 mb-5">
          FY RENT CAR · PADANG, SUMATERA BARAT
        </span>

        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-white leading-[1.08] mb-6">
          Perjalanan Anda, <br />
          <span className="italic font-light">Dimulai dari Sini</span>
        </h1>

        <p className="text-sm sm:text-base md:text-lg text-white/85 max-w-2xl font-light leading-relaxed mb-10">
          Standar kenyamanan eksekutif, armada prima terawat, dan kepastian layanan sewa mobil lepas kunci untuk segala agenda Anda.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <Link
            href="#armada"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full border border-white/40 text-xs font-semibold uppercase tracking-widest text-white hover:bg-white hover:text-[#142b4a] transition-all duration-300"
          >
            Lihat Armada
          </Link>
          <Link
            href="/catalog"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#2563eb] text-white hover:bg-blue-600 text-xs font-semibold uppercase tracking-widest transition-all duration-300 shadow-lg shadow-blue-900/40"
          >
            Pesan Sekarang
          </Link>
        </div>

        {/* Slide Indicators (jika tidak video) */}
        {!hasVideo && heroImages.length > 1 && (
          <div className="flex items-center gap-2 mt-12">
            {heroImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Lihat slide ${idx + 1}`}
                className={`h-1 transition-all duration-500 rounded-full ${
                  idx === currentSlide ? "w-8 bg-white" : "w-2 bg-white/40"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 pointer-events-none opacity-70">
        <span className="text-[9px] tracking-[0.25em] uppercase text-white/70">
          GULIR KE BAWAH
        </span>
        <div className="w-[1px] h-6 bg-gradient-to-b from-white to-transparent animate-pulse" />
      </div>
    </section>
  )
}
