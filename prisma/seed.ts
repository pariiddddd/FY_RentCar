import { PrismaClient, Peran, StatusPemesanan, StatusPembayaran, Transmisi } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

const dayDate = (offset: number, hour = 9) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  date.setHours(hour, 0, 0, 0)
  return date
}

async function main() {
  console.log("Seeding database...")

  // Clean existing data
  await prisma.notifikasi.deleteMany()
  await prisma.pengembalian.deleteMany()
  await prisma.pengambilan.deleteMany()
  await prisma.pembayaran.deleteMany()
  await prisma.perawatan.deleteMany()
  await prisma.pemesanan.deleteMany()
  await prisma.pelanggan.deleteMany()
  await prisma.mobil.deleteMany()
  await prisma.pengguna.deleteMany()
  await prisma.pengaturan.deleteMany()

  // 1. Users
  const customerPassword = await bcrypt.hash("Demo123!", 10)
  const adminPassword = await bcrypt.hash("Admin123!", 10)
  const ownerPassword = await bcrypt.hash("Pemilik123!", 10)

  const userCustomer = await prisma.pengguna.create({
    data: {
      id: "usr-customer",
      email: "pelanggan@fyrentcar.id",
      kataSandi: customerPassword,
      nama: "Andi Ramadhan",
      nomorTelepon: "0812-3456-7890",
      alamat: "Jl. Melati Raya No. 18, Padang Barat, Padang",
      peran: Peran.PELANGGAN,
      pelanggan: {
        create: {
          id: "pel-customer",
          nama: "Andi Ramadhan",
          nomorTelepon: "0812-3456-7890",
          alamat: "Jl. Melati Raya No. 18, Padang Barat, Padang",
        },
      },
    },
    include: { pelanggan: true },
  })

  await prisma.pengguna.create({
    data: {
      id: "usr-admin",
      email: "admin@fyrentcar.id",
      kataSandi: adminPassword,
      nama: "Fajar Admin",
      nomorTelepon: "0811-2000-2026",
      alamat: "Kantor FY Rent Car, Padang",
      peran: Peran.ADMIN,
    },
  })

  await prisma.pengguna.create({
    data: {
      id: "usr-pemilik",
      email: "pemilik@fyrentcar.id",
      kataSandi: ownerPassword,
      nama: "Bambang Pemilik",
      nomorTelepon: "0811-3000-2026",
      alamat: "Kantor Pusat FY Rent Car, Padang",
      peran: Peran.PEMILIK,
    },
  })

  const userRina = await prisma.pengguna.create({
    data: {
      id: "usr-rina",
      email: "rina@email.id",
      kataSandi: customerPassword,
      nama: "Rina Amelia",
      nomorTelepon: "0813-7676-1122",
      alamat: "Khatib Sulaiman, Padang",
      peran: Peran.PELANGGAN,
      pelanggan: {
        create: {
          id: "pel-rina",
          nama: "Rina Amelia",
          nomorTelepon: "0813-7676-1122",
          alamat: "Khatib Sulaiman, Padang",
        },
      },
    },
    include: { pelanggan: true },
  })

  // 2. Vehicles: 12 Mobil Penumpang Nyata (2 per Kategori)
  const vehiclesData = [
    // 1. City Car & LCGC
    {
      id: "veh-agya",
      merk: "Toyota",
      model: "Agya",
      kategori: "City Car & LCGC",
      tarifHarian: 350000,
      transmisi: Transmisi.Otomatis,
      kapasitasKursi: 5,
      bahanBakar: "Bensin",
      tahun: 2023,
      nomorPlat: "BA 1042 QP",
      gambarUtama: "/images/mobil/toyota-agya.jpg",
      deskripsi:
        "City car lincah dan hemat bahan bakar dengan kapasitas bagasi 2 koper sedang. Sangat praktis dan efisien untuk perjalanan harian di dalam kota Padang.",
      popularitas: 92,
    },
    {
      id: "veh-brio",
      merk: "Honda",
      model: "Brio",
      kategori: "City Car & LCGC",
      tarifHarian: 375000,
      transmisi: Transmisi.Otomatis,
      kapasitasKursi: 5,
      bahanBakar: "Bensin",
      tahun: 2023,
      nomorPlat: "BA 1289 LK",
      gambarUtama: "/images/mobil/honda-brio.jpg",
      deskripsi:
        "Hatchback perkotaan kompak dengan kabin ergonomis dan kapasitas bagasi 2 koper kabin. Mesin responsif dan irit untuk menjelajahi berbagai sudut kota.",
      popularitas: 95,
    },

    // 2. Hatchback
    {
      id: "veh-yaris",
      merk: "Toyota",
      model: "Yaris",
      kategori: "Hatchback",
      tarifHarian: 450000,
      transmisi: Transmisi.Otomatis,
      kapasitasKursi: 5,
      bahanBakar: "Bensin",
      tahun: 2023,
      nomorPlat: "BA 1354 RF",
      gambarUtama: "/images/mobil/toyota-yaris.jpg",
      deskripsi:
        "Hatchback bergaya modern dengan handling presisi dan ruang bagasi fleksibel berkapasitas 3 koper. Memberikan stabilitas dan kenyamanan tinggi saat berkendara.",
      popularitas: 91,
    },
    {
      id: "veh-jazz",
      merk: "Honda",
      model: "Jazz",
      kategori: "Hatchback",
      tarifHarian: 475000,
      transmisi: Transmisi.Otomatis,
      kapasitasKursi: 5,
      bahanBakar: "Bensin",
      tahun: 2021,
      nomorPlat: "BA 1498 TH",
      gambarUtama: "/images/mobil/honda-jazz.jpg",
      deskripsi:
        "Hatchback legendaris dengan konfigurasi Ultra Seat praktis dan bagasi lapang berkapasitas 3 koper besar. Kabin lega dengan pandangan luas untuk liburan santai.",
      popularitas: 90,
    },

    // 3. MPV
    {
      id: "veh-avanza",
      merk: "Toyota",
      model: "Avanza",
      kategori: "MPV",
      tarifHarian: 450000,
      transmisi: Transmisi.Manual,
      kapasitasKursi: 7,
      bahanBakar: "Bensin",
      tahun: 2023,
      nomorPlat: "BA 1672 OA",
      gambarUtama: "/images/mobil/toyota-avanza.jpg",
      deskripsi:
        "MPV keluarga serbaguna 7 penumpang dengan bagasi memuat 3-4 koper saat kursi baris ketiga dilipat. Pilihan andalan terpercaya untuk mobilitas keluarga di Sumatera Barat.",
      popularitas: 96,
    },
    {
      id: "veh-xpander",
      merk: "Mitsubishi",
      model: "Xpander",
      kategori: "MPV",
      tarifHarian: 550000,
      transmisi: Transmisi.Otomatis,
      kapasitasKursi: 7,
      bahanBakar: "Bensin",
      tahun: 2024,
      nomorPlat: "BA 1723 ZM",
      gambarUtama: "/images/mobil/mitsubishi-xpander.jpg",
      deskripsi:
        "MPV berpenampilan gagah dengan suspensi nyaman layaknya sedan dan bagasi luas memuat hingga 4 koper. Kabin senyap dan lapang untuk perjalanan jarak jauh yang menyenangkan.",
      popularitas: 97,
    },

    // 4. SUV & Crossover
    {
      id: "veh-rush",
      merk: "Toyota",
      model: "Rush",
      kategori: "SUV & Crossover",
      tarifHarian: 550000,
      transmisi: Transmisi.Manual,
      kapasitasKursi: 7,
      bahanBakar: "Bensin",
      tahun: 2023,
      nomorPlat: "BA 1845 BN",
      gambarUtama: "/images/mobil/toyota-rush.jpg",
      deskripsi:
        "SUV 7 penumpang dengan ground clearance tinggi dan kapasitas bagasi 3 koper. Sangat tangguh dan aman untuk melintasi rute perbukitan serta wisata Ranah Minang.",
      popularitas: 93,
    },
    {
      id: "veh-fortuner",
      merk: "Toyota",
      model: "Fortuner",
      kategori: "SUV & Crossover",
      tarifHarian: 1000000,
      transmisi: Transmisi.Otomatis,
      kapasitasKursi: 7,
      bahanBakar: "Diesel",
      tahun: 2024,
      nomorPlat: "BA 1902 WL",
      gambarUtama: "/images/mobil/toyota-fortuner.jpg",
      deskripsi:
        "SUV ladder-frame berwibawa dengan torsi diesel bertenaga besar dan bagasi lapang muat 4 koper besar. Siap menaklukkan tanjakan terjal dan elegan untuk agenda formal.",
      popularitas: 98,
    },

    // 5. Minibus & Commuter
    {
      id: "veh-hiace",
      merk: "Toyota",
      model: "HiAce Commuter",
      kategori: "Minibus & Commuter",
      tarifHarian: 1250000,
      transmisi: Transmisi.Manual,
      kapasitasKursi: 15,
      bahanBakar: "Diesel",
      tahun: 2023,
      nomorPlat: "BA 7103 UX",
      gambarUtama: "/images/mobil/toyota-hiace-commuter.jpg",
      deskripsi:
        "Minibus komersial berdaya tampung 15 penumpang dengan kompartemen bagasi memuat 5 koper besar. Solusi transportasi prima untuk rombongan wisata, dinas, dan keluarga besar.",
      popularitas: 94,
    },
    {
      id: "veh-elf",
      merk: "Isuzu",
      model: "Elf Microbus",
      kategori: "Minibus & Commuter",
      tarifHarian: 1100000,
      transmisi: Transmisi.Manual,
      kapasitasKursi: 16,
      bahanBakar: "Diesel",
      tahun: 2023,
      nomorPlat: "BA 7234 KL",
      gambarUtama: "/images/mobil/isuzu-elf.jpg",
      deskripsi:
        "Microbus tangguh dengan kapasitas 16 penumpang serta ruang bagasi ekstra luas untuk berbagai perlengkapan. Mesin diesel andal dan efisien untuk perjalanan jarak jauh.",
      popularitas: 89,
    },

    // 6. Mewah & Sedan
    {
      id: "veh-alphard",
      merk: "Toyota",
      model: "Alphard",
      kategori: "Mewah & Sedan",
      tarifHarian: 2500000,
      transmisi: Transmisi.Otomatis,
      kapasitasKursi: 7,
      bahanBakar: "Bensin",
      tahun: 2024,
      nomorPlat: "BA 1001 VIP",
      gambarUtama: "/images/mobil/toyota-alphard.jpg",
      deskripsi:
        "MPV premium eksekutif dengan kursi captain seat first class dan kapasitas bagasi memuat 4 koper besar. Menghadirkan privasi dan kenyamanan prestisius bagi tamu VIP.",
      popularitas: 99,
    },
    {
      id: "veh-camry",
      merk: "Toyota",
      model: "Camry",
      kategori: "Mewah & Sedan",
      tarifHarian: 1500000,
      transmisi: Transmisi.Otomatis,
      kapasitasKursi: 5,
      bahanBakar: "Bensin",
      tahun: 2023,
      nomorPlat: "BA 1002 VIP",
      gambarUtama: "/images/mobil/toyota-camry.jpg",
      deskripsi:
        "Sedan mewah dengan suspensi lembut, kabin senyap berkelas eksekutif, dan bagasi muat 3 koper besar. Memberikan kenyamanan berkelas dan wibawa untuk kebutuhan protokoler.",
      popularitas: 95,
    },
  ]

  for (const v of vehiclesData) {
    await prisma.mobil.create({
      data: {
        id: v.id,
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
        galeri: [v.gambarUtama],
        deskripsi: v.deskripsi,
        aktif: true,
        popularitas: v.popularitas,
      },
    })
  }

  // 3. Bookings
  const bookingA = await prisma.pemesanan.create({
    data: {
      id: "book-upcoming",
      kodeReferensi: "FYR-DEMO-0842",
      penggunaId: userCustomer.id,
      pelangganId: userCustomer.pelanggan?.id,
      mobilId: "veh-xpander",
      tanggalMulai: dayDate(10),
      tanggalSelesai: dayDate(13),
      lokasi: "Cabang Padang Kota",
      jumlahHari: 3,
      tarifHarian: 550000,
      biayaLayanan: 0,
      totalBiaya: 1650000,
      status: StatusPemesanan.MENUNGGU_KONFIRMASI,
      statusPembayaran: StatusPembayaran.BELUM_DIBAYAR,
      namaPenyewa: "Andi Ramadhan",
      emailPenyewa: "pelanggan@fyrentcar.id",
      teleponPenyewa: "0812-3456-7890",
      alamatPenyewa: "Jl. Melati Raya No. 18, Padang Barat, Padang",
    },
  })

  const bookingB = await prisma.pemesanan.create({
    data: {
      id: "book-complete",
      kodeReferensi: "FYR-DEMO-0314",
      penggunaId: userCustomer.id,
      pelangganId: userCustomer.pelanggan?.id,
      mobilId: "veh-fortuner",
      tanggalMulai: dayDate(-30),
      tanggalSelesai: dayDate(-27),
      lokasi: "Cabang Padang Kota",
      jumlahHari: 3,
      tarifHarian: 1000000,
      biayaLayanan: 0,
      totalBiaya: 3000000,
      status: StatusPemesanan.SELESAI,
      statusPembayaran: StatusPembayaran.LUNAS,
      namaPenyewa: "Andi Ramadhan",
      emailPenyewa: "pelanggan@fyrentcar.id",
      teleponPenyewa: "0812-3456-7890",
      alamatPenyewa: "Jl. Melati Raya No. 18, Padang Barat, Padang",
    },
  })

  const bookingC = await prisma.pemesanan.create({
    data: {
      id: "book-rina",
      kodeReferensi: "FYR-DEMO-0821",
      penggunaId: userRina.id,
      pelangganId: userRina.pelanggan?.id,
      mobilId: "veh-avanza",
      tanggalMulai: dayDate(3),
      tanggalSelesai: dayDate(6),
      lokasi: "Cabang Padang Kota",
      jumlahHari: 3,
      tarifHarian: 450000,
      biayaLayanan: 0,
      totalBiaya: 1350000,
      status: StatusPemesanan.DIKONFIRMASI,
      statusPembayaran: StatusPembayaran.LUNAS,
      namaPenyewa: "Rina Amelia",
      emailPenyewa: "rina@email.id",
      teleponPenyewa: "0813-7676-1122",
      alamatPenyewa: "Khatib Sulaiman, Padang",
    },
  })

  // 4. Payments
  await prisma.pembayaran.create({
    data: {
      id: "pay-complete",
      kodeReferensi: "PAY-DEMO-0314",
      pemesananId: bookingB.id,
      jumlah: bookingB.totalBiaya,
      metode: "Transfer Bank",
      status: StatusPembayaran.LUNAS,
      tanggalBayar: dayDate(-34),
      tanggalVerifikasi: dayDate(-34),
    },
  })

  await prisma.pembayaran.create({
    data: {
      id: "pay-rina",
      kodeReferensi: "PAY-DEMO-0821",
      pemesananId: bookingC.id,
      jumlah: bookingC.totalBiaya,
      metode: "Transfer Bank",
      status: StatusPembayaran.LUNAS,
      tanggalBayar: dayDate(-1),
      tanggalVerifikasi: dayDate(-1),
    },
  })

  // 5. Rental record (Pengambilan & Pengembalian)
  await prisma.pengambilan.create({
    data: {
      id: "rent-pickup-complete",
      pemesananId: bookingB.id,
      waktuAmbil: bookingB.tanggalMulai,
      kondisiAmbil: "Bersih, bahan bakar penuh, tanpa kerusakan.",
    },
  })

  await prisma.pengembalian.create({
    data: {
      id: "rent-return-complete",
      pemesananId: bookingB.id,
      waktuKembali: bookingB.tanggalSelesai,
      kondisiKembali: "Kondisi baik, bahan bakar sesuai.",
      dendaKeterlambatan: 0,
    },
  })

  // 6. Notifications
  await prisma.notifikasi.create({
    data: {
      id: "notif-1",
      penggunaId: userCustomer.id,
      judul: "Pemesanan diterima",
      pesan: `Pemesanan ${bookingA.kodeReferensi} sedang menunggu konfirmasi admin.`,
      sudahDibaca: false,
      dibuatPada: dayDate(-1),
    },
  })

  // 7. Settings
  await prisma.pengaturan.createMany({
    data: [
      { kunci: "biaya_layanan", nilai: "0" },
      { kunci: "tarif_denda_per_jam", nilai: "50000" },
    ],
  })

  console.log("Database seeded successfully with 12 real passenger cars!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
