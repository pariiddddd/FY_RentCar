import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { CustomerNotificationsContent } from "@/components/account/CustomerNotificationsContent"

export const dynamic = "force-dynamic"

export default async function AccountNotificationsPage() {
  const session = await auth()
  const userId = session?.user?.id!

  const notifications = await prisma.notifikasi.findMany({
    where: { penggunaId: userId },
    orderBy: { dibuatPada: "desc" },
  })

  return (
    <CustomerNotificationsContent
      initialNotifications={notifications.map((n) => ({
        id: n.id,
        judul: n.judul,
        pesan: n.pesan,
        sudahDibaca: n.sudahDibaca,
        dibuatPada: n.dibuatPada.toISOString(),
      }))}
    />
  )
}

