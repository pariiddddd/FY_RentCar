import { notificationRepository } from "@/repositories/notification.repository"

export const notificationService = {
  async getNotifications(userId: string) {
    return notificationRepository.findByUserId(userId)
  },

  async markAllAsRead(userId: string) {
    return notificationRepository.markAllAsRead(userId)
  },

  async getUnreadCount(userId: string) {
    return notificationRepository.countUnread(userId)
  },
}

