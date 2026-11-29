import { adminRepository } from "@/repositories/admin.repository"

export const adminService = {
  async getDashboardSummary() {
    return await adminRepository.getDashboardSummary()
  },
}
