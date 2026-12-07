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
    <div className="min-h-screen bg-[#f5f7fa] font-sans text-slate-800 flex flex-col md:flex-row antialiased">
      <CustomerSidebar userName={session.user.name || "Pelanggan"} />
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-6xl mx-auto w-full">
        {children}
      </main>
    </div>
  )
}
