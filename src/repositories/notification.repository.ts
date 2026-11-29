import { prisma } from "@/lib/prisma"

export const notificationRepository = {
  async findByUserId(userId: string) {
    return prisma.notifikasi.findMany({
      where: { penggunaId: userId },
      orderBy: { dibuatPada: "desc" },
    })
  },

  async markAllAsRead(userId: string) {
    return prisma.notifikasi.updateMany({
      where: {
        penggunaId: userId,
        sudahDibaca: false,
      },
      data: {
        sudahDibaca: true,
      },
    })
  },

  async countUnread(userId: string) {
    return prisma.notifikasi.count({
      where: {
        penggunaId: userId,
        sudahDibaca: false,
      },
    })
  },
}

