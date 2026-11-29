"use client"

import { useState } from "react"
import { rupiah } from "@/lib/utils"

interface CustomerItem {
  id: string
  nama: string
  email: string
  nomorTelepon: string
  alamat: string
  dibuatPada: string | Date
  totalBookings: number
  completedBookings: number
  totalSpent: number
}

export function AdminCustomersContent({ initialCustomers }: { initialCustomers: CustomerItem[] }) {
  const [customers] = useState<CustomerItem[]>(initialCustomers)
  const [search, setSearch] = useState("")

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase()
    return (
      c.nama.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.nomorTelepon.toLowerCase().includes(q) ||
      c.alamat.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#142b4a] tracking-tight">
          Daftar Pelanggan Terdaftar
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Informasi akun pelanggan dan riwayat volume transaksi penyewaan (mode baca saja).
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-md border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="Cari nama, email, telepon, atau alamat..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs px-3 py-1.5 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
          />
        </div>
        <span className="text-xs text-slate-500">
          Total: <b className="text-slate-800">{filtered.length}</b> pelanggan
        </span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#f8fafc] text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Nama Pelanggan</th>
                <th className="py-3 px-4">Kontak (Email / Telepon)</th>
                <th className="py-3 px-4">Alamat Domisili</th>
                <th className="py-3 px-4">Total Sewa</th>
                <th className="py-3 px-4">Akumulasi Transaksi</th>
                <th className="py-3 px-4 text-right">Terdaftar Sejak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Tidak ada pelanggan yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#142b4a] text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {c.nama.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-slate-900">{c.nama}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-900">{c.email}</p>
                      <p className="text-[10px] text-slate-400">{c.nomorTelepon}</p>
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-slate-600">
                      {c.alamat}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900">{c.totalBookings}</span>{" "}
                      <span className="text-slate-400 text-[10px]">
                        ({c.completedBookings} selesai)
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {rupiah(c.totalSpent)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400">
                      {new Date(c.dibuatPada).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
