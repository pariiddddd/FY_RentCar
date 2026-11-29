import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { CustomerProfileContent } from "@/components/account/CustomerProfileContent"

export const dynamic = "force-dynamic"

export default async function AccountProfilePage() {
  const session = await auth()
  const userId = session?.user?.id!

  const user = await prisma.pengguna.findUnique({
    where: { id: userId },
    select: {
      id: true,
      nama: true,
      email: true,
      nomorTelepon: true,
      alamat: true,
    },
  })

  if (!user) {
    return null
  }

  return <CustomerProfileContent user={user} />
}

