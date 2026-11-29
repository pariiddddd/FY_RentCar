import { prisma } from "@/lib/prisma"
import { Peran } from "@prisma/client"

export const customerRepository = {
  async findAllAdmin() {
    return prisma.pengguna.findMany({
      where: { peran: Peran.PELANGGAN },
      select: {
        id: true,
        nama: true,
        email: true,
        nomorTelepon: true,
        alamat: true,
        dibuatPada: true,
        pemesanan: {
          select: {
            id: true,
            totalBiaya: true,
            status: true,
          },
        },
      },
      orderBy: { dibuatPada: "desc" },
    })
  },
}
