import { reportService } from "@/services/report.service"
import { AdminReportsContent } from "@/components/admin/AdminReportsContent"

export const dynamic = "force-dynamic"

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ start?: string; end?: string }>
}) {
  const { start, end } = await searchParams

  const now = new Date()
  const startD = start
    ? new Date(start)
    : new Date(now.getFullYear(), now.getMonth(), 1)
  const endD = end
    ? new Date(end)
    : new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)

  const initialStart = startD.toISOString().slice(0, 10)
  const initialEnd = endD.toISOString().slice(0, 10)

  const reportData = await reportService.getReport(startD, endD)

  return (
    <AdminReportsContent
      initialData={reportData as any}
      initialStart={initialStart}
      initialEnd={initialEnd}
    />
  )
}
