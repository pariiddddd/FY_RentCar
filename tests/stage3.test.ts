import { describe, it, expect, beforeAll, afterAll } from "vitest"
import { bookingService } from "../src/services/booking.service"
import { rentalService } from "../src/services/rental.service"
import { prisma } from "../src/lib/prisma"
import { StatusPemesanan } from "@prisma/client"

describe("Tahap 3 - Aturan Transisi Status Pemesanan & Operasional Admin", () => {
  let customerUser: any
  let testVehicle: any
  let createdBookingIds: string[] = []

  beforeAll(async () => {
    customerUser = await prisma.pengguna.findFirst({
      where: { peran: "PELANGGAN" },
    })

    if (!customerUser) {
      customerUser = await prisma.pengguna.create({
        data: {
          email: "test.customer@fyrentcar.id",
          kataSandi: "hash123",
          nama: "Pelanggan Uji Coba",
          nomorTelepon: "08123456789",
          alamat: "Jl. Khatib Sulaiman, Padang",
          peran: "PELANGGAN",
        },
      })
    }

    testVehicle = await prisma.mobil.findFirst({
      where: { aktif: true },
    })
  })

  afterAll(async () => {
    if (createdBookingIds.length > 0) {
      await prisma.pengembalian.deleteMany({
        where: { pemesananId: { in: createdBookingIds } },
      })
      await prisma.pengambilan.deleteMany({
        where: { pemesananId: { in: createdBookingIds } },
      })
      await prisma.pembayaran.deleteMany({
        where: { pemesananId: { in: createdBookingIds } },
      })
      await prisma.pemesanan.deleteMany({
        where: { id: { in: createdBookingIds } },
      })
    }
  })

  // Helper untuk membuat booking baru berstatus MENUNGGU_KONFIRMASI
  async function createTestBooking(dayOffset: number) {
    const start = new Date(Date.now() + dayOffset * 86400000)
    const end = new Date(Date.now() + (dayOffset + 2) * 86400000)

    const booking = await bookingService.createBooking({
      userId: customerUser.id,
      vehicleId: testVehicle.id,
      pickupAt: start,
      returnAt: end,
      location: "Cabang Kota Padang",
      customerName: customerUser.nama,
      customerEmail: customerUser.email,
      customerPhone: "08123456789",
      address: "Jl. Khatib Sulaiman No. 45, Padang",
    })

    createdBookingIds.push(booking.id)
    return booking
  }

  // 1. MENUNGGU_KONFIRMASI -> DIKONFIRMASI
  it("Aturan 1: Mengizinkan transisi sah MENUNGGU_KONFIRMASI -> DIKONFIRMASI saat admin mengonfirmasi pesanan", async () => {
    const booking = await createTestBooking(100)
    expect(booking.status).toBe(StatusPemesanan.MENUNGGU_KONFIRMASI)

    const confirmed = await bookingService.confirmBookingByAdmin(booking.id)
    expect(confirmed.status).toBe(StatusPemesanan.DIKONFIRMASI)
  })

  // 2. MENUNGGU_KONFIRMASI -> DITOLAK
  it("Aturan 2: Mengizinkan transisi sah MENUNGGU_KONFIRMASI -> DITOLAK dengan mencantumkan alasan penolakan", async () => {
    const booking = await createTestBooking(110)
    expect(booking.status).toBe(StatusPemesanan.MENUNGGU_KONFIRMASI)

    const rejected = await bookingService.rejectBookingByAdmin(booking.id, "Dokumen identitas tidak terbaca.")
    expect(rejected.status).toBe(StatusPemesanan.DITOLAK)
    expect(rejected.catatan).toBe("Dokumen identitas tidak terbaca.")
  })

  // 3. Menolak jika alasan penolakan kosong
  it("Aturan 3: Menolak aksi penolakan pesanan jika alasan kosong", async () => {
    const booking = await createTestBooking(120)

    await expect(bookingService.rejectBookingByAdmin(booking.id, "")).rejects.toThrow(
      "Alasan penolakan wajib diisi."
    )
  })

  // 4. DIKONFIRMASI -> SEDANG_DISEWA (Pencatatan pengambilan)
  it("Aturan 4: Mengizinkan transisi sah DIKONFIRMASI -> SEDANG_DISEWA saat pengambilan kendaraan dicatat", async () => {
    const booking = await createTestBooking(130)
    await bookingService.confirmBookingByAdmin(booking.id)

    const result = await rentalService.recordPickup({
      bookingId: booking.id,
      kondisiAmbil: "Bodi bersih dan bensin penuh.",
    })

    expect(result.booking.status).toBe(StatusPemesanan.SEDANG_DISEWA)
    expect(result.pengambilan.kondisiAmbil).toBe("Bodi bersih dan bensin penuh.")
  })

  // 5. SEDANG_DISEWA -> SELESAI (Pencatatan pengembalian)
  it("Aturan 5: Mengizinkan transisi sah SEDANG_DISEWA -> SELESAI saat pengembalian kendaraan dicatat", async () => {
    const booking = await createTestBooking(140)
    await bookingService.confirmBookingByAdmin(booking.id)
    await rentalService.recordPickup({
      bookingId: booking.id,
      kondisiAmbil: "Kondisi prima.",
    })

    const result = await rentalService.recordReturn({
      bookingId: booking.id,
      kondisiKembali: "Mobil kembali mulus, tanpa kendala.",
      dendaKeterlambatan: 0,
    })

    expect(result.booking.status).toBe(StatusPemesanan.SELESAI)
    expect(result.pengembalian.kondisiKembali).toBe("Mobil kembali mulus, tanpa kendala.")
  })

  // 6. Tolak pengambilan jika status bukan DIKONFIRMASI
  it("Aturan 6: Menolak transisi tidak sah: tidak bisa catat pengambilan jika pesanan belum DIKONFIRMASI", async () => {
    const booking = await createTestBooking(150)
    expect(booking.status).toBe(StatusPemesanan.MENUNGGU_KONFIRMASI)

    await expect(
      rentalService.recordPickup({
        bookingId: booking.id,
        kondisiAmbil: "Mobil siap diambil.",
      })
    ).rejects.toThrow("Transisi tidak sah: Pengambilan hanya dapat dicatat untuk pesanan berstatus Dikonfirmasi")
  })

  // 7. Tolak pengembalian jika status bukan SEDANG_DISEWA
  it("Aturan 7: Menolak transisi tidak sah: tidak bisa catat pengembalian jika pesanan belum SEDANG_DISEWA", async () => {
    const booking = await createTestBooking(160)
    await bookingService.confirmBookingByAdmin(booking.id)

    await expect(
      rentalService.recordReturn({
        bookingId: booking.id,
        kondisiKembali: "Kembali sebelum diambil.",
      })
    ).rejects.toThrow("Transisi tidak sah: Pengembalian hanya dapat dicatat untuk pesanan berstatus Sedang Disewa")
  })

  // 8. Tolak konfirmasi ulang pesanan yang sudah DITOLAK atau SELESAI
  it("Aturan 8: Menolak transisi tidak sah: tidak dapat mengonfirmasi pesanan yang sudah DITOLAK", async () => {
    const booking = await createTestBooking(170)
    await bookingService.rejectBookingByAdmin(booking.id, "Armada sedang perbaikan.")

    await expect(bookingService.confirmBookingByAdmin(booking.id)).rejects.toThrow(
      "Transisi tidak sah: Hanya pesanan berstatus Menunggu Konfirmasi yang dapat dikonfirmasi"
    )
  })

  // 9. Mencegah Double Booking pada konfirmasi admin
  it("Aturan 9: Transaksi konfirmasi menolak double booking jika jadwal bertabrakan dengan pesanan lain yang sudah terkonfirmasi", async () => {
    // 1. Buat booking A dan booking B terlebih dahulu saat keduanya masih MENUNGGU_KONFIRMASI
    const bookingA = await createTestBooking(200)
    const bookingB = await createTestBooking(200) // jadwal sama persis

    // 2. Admin mengonfirmasi booking A lebih dulu
    await bookingService.confirmBookingByAdmin(bookingA.id)

    // 3. Admin mencoba mengonfirmasi booking B untuk mobil yang sama
    await expect(bookingService.confirmBookingByAdmin(bookingB.id)).rejects.toThrow(
      "Mobil ini sudah terkonfirmasi untuk jadwal tumpang-tindih lain (double booking dicegah)."
    )
  })
})
