import { adminService } from "@/services/admin.service"
import { AdminDashboard } from "@/components/admin/AdminDashboard"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const data = await adminService.getDashboardSummary()

  return <AdminDashboard data={data} />
}
