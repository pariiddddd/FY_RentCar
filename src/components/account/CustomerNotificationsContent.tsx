"use client"

import { useState } from "react"
import { DashboardTop } from "@/components/account/DashboardTop"
import { Button } from "@/components/ui/Button"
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
    <>
      <DashboardTop
        title="Notifikasi"
        subtitle="Pembaruan status booking dan pembayaran Anda."
      />

      <section className="table-card notification-list">
        <div className="table-head">
          <div>
            <h3>Notifikasi</h3>
            <p>Pemberitahuan terkini mengenai aktivitas sewa kendaraan Anda.</p>
          </div>
          <Button variant="ghost" onClick={markAllRead}>
            Tandai sudah dibaca
          </Button>
        </div>

        {notifications.map((item) => (
          <article className={item.sudahDibaca ? "" : "unread"} key={item.id}>
            <span>
              <Icon name="shield" />
            </span>
            <div>
              <b>{item.judul}</b>
              <p>{item.pesan}</p>
              <small>{formatDate(item.dibuatPada)}</small>
            </div>
          </article>
        ))}

        {!notifications.length && (
          <EmptyState
            title="Belum ada notifikasi"
            text="Pemberitahuan status perjalanan Anda akan muncul di sini."
          />
        )}
      </section>

      <Toast text={toast} onClose={() => setToast("")} />
    </>
  )
}

