import { prisma } from "@/lib/prisma"
import { Transmisi, StatusPemesanan, StatusPerawatan } from "@prisma/client"

export type VehicleFilter = {
  search?: string
  category?: string
  maxPrice?: number
  transmission?: string
  seats?: number
  pickupDate?: Date
  returnDate?: Date
  sort?: "popular" | "cheapest" | "expensive"
  onlyActive?: boolean
}

export const vehicleRepository = {
  async findAll(filter: VehicleFilter = {}) {
    const where: any = {}

    if (filter.onlyActive !== false) {
      where.aktif = true
    }

    if (filter.search) {
      where.OR = [
        { merk: { contains: filter.search, mode: "insensitive" } },
        { model: { contains: filter.search, mode: "insensitive" } },
      ]
    }

    if (filter.category && filter.category !== "Semua") {
      const c = filter.category.toLowerCase().trim()
      if (c === "city-car-lcgc" || c.includes("city") || c.includes("lcgc")) {
        where.kategori = { contains: "City Car", mode: "insensitive" }
      } else if (c === "hatchback") {
        where.kategori = { equals: "Hatchback", mode: "insensitive" }
      } else if (c === "mpv") {
        where.kategori = { equals: "MPV", mode: "insensitive" }
      } else if (c === "suv-crossover" || c.includes("suv") || c.includes("crossover")) {
        where.kategori = { contains: "SUV", mode: "insensitive" }
      } else if (c === "minibus-commuter" || c.includes("minibus") || c.includes("commuter")) {
        where.kategori = { contains: "Minibus", mode: "insensitive" }
      } else if (c === "mewah-sedan" || c.includes("mewah") || c.includes("sedan")) {
        where.kategori = { contains: "Mewah", mode: "insensitive" }
      } else {
        where.kategori = { equals: filter.category, mode: "insensitive" }
      }
    }

    if (filter.maxPrice) {
      where.tarifHarian = { lte: filter.maxPrice }
    }

    if (filter.transmission && filter.transmission !== "Semua") {
      where.transmisi = filter.transmission as Transmisi
    }

    if (filter.seats && filter.seats > 0) {
      where.kapasitasKursi = filter.seats
    }

    // Availability filter on dates
    if (filter.pickupDate && filter.returnDate) {
      where.AND = [
        {
          pemesanan: {
            none: {
              status: { in: [StatusPemesanan.DIKONFIRMASI, StatusPemesanan.SEDANG_DISEWA] },
              tanggalMulai: { lt: filter.returnDate },
              tanggalSelesai: { gt: filter.pickupDate },
            },
          },
        },
        {
          perawatan: {
            none: {
              status: { in: [StatusPerawatan.DIJADWALKAN, StatusPerawatan.DALAM_PERAWATAN] },
              tanggalMulai: { lt: filter.returnDate },
              tanggalSelesai: { gt: filter.pickupDate },
            },
          },
        },
      ]
    }

    let orderBy: any = { popularitas: "desc" }
    if (filter.sort === "cheapest") {
      orderBy = { tarifHarian: "asc" }
    } else if (filter.sort === "expensive") {
      orderBy = { tarifHarian: "desc" }
    } else if (filter.sort === "popular") {
      orderBy = { popularitas: "desc" }
    }

    return prisma.mobil.findMany({
      where,
      orderBy,
    })
  },

  async findById(id: string) {
    return prisma.mobil.findUnique({
      where: { id },
      include: {
        pemesanan: {
          where: {
            status: { in: [StatusPemesanan.DIKONFIRMASI, StatusPemesanan.SEDANG_DISEWA] },
          },
          select: {
            id: true,
            tanggalMulai: true,
            tanggalSelesai: true,
            status: true,
          },
        },
        perawatan: {
          where: {
            status: { in: [StatusPerawatan.DIJADWALKAN, StatusPerawatan.DALAM_PERAWATAN] },
          },
          select: {
            id: true,
            tanggalMulai: true,
            tanggalSelesai: true,
            status: true,
          },
        },
      },
    })
  },

  async findFeatured(limit = 6) {
    return prisma.mobil.findMany({
      where: { aktif: true },
      orderBy: { popularitas: "desc" },
      take: limit,
    })
  },

  async getCategories() {
    const vehicles = await prisma.mobil.findMany({
      where: { aktif: true },
      select: { kategori: true },
      distinct: ["kategori"],
    })
    return vehicles.map((v) => v.kategori)
  },

  async findAllAdmin() {
    return prisma.mobil.findMany({
      orderBy: { dibuatPada: "desc" },
    })
  },

  async create(data: {
    merk: string
    model: string
    kategori: string
    tarifHarian: number
    transmisi: Transmisi
    kapasitasKursi: number
    bahanBakar: string
    tahun: number
    nomorPlat: string
    gambarUtama: string
    deskripsi: string
  }) {
    return prisma.mobil.create({
      data: {
        ...data,
        galeri: [data.gambarUtama],
        aktif: true,
      },
    })
  },

  async update(
    id: string,
    data: {
      merk?: string
      model?: string
      kategori?: string
      tarifHarian?: number
      transmisi?: Transmisi
      kapasitasKursi?: number
      bahanBakar?: string
      tahun?: number
      nomorPlat?: string
      gambarUtama?: string
      deskripsi?: string
      aktif?: boolean
    }
  ) {
    const updateData: any = { ...data }
    if (data.gambarUtama) {
      updateData.galeri = [data.gambarUtama]
    }
    return prisma.mobil.update({
      where: { id },
      data: updateData,
    })
  },

  async toggleActive(id: string) {
    const vehicle = await prisma.mobil.findUnique({
      where: { id },
      select: { aktif: true },
    })
    if (!vehicle) throw new Error("Kendaraan tidak ditemukan")
    return prisma.mobil.update({
      where: { id },
      data: { aktif: !vehicle.aktif },
    })
  },
}

