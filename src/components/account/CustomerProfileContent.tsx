"use client"

import { useState } from "react"
import { DashboardTop } from "@/components/account/DashboardTop"
import { Button } from "@/components/ui/Button"
import { Toast } from "@/components/ui/Toast"

export function CustomerProfileContent({
  user,
}: {
  user: {
    id: string
    nama: string
    email: string
    nomorTelepon: string | null
    alamat: string | null
  }
}) {
  const [name, setName] = useState(user.nama)
  const [phone, setPhone] = useState(user.nomorTelepon || "")
  const [address, setAddress] = useState(user.alamat || "")
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, address }),
      })

      const json = await res.json()
      if (!res.ok || !json.ok) {
        setError(json.message || "Gagal memperbarui profil.")
      } else {
        setToast("Profil berhasil diperbarui.")
      }
    } catch {
      setError("Terjadi kesalahan koneksi.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <DashboardTop
        title="Profil Saya"
        subtitle="Kelola informasi data diri dan kontak Anda."
      />

      <section className="form-card profile-card" style={{ maxWidth: "680px" }}>
        <h2>Profil Saya</h2>
        <p>Perbarui informasi identitas untuk kemudahan penyewaan mobil.</p>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>Nama lengkap</span>
            <input
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label>
            <span>Nomor telepon</span>
            <input
              name="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </label>
          <label className="wide">
            <span>Email</span>
            <input value={user.email} disabled />
          </label>
          <label className="wide">
            <span>Alamat lengkap</span>
            <textarea
              name="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={3}
              required
            />
          </label>

          {error && <div className="form-error wide">{error}</div>}

          <div className="wide" style={{ marginTop: "12px" }}>
            <Button type="submit" disabled={loading}>
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </section>

      <Toast text={toast} onClose={() => setToast("")} />
    </>
  )
}

