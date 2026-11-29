import { redirect } from "next/navigation"
import { Cormorant_Garamond } from "next/font/google"
import { auth } from "@/lib/auth"
import { AdminSidebar } from "@/components/admin/AdminSidebar"

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
})

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login?callbackUrl=/admin")
  }

  const role = session.user.role as string
  if (role !== "ADMIN" && role !== "PEMILIK") {
    redirect("/unauthorized")
  }

  return (
    <div className={`${cormorant.variable} min-h-screen bg-[#f5f7fa] font-sans text-slate-800 flex flex-col md:flex-row antialiased`}>
      <AdminSidebar role={role} userName={session.user.name || "Staf"} />
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  )
}
