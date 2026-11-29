import { rentalRepository } from "@/repositories/rental.repository"

export const rentalService = {
  async getActiveRentals() {
    return rentalRepository.getActiveRentalBookings()
  },

  async recordPickup(data: {
    bookingId: string
    waktuAmbil?: Date
    kondisiAmbil: string
  }) {
    if (!data.kondisiAmbil || data.kondisiAmbil.trim().length === 0) {
      throw new Error("Catatan kondisi fisik kendaraan saat pengambilan wajib diisi.")
    }
    return rentalRepository.recordPickup(data)
  },

  async recordReturn(data: {
    bookingId: string
    waktuKembali?: Date
    kondisiKembali: string
    dendaKeterlambatan?: number
  }) {
    if (!data.kondisiKembali || data.kondisiKembali.trim().length === 0) {
      throw new Error("Catatan kondisi fisik kendaraan saat pengembalian wajib diisi.")
    }
    return rentalRepository.recordReturn(data)
  },
}
