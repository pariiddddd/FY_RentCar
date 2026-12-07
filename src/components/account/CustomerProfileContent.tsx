"use client"

import { useState } from "react"
import { DashboardTop } from "@/components/account/DashboardTop"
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
    <div className="space-y-6">
      <DashboardTop
        title="Profil Saya"
        subtitle="Kelola informasi data diri dan kontak Anda."
      />

      <section className="bg-white rounded-md border border-slate-200/80 p-6 sm:p-8 max-w-2xl">
        <div className="pb-4 mb-5 border-b border-slate-100">
          <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
            Informasi Identitas
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Perbarui data diri untuk mempermudah proses verifikasi penyewaan mobil.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                Nama Lengkap
              </label>
              <input
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                Nomor Telepon
              </label>
              <input
                name="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
              Alamat Email
            </label>
            <input
              value={user.email}
              disabled
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md bg-slate-50 text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
              Alamat Lengkap
            </label>
            <textarea
              name="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={3}
              required
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-md bg-[#2563eb] hover:bg-blue-600 text-white text-xs font-medium transition-colors disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </section>

      <Toast text={toast} onClose={() => setToast("")} />
    </div>
  )
}
