import { vehicleRepository, VehicleFilter } from "@/repositories/vehicle.repository"
import { bookingRepository } from "@/repositories/booking.repository"

export const vehicleService = {
  async getVehicles(filter: VehicleFilter) {
    return vehicleRepository.findAll(filter)
  },

  async getFeaturedVehicles() {
    return vehicleRepository.findFeatured(6)
  },

  async getVehicleById(id: string) {
    return vehicleRepository.findById(id)
  },

  async getCategories() {
    return vehicleRepository.getCategories()
  },

  async checkAvailability(vehicleId: string, pickupAt: Date, returnAt: Date, excludeBookingId?: string) {
    if (pickupAt >= returnAt) {
      return { available: false, message: "Tanggal selesai harus lebih besar dari tanggal mulai." }
    }
    const overlap = await bookingRepository.findOverlapping(vehicleId, pickupAt, returnAt, excludeBookingId)
    if (overlap.hasOverlap) {
      if (overlap.reason === "maintenance") {
        return { available: false, message: "Kendaraan sedang dalam jadwal perawatan pada tanggal tersebut." }
      }
      return { available: false, message: "Kendaraan tidak tersedia pada rentang tanggal tersebut." }
    }
    return { available: true, message: "Kendaraan tersedia." }
  },

  async getAllAdmin() {
    return vehicleRepository.findAllAdmin()
  },

  async createVehicle(data: any) {
    return vehicleRepository.create(data)
  },

  async updateVehicle(id: string, data: any) {
    return vehicleRepository.update(id, data)
  },

  async toggleActive(id: string) {
    return vehicleRepository.toggleActive(id)
  },
}

