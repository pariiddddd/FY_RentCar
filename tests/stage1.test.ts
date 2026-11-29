import { describe, it, expect } from "vitest"
import { calculateDays, rupiah } from "../src/lib/utils"
import { bookingService, allowedBookingTransitions } from "../src/services/booking.service"
import { prisma } from "../src/lib/prisma"
import { StatusPemesanan } from "@prisma/client"

describe("Tahap 1 Unit & Integration Tests", () => {
  it("menghitung jumlah hari dan format rupiah dengan benar", () => {
    const start = new Date("2026-11-01T10:00:00Z")
    const end = new Date("2026-11-04T10:00:00Z")
    expect(calculateDays(start, end)).toBe(3)
    expect(rupiah(350000)).toBe("Rp350.000")
  })

  it("menghitung rincian biaya sewa dengan benar", () => {
    const start = new Date("2026-11-01T10:00:00Z")
    const end = new Date("2026-11-03T10:00:00Z")
    const cost = bookingService.calculateCost(400000, start, end, 25000)
    expect(cost.days).toBe(2)
    expect(cost.subtotal).toBe(800000)
    expect(cost.total).toBe(825000)
  })

  it("memiliki transisi status pemesanan yang valid", () => {
    expect(allowedBookingTransitions[StatusPemesanan.MENUNGGU_KONFIRMASI]).toContain(
      StatusPemesanan.DIKONFIRMASI
    )
    expect(allowedBookingTransitions[StatusPemesanan.DIKONFIRMASI]).toContain(
      StatusPemesanan.SEDANG_DISEWA
    )
    expect(allowedBookingTransitions[StatusPemesanan.SEDANG_DISEWA]).toContain(
      StatusPemesanan.SELESAI
    )
    expect(allowedBookingTransitions[StatusPemesanan.SELESAI]).toHaveLength(0)
  })

  it("dapat membaca data seed mobil dan pengguna dari database", async () => {
    const vehicles = await prisma.mobil.findMany({ where: { aktif: true } })
    expect(vehicles.length).toBeGreaterThanOrEqual(6)

    const admin = await prisma.pengguna.findUnique({
      where: { email: "admin@fyrentcar.id" },
    })
    expect(admin).not.toBeNull()
    expect(admin?.peran).toBe("ADMIN")

    const pelanggan = await prisma.pengguna.findUnique({
      where: { email: "pelanggan@fyrentcar.id" },
    })
    expect(pelanggan).not.toBeNull()
    expect(pelanggan?.peran).toBe("PELANGGAN")
  })
})

