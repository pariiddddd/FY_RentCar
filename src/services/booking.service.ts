import { prisma } from "@/lib/prisma"
import { bookingRepository } from "@/repositories/booking.repository"
import { StatusPemesanan, StatusPembayaran, Peran } from "@prisma/client"
import { calculateDays, rupiah } from "@/lib/utils"
import { sendEmail } from "@/lib/email"

export { calculateDays, rupiah }

export const allowedBookingTransitions: Record<StatusPemesanan, StatusPemesanan[]> = {
  [StatusPemesanan.MENUNGGU_KONFIRMASI]: [
    StatusPemesanan.DIKONFIRMASI,
    StatusPemesanan.DITOLAK,
    StatusPemesanan.DIBATALKAN,
  ],
  [StatusPemesanan.DIKONFIRMASI]: [
    StatusPemesanan.DIBATALKAN,
    StatusPemesanan.SEDANG_DISEWA,
  ],
  [StatusPemesanan.DITOLAK]: [],
  [StatusPemesanan.DIBATALKAN]: [],
  [StatusPemesanan.SEDANG_DISEWA]: [StatusPemesanan.SELESAI],
  [StatusPemesanan.SELESAI]: [],
}

export const bookingService = {
  calculateCost(dailyPrice: number, pickupDate: Date, returnDate: Date, serviceFee = 0) {
    const days = calculateDays(pickupDate, returnDate)
    const subtotal = days * dailyPrice
    const total = subtotal + serviceFee
    return { days, dailyPrice, serviceFee, subtotal, total }
  },

  async createBooking(data: {
    userId: string
    vehicleId: string
    pickupAt: Date
    returnAt: Date
    location: string
    note?: string
    customerName: string
    customerEmail: string
    customerPhone: string
    address: string
  }) {
    const vehicle = await prisma.mobil.findUnique({
      where: { id: data.vehicleId },
    })

    if (!vehicle || !vehicle.aktif) {
      throw new Error("Kendaraan tidak ditemukan atau tidak aktif.")
    }

    if (data.pickupAt >= data.returnAt) {
      throw new Error("Jadwal pengembalian harus setelah waktu pengambilan.")
    }

    // Check service fee from settings
    const feeSetting = await prisma.pengaturan.findUnique({
      where: { kunci: "biaya_layanan" },
    })
    const serviceFee = feeSetting ? parseInt(feeSetting.nilai, 10) || 0 : 0

    const { days, total } = this.calculateCost(
      vehicle.tarifHarian,
      data.pickupAt,
      data.returnAt,
      serviceFee,
    )

    const randomSuffix = Math.random().toString().slice(2, 8)
    const reference = `FYR-${new Date().getFullYear()}-${randomSuffix}`

    // Verify user exists to prevent foreign key errors on stale sessions
    const user = await prisma.pengguna.findUnique({
      where: { id: data.userId },
      include: { pelanggan: true },
    })

    if (!user) {
      throw new Error("Sesi akun Anda tidak valid atau kedaluwarsa. Silakan keluar dan masuk kembali.")
    }

    const customer = user.pelanggan

    return bookingRepository.create({
      kodeReferensi: reference,
      penggunaId: data.userId,
      pelangganId: customer?.id,
      mobilId: data.vehicleId,
      tanggalMulai: data.pickupAt,
      tanggalSelesai: data.returnAt,
      lokasi: data.location,
      jumlahHari: days,
      tarifHarian: vehicle.tarifHarian,
      biayaLayanan: serviceFee,
      totalBiaya: total,
      catatan: data.note,
      namaPenyewa: data.customerName,
      emailPenyewa: data.customerEmail,
      teleponPenyewa: data.customerPhone,
      alamatPenyewa: data.address,
    })
  },

  async updateBookingStatus(
    bookingId: string,
    newStatus: StatusPemesanan,
    actorRole: Peran,
    actorUserId: string,
    note?: string,
  ) {
    const booking = await prisma.pemesanan.findUnique({
      where: { id: bookingId },
    })

    if (!booking) {
      throw new Error("Pemesanan tidak ditemukan.")
    }

    // Role check: customer can only cancel their own pending/confirmed booking
    if (actorRole === Peran.PELANGGAN) {
      if (booking.penggunaId !== actorUserId) {
        throw new Error("Akses tidak diizinkan.")
      }
      if (newStatus !== StatusPemesanan.DIBATALKAN) {
        throw new Error("Pelanggan hanya dapat membatalkan pemesanan.")
      }
    }

    // Validate transition
    const validTransitions = allowedBookingTransitions[booking.status]
    if (!validTransitions.includes(newStatus)) {
      throw new Error(`Status ${booking.status} tidak dapat diubah menjadi ${newStatus}.`)
    }

    // When confirming, check double-booking inside transaction
    return prisma.$transaction(async (tx) => {
      if (newStatus === StatusPemesanan.DIKONFIRMASI) {
        const overlap = await tx.pemesanan.findFirst({
          where: {
            mobilId: booking.mobilId,
            id: { not: booking.id },
            status: { in: [StatusPemesanan.DIKONFIRMASI, StatusPemesanan.SEDANG_DISEWA] },
            tanggalMulai: { lt: booking.tanggalSelesai },
            tanggalSelesai: { gt: booking.tanggalMulai },
          },
        })
        if (overlap) {
          throw new Error("Jadwal kendaraan bertabrakan dengan booking lain.")
        }
      }

      const updated = await tx.pemesanan.update({
        where: { id: bookingId },
        data: {
          status: newStatus,
          catatan: note || booking.catatan,
        },
      })

      // Notify customer
      await tx.notifikasi.create({
        data: {
          penggunaId: booking.penggunaId,
          judul: `Status ${booking.kodeReferensi} diperbarui`,
          pesan: `Status pemesanan kini: ${newStatus}.`,
        },
      })

      return updated
    })
  },

  async getBookingsByUser(userId: string) {
    return bookingRepository.findByUserId(userId)
  },

  async getBookingById(id: string) {
    return bookingRepository.findById(id)
  },

  async getAllAdmin(filter?: { status?: StatusPemesanan; search?: string }) {
    return bookingRepository.findAllAdmin(filter)
  },

  async confirmBookingByAdmin(id: string) {
    const updated = await bookingRepository.confirmBooking(id)

    // Kirim email notifikasi
    const recipient = updated.emailPenyewa || updated.pengguna?.email
    if (recipient) {
      await sendEmail({
        to: recipient,
        subject: `Pesanan Dikonfirmasi - ${updated.kodeReferensi} | FY Rent Car`,
        text: `Halo ${updated.namaPenyewa},\n\nPesanan sewa mobil Anda dengan kode ${updated.kodeReferensi} untuk kendaraan ${updated.mobil.merk} ${updated.mobil.model} telah DIKONFIRMASI oleh admin.\nSilakan lakukan pembayaran sesuai petunjuk pada akun Anda.\n\nTerima kasih,\nTim FY Rent Car Padang`,
      })
    }

    return updated
  },

  async rejectBookingByAdmin(id: string, reason: string) {
    const updated = await bookingRepository.rejectBooking(id, reason)

    // Kirim email notifikasi penolakan
    const recipient = updated.emailPenyewa || updated.pengguna?.email
    if (recipient) {
      await sendEmail({
        to: recipient,
        subject: `Pemberitahuan Pesanan Ditolak - ${updated.kodeReferensi} | FY Rent Car`,
        text: `Halo ${updated.namaPenyewa},\n\nMohon maaf, pesanan sewa mobil Anda dengan kode ${updated.kodeReferensi} untuk kendaraan ${updated.mobil.merk} ${updated.mobil.model} DITOLAK oleh admin.\n\nAlasan Penolakan: ${reason}\n\nAnda dapat memilih armada atau jadwal lain melalui katalog kami.\n\nSalam,\nTim FY Rent Car Padang`,
      })
    }

    return updated
  },
}

