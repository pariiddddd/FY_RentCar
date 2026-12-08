"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AdminBadge } from "./AdminBadge"
import { AdminFeedbackModal, FeedbackState } from "./AdminActionPopup"
import { rupiah } from "@/lib/utils"
import { VALID_CATEGORIES } from "@/lib/validations/vehicle.schema"
import { Icon } from "@/components/ui/Icon"

interface Vehicle {
  id: string
  merk: string
  model: string
  kategori: string
  tarifHarian: number
  transmisi: string
  kapasitasKursi: number
  bahanBakar: string
  tahun: number
  nomorPlat: string
  gambarUtama: string
  deskripsi: string
  aktif: boolean
}

export function AdminVehiclesContent({ initialVehicles }: { initialVehicles: Vehicle[] }) {
  const router = useRouter()
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("Semua")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [uploading, setUploading] = useState(false)
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)

  // Form State
  const [formData, setFormData] = useState({
    merk: "",
    model: "",
    kategori: "City Car & LCGC",
    tarifHarian: 350000,
    transmisi: "Otomatis",
    kapasitasKursi: 5,
    bahanBakar: "Bensin",
    tahun: 2024,
    nomorPlat: "",
    gambarUtama: "",
    deskripsi: "",
  })

  const openAddModal = () => {
    setEditingVehicle(null)
    setFormData({
      merk: "",
      model: "",
      kategori: "City Car & LCGC",
      tarifHarian: 350000,
      transmisi: "Otomatis",
      kapasitasKursi: 5,
      bahanBakar: "Bensin",
      tahun: 2024,
      nomorPlat: "",
      gambarUtama: "",
      deskripsi: "",
    })
    setErrorMessage("")
    setModalOpen(true)
  }

  const openEditModal = (v: Vehicle) => {
    setEditingVehicle(v)
    setFormData({
      merk: v.merk,
      model: v.model,
      kategori: v.kategori,
      tarifHarian: v.tarifHarian,
      transmisi: v.transmisi,
      kapasitasKursi: v.kapasitasKursi,
      bahanBakar: v.bahanBakar,
      tahun: v.tahun,
      nomorPlat: v.nomorPlat,
      gambarUtama: v.gambarUtama,
      deskripsi: v.deskripsi,
    })
    setErrorMessage("")
    setModalOpen(true)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran berkas melebihi batas maksimal 2 MB.")
      return
    }

    setUploading(true)
    const data = new FormData()
    data.append("file", file)

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: data,
      })
      const result = await res.json()
      if (result.success) {
        setFormData((prev) => ({ ...prev, gambarUtama: result.url }))
      } else {
        alert(result.error || "Gagal mengunggah gambar")
      }
    } catch {
      alert("Terjadi kesalahan saat mengunggah gambar")
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMessage("")

    try {
      const url = editingVehicle
        ? `/api/admin/vehicles/${editingVehicle.id}`
        : "/api/admin/vehicles"
      const method = editingVehicle ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const result = await res.json()
      if (result.success) {
        setModalOpen(false)
        router.refresh()
        // Update local state
        if (editingVehicle) {
          setVehicles((prev) =>
            prev.map((item) => (item.id === editingVehicle.id ? result.data : item))
          )
          setFeedback({
            variant: "success",
            title: "Data Mobil Diperbarui",
            message: `Perubahan pada ${formData.merk} ${formData.model} (${formData.nomorPlat}) berhasil disimpan.`,
          })
        } else {
          setVehicles((prev) => [result.data, ...prev])
          setFeedback({
            variant: "success",
            title: "Mobil Berhasil Ditambahkan",
            message: `Unit ${formData.merk} ${formData.model} (${formData.nomorPlat}) telah ditambahkan ke armada aktif.`,
          })
        }
      } else {
        setErrorMessage(result.error || "Gagal menyimpan data kendaraan")
      }
    } catch {
      setErrorMessage("Terjadi kesalahan sistem")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleActive = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/vehicles/${id}/toggle`, {
        method: "PATCH",
      })
      const result = await res.json()
      if (result.success) {
        setVehicles((prev) =>
          prev.map((item) => (item.id === id ? result.data : item))
        )
        setFeedback({
          variant: "success",
          title: result.data.aktif ? "Armada Diaktifkan" : "Armada Dinonaktifkan",
          message: `Status unit ${result.data.merk} ${result.data.model} kini ${result.data.aktif ? "Aktif" : "Nonaktif"}.`,
        })
      } else {
        setFeedback({
          variant: "error",
          title: "Gagal Mengubah Status",
          message: result.error || "Gagal mengubah status",
        })
      }
    } catch {
      setFeedback({
        variant: "error",
        title: "Terjadi Kesalahan",
        message: "Terjadi kesalahan saat mengubah status",
      })
    }
  }

  const filteredVehicles = vehicles.filter((v) => {
    const matchSearch =
      v.merk.toLowerCase().includes(search.toLowerCase()) ||
      v.model.toLowerCase().includes(search.toLowerCase()) ||
      v.nomorPlat.toLowerCase().includes(search.toLowerCase())
    const matchCat = categoryFilter === "Semua" || v.kategori === categoryFilter
    return matchSearch && matchCat
  })

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#142b4a] tracking-tight">
            Manajemen Armada Mobil
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Kelola inventaris kendaraan, spesifikasi, tarif harian, dan ketersediaan unit.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-medium rounded-md transition-colors shrink-0"
        >
          <Icon name="check" size={14} />
          <span>Tambah Mobil Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-md border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="Cari merk, model, atau plat nomor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-500 shrink-0">Kategori:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs px-3 py-2 border border-slate-200 rounded-md bg-white focus:outline-hidden focus:border-[#2563eb]"
          >
            <option value="Semua">Semua Kategori (6)</option>
            {VALID_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table List */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#f8fafc] text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Kendaraan</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Plat & Tahun</th>
                <th className="py-3 px-4">Transmisi / Kapasitas</th>
                <th className="py-3 px-4">Tarif Harian</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Tidak ada kendaraan yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredVehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {v.gambarUtama ? (
                          <img
                            src={v.gambarUtama}
                            alt={`${v.merk} ${v.model}`}
                            className="w-12 h-9 object-cover rounded bg-slate-100 border border-slate-200 shrink-0"
                            onError={(e) => {
                              const el = e.currentTarget
                              el.style.display = "none"
                            }}
                          />
                        ) : (
                          <div className="w-12 h-9 bg-[#142b4a] rounded flex items-center justify-center text-[9px] text-white font-bold shrink-0">
                            {v.merk.slice(0, 3)}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-slate-900">
                            {v.merk} {v.model}
                          </p>
                          <p className="text-[10px] text-slate-400">{v.bahanBakar}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-600">{v.kategori}</td>
                    <td className="py-3 px-4">
                      <p className="font-mono font-medium text-slate-900">{v.nomorPlat}</p>
                      <p className="text-[10px] text-slate-400">{v.tahun}</p>
                    </td>
                    <td className="py-3 px-4">
                      {v.transmisi} · {v.kapasitasKursi} Kursi
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {rupiah(v.tarifHarian)}
                    </td>
                    <td className="py-3 px-4">
                      <AdminBadge status={v.aktif ? "AKTIF" : "NONAKTIF"} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(v)}
                          className="px-2.5 py-1 text-xs font-medium text-[#2563eb] bg-blue-50 hover:bg-blue-100 rounded border border-blue-200/60 transition-colors"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(v.id)}
                          className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
                            v.aktif
                              ? "text-rose-600 bg-rose-50 hover:bg-rose-100 border-rose-200/60"
                              : "text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200/60"
                          }`}
                        >
                          {v.aktif ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form Tambah / Ubah Mobil */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-md border border-slate-200 shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
                {editingVehicle ? "Ubah Data Mobil" : "Tambah Mobil Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMessage && (
                <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md">
                  {errorMessage}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Merk Kendaraan *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.merk}
                    onChange={(e) => setFormData({ ...formData, merk: e.target.value })}
                    placeholder="Contoh: Toyota"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Model Kendaraan *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    placeholder="Contoh: Avanza"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Kategori (6 Kategori Resmi) *
                  </label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md bg-white focus:outline-hidden focus:border-[#2563eb]"
                  >
                    {VALID_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Tarif Harian (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min={50000}
                    step={10000}
                    value={formData.tarifHarian}
                    onChange={(e) =>
                      setFormData({ ...formData, tarifHarian: Number(e.target.value) })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Transmisi *
                  </label>
                  <select
                    value={formData.transmisi}
                    onChange={(e) => setFormData({ ...formData, transmisi: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md bg-white focus:outline-hidden focus:border-[#2563eb]"
                  >
                    <option value="Otomatis">Otomatis</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Kapasitas Kursi *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={30}
                    value={formData.kapasitasKursi}
                    onChange={(e) =>
                      setFormData({ ...formData, kapasitasKursi: Number(e.target.value) })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Bahan Bakar *
                  </label>
                  <select
                    value={formData.bahanBakar}
                    onChange={(e) => setFormData({ ...formData, bahanBakar: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md bg-white focus:outline-hidden focus:border-[#2563eb]"
                  >
                    <option value="Bensin">Bensin</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Listrik">Listrik</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Tahun Pembuatan *
                  </label>
                  <input
                    type="number"
                    required
                    min={2000}
                    max={2035}
                    value={formData.tahun}
                    onChange={(e) =>
                      setFormData({ ...formData, tahun: Number(e.target.value) })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nomor Plat (Format Padang: BA xxxx xx) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nomorPlat}
                    onChange={(e) =>
                      setFormData({ ...formData, nomorPlat: e.target.value.toUpperCase() })
                    }
                    placeholder="Contoh: BA 1234 XY"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md uppercase font-mono focus:outline-hidden focus:border-[#2563eb]"
                  />
                </div>
              </div>

              {/* Upload Gambar */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Foto Utama Kendaraan (Maks 2 MB, JPG/PNG/WebP) *
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileUpload}
                    className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-[#2563eb] hover:file:bg-blue-100"
                  />
                  {uploading && (
                    <span className="text-xs text-[#2563eb]">Mengunggah...</span>
                  )}
                </div>
                {formData.gambarUtama && (
                  <div className="mt-2 flex items-center gap-3">
                    <img
                      src={formData.gambarUtama}
                      alt="Pratinjau"
                      className="w-16 h-12 object-cover rounded border border-slate-200"
                    />
                    <span className="text-[11px] text-slate-400 truncate max-w-xs">
                      {formData.gambarUtama}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Deskripsi Kendaraan & Kapasitas Bagasi *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                  placeholder="Deskripsi singkat kondisi mobil dan kapasitas koper/bagasi..."
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-xs font-medium text-slate-600 rounded-md hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || uploading}
                  className="px-4 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-medium rounded-md transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminFeedbackModal feedback={feedback} onClose={() => setFeedback(null)} />
    </div>
  )
}
