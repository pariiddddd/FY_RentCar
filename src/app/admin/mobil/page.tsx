import { vehicleService } from "@/services/vehicle.service"
import { AdminVehiclesContent } from "@/components/admin/AdminVehiclesContent"

export const dynamic = "force-dynamic"

export default async function AdminVehiclesPage() {
  const vehicles = await vehicleService.getAllAdmin()

  return <AdminVehiclesContent initialVehicles={vehicles} />
}
