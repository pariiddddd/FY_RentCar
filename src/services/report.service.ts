import { reportRepository } from "@/repositories/report.repository"

export const reportService = {
  async getReport(startDate: Date, endDate: Date) {
    return reportRepository.getReportData(startDate, endDate)
  },
}
