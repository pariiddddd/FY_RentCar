export interface CategoryDefinition {
  name: string
  slug: string
  description: string
  capacity: string
  examples: string[]
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    name: "City Car & LCGC",
    slug: "city-car-lcgc",
    description: "Mobil kecil irit dan mudah diparkir untuk mobilitas harian lincah.",
    capacity: "4-5 Penumpang",
    examples: ["Toyota Agya", "Honda Brio"],
  },
  {
    name: "Hatchback",
    slug: "hatchback",
    description: "Kompak dengan pintu bagasi menyatu kabin yang fleksibel dan bergaya dinamis.",
    capacity: "5 Penumpang",
    examples: ["Toyota Yaris", "Honda Jazz"],
  },
  {
    name: "MPV",
    slug: "mpv",
    description: "Mobil keluarga dengan kabin lapang dan kenyamanan maksimal.",
    capacity: "5-7 Penumpang",
    examples: ["Toyota Avanza", "Mitsubishi Xpander"],
  },
  {
    name: "SUV & Crossover",
    slug: "suv-crossover",
    description: "Ground clearance tinggi dan tangguh untuk jalur menanjak serta antarkota.",
    capacity: "5-7 Penumpang",
    examples: ["Toyota Rush", "Toyota Fortuner"],
  },
  {
    name: "Minibus & Commuter",
    slug: "minibus-commuter",
    description: "Daya tampung besar 10+ penumpang untuk perjalanan rombongan dan bisnis.",
    capacity: "10-16 Penumpang",
    examples: ["Toyota HiAce", "Isuzu Elf"],
  },
  {
    name: "Mewah & Sedan",
    slug: "mewah-sedan",
    description: "Kenyamanan suspensi eksklusif dan kemewahan eksekutif untuk tamu VIP.",
    capacity: "4-7 Penumpang",
    examples: ["Toyota Alphard", "Toyota Camry"],
  },
]

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name)
export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug)

export function findCategory(identifier?: string | null): CategoryDefinition | undefined {
  if (!identifier) return undefined
  const clean = identifier.trim().toLowerCase()
  return CATEGORIES.find(
    (c) =>
      c.slug.toLowerCase() === clean ||
      c.name.toLowerCase() === clean ||
      clean.includes(c.slug.toLowerCase()) ||
      clean.includes(c.name.toLowerCase())
  )
}
