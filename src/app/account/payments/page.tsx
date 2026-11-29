import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardTop } from "@/components/account/DashboardTop"
import { Status } from "@/components/ui/Status"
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
    <>
      <DashboardTop
        title="Pembayaran"
        subtitle="Riwayat pembayaran dan verifikasi bukti transfer."
      />

      <section className="table-card">
        <div className="table-head">
          <div>
            <h3>Informasi pembayaran</h3>
            <p>Daftar transaksi pembayaran untuk pemesanan terkonfirmasi.</p>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Referensi</th>
                <th>Booking</th>
                <th>Metode</th>
                <th>Jumlah</th>
                <th>Tanggal</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>
                    <b>{p.kodeReferensi}</b>
                  </td>
                  <td>{p.pemesanan.kodeReferensi}</td>
                  <td>{p.metode}</td>
                  <td>{rupiah(p.jumlah)}</td>
                  <td>{formatDate(p.tanggalBayar)}</td>
                  <td>
                    <Status>{p.status}</Status>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!payments.length && (
            <EmptyState
              title="Belum ada pembayaran"
              text="Ajukan pembayaran dari detail booking yang telah dikonfirmasi admin."
            />
          )}
        </div>
      </section>
    </>
  )
}

