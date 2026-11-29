import { bookingService } from "@/services/booking.service"
import { AdminBookingsContent } from "@/components/admin/AdminBookingsContent"

export const dynamic = "force-dynamic"

export default async function AdminBookingsPage() {
  const bookings = await bookingService.getAllAdmin()

  return <AdminBookingsContent initialBookings={bookings as any} />
}
