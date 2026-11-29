import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  console.log("Applying btree_gist and exclusion constraint...")
  await prisma.$executeRawUnsafe("CREATE EXTENSION IF NOT EXISTS btree_gist;")
  
  try {
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "pemesanan" ADD CONSTRAINT "no_overlapping_confirmed_or_active_bookings"
      EXCLUDE USING gist (
        "mobilId" WITH =,
        tsrange("tanggalMulai", "tanggalSelesai", '[)') WITH &&
      )
      WHERE (status IN ('DIKONFIRMASI', 'SEDANG_DISEWA'));
    `)
    console.log("Exclusion constraint created successfully.")
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    if (message.includes("already exists")) {
      console.log("Constraint already exists.")
    } else {
      throw err
    }
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
