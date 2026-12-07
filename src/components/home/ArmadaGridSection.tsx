"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

export interface CategoryItem {
  id: string
  name: string
  slug: string
  count: number
  models: string[]
  description: string
  image: string | null
}

interface ArmadaGridSectionProps {
  categories: CategoryItem[]
}

export function ArmadaGridSection({ categories }: ArmadaGridSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReducedMotion) return

    const isMobile = window.innerWidth < 768
    const ctx = gsap.context(() => {
      const cells = gsap.utils.toArray<HTMLElement>(".armada-cell")

      cells.forEach((cell) => {
        const imgWrap = cell.querySelector<HTMLElement>(".armada-img-wrap")
        const img = cell.querySelector<HTMLElement>(".armada-img")
        const textWrap = cell.querySelector<HTMLElement>(".armada-text")

        // Parallax vertikal kecil (yPercent -8 sampai 8, mobile: separuhnya)
        if (imgWrap) {
          gsap.fromTo(
            imgWrap,
            { yPercent: isMobile ? -4 : -8 },
            {
              yPercent: isMobile ? 4 : 8,
              ease: "none",
              scrollTrigger: {
                trigger: cell,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          )
        }

        // Scale 1.08 menjadi 1 saat masuk viewport
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.08 },
            {
              scale: 1,
              duration: 1.2,
              ease: "power2.out",
              scrollTrigger: {
                trigger: cell,
                start: "top 85%",
                toggleActions: "play none none none",
              },
            }
          )
        }

        // Teks naik 24px dan fade in sekali saat masuk
        if (textWrap) {
          gsap.fromTo(
            textWrap,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: cell,
                start: "top 80%",
                toggleActions: "play none none none",
              },
            }
          )
        }
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section id="armada" ref={sectionRef} className="w-full bg-[#142b4a] overflow-hidden">
      {/* Section Header Bar */}
      <div className="w-full border-t border-b border-white/10 px-6 py-6 md:px-12 flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="flex items-center gap-4">
          <span className="w-2 h-2 rounded-full bg-[#2563eb]" />
          <h2 className="text-xs uppercase tracking-[0.25em] text-white/90 font-medium">
            Armada Pilihan · Kategori Utama
          </h2>
        </div>
        <p className="text-xs text-white/60 tracking-wider">
          Pilih kategori yang sesuai dengan gaya dan kebutuhan perjalanan Anda
        </p>
      </div>

      {/* Grid 6 Sel Edge-to-Edge: 3 kolom di desktop, 2 kolom di tablet, 1 kolom di mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 w-full">
        {categories.map((cat, idx) => (
          <Link
            key={cat.id}
            href={`/mobil?kategori=${encodeURIComponent(cat.slug)}`}
            className="armada-cell group relative block w-full min-h-[45vh] md:h-[45vh] lg:h-[48vh] overflow-hidden rounded-none border-b border-white/10 md:border-r border-white/10"
          >
            {/* Image Wrap dengan Parallax */}
            <div className="armada-img-wrap absolute inset-0 w-full h-[116%] -top-[8%] will-change-transform">
              {cat.image ? (
                <div className="armada-img relative w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="armada-img w-full h-full bg-gradient-to-br from-[#163052] via-[#10233b] to-[#0c192b] relative transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                  <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:20px_20px]" />
                  <div className="absolute top-8 right-8 text-white/5 font-serif text-8xl font-bold select-none pointer-events-none">
                    0{idx + 1}
                  </div>
                </div>
              )}
            </div>

            {/* Dark Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#142b4a]/95 via-[#142b4a]/45 to-transparent z-10 transition-opacity duration-300 group-hover:opacity-90 pointer-events-none" />

            {/* Content Text */}
            <div className="armada-text absolute inset-0 p-8 md:p-12 z-20 flex flex-col justify-end text-white">
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="text-[11px] uppercase tracking-[0.25em] text-blue-200/90 font-medium">
                  {cat.count > 0 ? `${cat.count} Unit Tersedia` : "Armada Siap Dipesan"}
                </span>
                <span className="text-white/70 group-hover:text-white group-hover:translate-x-1.5 transition-all duration-300">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>
              </div>

              <h3 className="font-serif text-3xl md:text-4xl text-white font-normal tracking-wide mb-2 group-hover:text-blue-100 transition-colors">
                {cat.name}
              </h3>

              <p className="text-xs text-white/70 max-w-sm font-light leading-relaxed">
                {cat.description}
              </p>

              {cat.models.length > 0 && (
                <p className="mt-3 text-[11px] text-sky-200/90 font-medium tracking-wide truncate">
                  {cat.models.join(" · ")}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
