"use client"

import { useState } from "react"
import { DashboardTop } from "@/components/account/DashboardTop"
import { Icon } from "@/components/ui/Icon"
import { EmptyState } from "@/components/account/EmptyState"
import { Toast } from "@/components/ui/Toast"

export type NotificationItem = {
  id: string
  judul: string
  pesan: string
  sudahDibaca: boolean
  dibuatPada: string | Date
}

export function CustomerNotificationsContent({
  initialNotifications,
}: {
  initialNotifications: NotificationItem[]
}) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications)
  const [toast, setToast] = useState("")

  const markAllRead = async () => {
    try {
      const res = await fetch("/api/notifications", { method: "PATCH" })
      const json = await res.json()
      if (json.ok) {
        setNotifications((prev) =>
          prev.map((item) => ({ ...item, sudahDibaca: true })),
        )
        setToast("Semua notifikasi ditandai telah dibaca.")
      }
    } catch {
      setToast("Gagal memperbarui status notifikasi.")
    }
  }

  const formatDate = (val: string | Date) => {
    const d = new Date(val)
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="space-y-6">
      <DashboardTop
        title="Notifikasi"
        subtitle="Pembaruan status booking dan pembayaran Anda."
      />

      <section className="bg-white rounded-md border border-slate-200/80 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
              Pusat Pemberitahuan
            </h2>
            <p className="text-xs text-slate-500">
              Pemberitahuan terkini mengenai aktivitas sewa kendaraan Anda.
            </p>
          </div>
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="px-3.5 py-2 rounded-md border border-slate-200 text-xs font-medium text-[#142b4a] hover:bg-slate-50 transition-colors self-start sm:self-auto"
            >
              Tandai sudah dibaca
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-100">
          {notifications.map((item) => (
            <article
              key={item.id}
              className={`p-4 sm:p-5 flex items-start gap-3.5 transition-colors ${
                item.sudahDibaca ? "bg-white" : "bg-blue-50/40"
              }`}
            >
              <span
                className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 border ${
                  item.sudahDibaca
                    ? "bg-[#f5f7fa] border-slate-200/80 text-slate-500"
                    : "bg-[#142b4a] border-[#142b4a] text-white"
                }`}
              >
                <Icon name="shield" size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <b className="text-xs font-semibold text-[#142b4a]">{item.judul}</b>
                  <small className="text-[10px] text-slate-400 shrink-0">
                    {formatDate(item.dibuatPada)}
                  </small>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {item.pesan}
                </p>
              </div>
            </article>
          ))}
        </div>

        {!notifications.length && (
          <EmptyState
            title="Belum ada notifikasi"
            text="Pemberitahuan status perjalanan Anda akan muncul di sini."
          />
        )}
      </section>

      <Toast text={toast} onClose={() => setToast("")} />
    </div>
  )
}
