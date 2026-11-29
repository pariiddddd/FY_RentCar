import { customerService } from "@/services/customer.service"
import { AdminCustomersContent } from "@/components/admin/AdminCustomersContent"

export const dynamic = "force-dynamic"

export default async function AdminCustomersPage() {
  const customers = await customerService.getAllAdmin()

  return <AdminCustomersContent initialCustomers={customers as any} />
}
