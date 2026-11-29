import { paymentService } from "@/services/payment.service"
import { AdminPaymentsContent } from "@/components/admin/AdminPaymentsContent"

export const dynamic = "force-dynamic"

export default async function AdminPaymentsPage() {
  const payments = await paymentService.getAllAdmin()

  return <AdminPaymentsContent initialPayments={payments as any} />
}
