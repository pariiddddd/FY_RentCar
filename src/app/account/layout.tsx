import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { CustomerSidebar } from "@/components/account/CustomerSidebar"

export const dynamic = "force-dynamic"

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login?callbackUrl=/account/overview")
  }

  return (
    <div className="dashboard-shell customer-shell">
      <CustomerSidebar />
      <main className="dash-main">
        {children}
      </main>
    </div>
  )
}

