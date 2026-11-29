import { rentalService } from "@/services/rental.service"
import { AdminRentalsContent } from "@/components/admin/AdminRentalsContent"

export const dynamic = "force-dynamic"

export default async function AdminRentalsPage() {
  const bookings = await rentalService.getActiveRentals()

  return <AdminRentalsContent initialBookings={bookings as any} />
}
