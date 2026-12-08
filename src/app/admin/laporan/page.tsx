import { reportService } from "@/services/report.service"
import { AdminReportsContent } from "@/components/admin/AdminReportsContent"

export const dynamic = "force-dynamic"

function toLocalDateInput(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ start?: string; end?: string }>
}) {
  const { start, end } = await searchParams

  const now = new Date()
  const startD = start
    ? new Date(`${start}T00:00:00`)
    : new Date(now.getFullYear(), now.getMonth(), 1)
  const endD = end
    ? new Date(`${end}T23:59:59`)
    : new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)

  const initialStart = toLocalDateInput(startD)
  const initialEnd = toLocalDateInput(endD)

  const reportData = await reportService.getReport(startD, endD)

  return (
    <AdminReportsContent
      initialData={reportData as any}
      initialStart={initialStart}
      initialEnd={initialEnd}
    />
  )
}
