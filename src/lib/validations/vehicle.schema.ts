import { z } from "zod"

export const VALID_CATEGORIES = [
  "City Car & LCGC",
  "Hatchback",
  "MPV",
  "SUV & Crossover",
  "Minibus & Commuter",
  "Mewah & Sedan",
] as const

export const vehicleSchema = z.object({
  merk: z.string().min(1, "Merk kendaraan wajib diisi"),
  model: z.string().min(1, "Model kendaraan wajib diisi"),
  kategori: z.enum(VALID_CATEGORIES, {
    errorMap: () => ({ message: "Kategori harus salah satu dari 6 kategori resmi" }),
  }),
  tarifHarian: z.coerce.number().positive("Tarif harian harus lebih besar dari 0"),
  transmisi: z.enum(["Otomatis", "Manual"], {
    errorMap: () => ({ message: "Transmisi harus Otomatis atau Manual" }),
  }),
  kapasitasKursi: z.coerce.number().int().min(1, "Kapasitas minimal 1 kursi"),
  bahanBakar: z.string().min(1, "Bahan bakar wajib diisi"),
  tahun: z.coerce.number().int().min(2000, "Tahun minimal 2000").max(2035, "Tahun tidak valid"),
  nomorPlat: z.string().min(3, "Nomor plat wajib diisi"),
  gambarUtama: z.string().min(1, "Gambar utama wajib diisi"),
  deskripsi: z.string().min(5, "Deskripsi minimal 5 karakter"),
})

export type VehicleInput = z.infer<typeof vehicleSchema>
