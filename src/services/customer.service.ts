import { customerRepository } from "@/repositories/customer.repository"

export const customerService = {
  async getAllAdmin() {
    const customers = await customerRepository.findAllAdmin()
    return customers.map((c) => {
      const completedBookings = c.pemesanan.filter((p) => p.status === "SELESAI")
      const totalSpent = completedBookings.reduce((sum, p) => sum + p.totalBiaya, 0)
      return {
        id: c.id,
        nama: c.nama,
        email: c.email,
        nomorTelepon: c.nomorTelepon || "-",
        alamat: c.alamat || "-",
        dibuatPada: c.dibuatPada,
        totalBookings: c.pemesanan.length,
        completedBookings: completedBookings.length,
        totalSpent,
      }
    })
  },
}
