import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardTop } from "@/components/account/DashboardTop"
import { AdminBadge } from "@/components/admin/AdminBadge"
import { EmptyState } from "@/components/account/EmptyState"
import { rupiah } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function AccountPaymentsPage() {
  const session = await auth()
  const userId = session?.user?.id!

  const payments = await prisma.pembayaran.findMany({
    where: {
      pemesanan: {
        penggunaId: userId,
      },
    },
    include: {
      pemesanan: {
        select: {
          id: true,
          kodeReferensi: true,
        },
      },
    },
    orderBy: { dibuatPada: "desc" },
  })

  const formatDate = (val: Date) => {
    return val.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  return (
    <div className="space-y-6">
      <DashboardTop
        title="Pembayaran"
        subtitle="Riwayat pembayaran dan verifikasi bukti transfer."
      />

      <section className="bg-white rounded-md border border-slate-200/80 overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
            Informasi Pembayaran
          </h2>
          <p className="text-xs text-slate-500">
            Daftar transaksi pembayaran untuk pemesanan terkonfirmasi.
          </p>
        </div>

        {payments.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-[#f8fafc] text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Referensi</th>
                  <th className="py-3 px-4">Booking</th>
                  <th className="py-3 px-4">Metode</th>
                  <th className="py-3 px-4">Jumlah</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {p.kodeReferensi}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {p.pemesanan.kodeReferensi}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{p.metode}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {rupiah(p.jumlah)}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {formatDate(p.tanggalBayar)}
                    </td>
                    <td className="py-3 px-4">
                      <AdminBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="Belum ada pembayaran"
            text="Ajukan pembayaran dari detail booking yang telah dikonfirmasi admin."
          />
        )}
      </section>
    </div>
  )
}
