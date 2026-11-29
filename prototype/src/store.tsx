import { createContext, useContext, useEffect, useMemo, useState } from "react"

export type Role = "customer" | "admin"
export type BookingStatus = "Menunggu Konfirmasi" | "Dikonfirmasi" | "Ditolak" | "Dibatalkan" | "Sedang Disewa" | "Selesai"
export type PaymentStatus = "Belum Dibayar" | "Menunggu Verifikasi" | "Lunas" | "Ditolak"

export type User = {
  id: string
  role: Role
  name: string
  email: string
  phone: string
  address: string
  password: string
  createdAt: string
}

export type Vehicle = {
  id: string
  brand: string
  model: string
  category: string
  price: number
  transmission: "Otomatis" | "Manual"
  seats: number
  fuel: string
  year: number
  plate: string
  image: string
  gallery: string[]
  description: string
  active: boolean
  popularity: number
}

export type Booking = {
  id: string
  reference: string
  userId: string
  vehicleId: string
  pickupAt: string
  returnAt: string
  location: string
  days: number
  dailyPrice: number
  serviceFee: number
  total: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  customerName: string
  customerEmail: string
  customerPhone: string
  address: string
  createdAt: string
  note?: string
}

export type Payment = {
  id: string
  bookingId: string
  amount: number
  method: string
  status: PaymentStatus
  reference: string
  submittedAt: string
  verifiedAt?: string
}

export type RentalRecord = {
  id: string
  bookingId: string
  pickupAt?: string
  returnAt?: string
  pickupCondition?: string
  returnCondition?: string
}

export type Notification = {
  id: string
  userId: string
  title: string
  message: string
  createdAt: string
  read: boolean
}

export type DemoState = {
  users: User[]
  vehicles: Vehicle[]
  bookings: Booking[]
  payments: Payment[]
  rentals: RentalRecord[]
  notifications: Notification[]
  sessionUserId: string | null
}

const photos = [
  "https://images.unsplash.com/photo-1629421865882-d64347f3961c?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1610809376882-177ad3c1df3b?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1471289549423-04adaecfa1f1?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1589750602846-60028879da9b?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1519557489688-c30c74763166?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1599338474777-92be0b662488?auto=format&fit=crop&w=1200&q=85",
]

const day = (offset: number, hour = 9) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}

const buildSeed = (): DemoState => {
  const users: User[] = [
    {
      id: "usr-customer",
      role: "customer",
      name: "Andi Ramadhan",
      email: "pelanggan@fyrentcar.id",
      phone: "0812-3456-7890",
      address: "Jl. Melati Raya No. 18, Jakarta Selatan",
      password: "Demo123!",
      createdAt: day(-120),
    },
    {
      id: "usr-admin",
      role: "admin",
      name: "Fajar Admin",
      email: "admin@fyrentcar.id",
      phone: "0811-2000-2026",
      address: "Kantor FY Rent Car",
      password: "Admin123!",
      createdAt: day(-365),
    },
    {
      id: "usr-rina",
      role: "customer",
      name: "Rina Amelia",
      email: "rina@email.id",
      phone: "0813-7676-1122",
      address: "Tebet, Jakarta Selatan",
      password: "Demo123!",
      createdAt: day(-75),
    },
  ]
  const vehicles: Vehicle[] = [
    [
      "veh-avanza",
      "Toyota",
      "Avanza",
      "MPV",
      450000,
      "Otomatis",
      7,
      "Bensin",
      2024,
      "B 1234 FY",
      photos[0],
      92,
    ],
    [
      "veh-brio",
      "Honda",
      "Brio",
      "Hatchback",
      350000,
      "Otomatis",
      5,
      "Bensin",
      2023,
      "B 1347 FY",
      photos[1],
      88,
    ],
    [
      "veh-xpander",
      "Mitsubishi",
      "Xpander",
      "MPV",
      550000,
      "Otomatis",
      7,
      "Bensin",
      2024,
      "B 1460 FY",
      photos[2],
      96,
    ],
    [
      "veh-innova",
      "Toyota",
      "Innova Zenix",
      "Premium MPV",
      750000,
      "Otomatis",
      7,
      "Hybrid",
      2024,
      "B 1573 FY",
      photos[3],
      99,
    ],
    [
      "veh-hrv",
      "Honda",
      "HR-V",
      "SUV",
      650000,
      "Otomatis",
      5,
      "Bensin",
      2023,
      "B 1686 FY",
      photos[4],
      94,
    ],
    [
      "veh-raize",
      "Toyota",
      "Raize",
      "Compact SUV",
      500000,
      "Otomatis",
      5,
      "Bensin",
      2024,
      "B 1799 FY",
      photos[5],
      85,
    ],
  ].map((v) => ({
    id: v[0] as string,
    brand: v[1] as string,
    model: v[2] as string,
    category: v[3] as string,
    price: v[4] as number,
    transmission: v[5] as Vehicle["transmission"],
    seats: v[6] as number,
    fuel: v[7] as string,
    year: v[8] as number,
    plate: v[9] as string,
    image: v[10] as string,
    gallery: [
      v[10] as string,
      photos[(photos.indexOf(v[10] as string) + 1) % photos.length],
      photos[(photos.indexOf(v[10] as string) + 2) % photos.length],
    ],
    description:
      "Kendaraan terawat dengan kabin nyaman, performa responsif, dan pemeriksaan rutin sebelum setiap perjalanan.",
    active: true,
    popularity: v[11] as number,
  }))
  const bookingA: Booking = {
    id: "book-upcoming",
    reference: "FYR-DEMO-0842",
    userId: "usr-customer",
    vehicleId: "veh-innova",
    pickupAt: day(10),
    returnAt: day(13),
    location: "Cabang Jakarta Selatan",
    days: 3,
    dailyPrice: 750000,
    serviceFee: 0,
    total: 2250000,
    status: "Menunggu Konfirmasi",
    paymentStatus: "Belum Dibayar",
    customerName: "Andi Ramadhan",
    customerEmail: "pelanggan@fyrentcar.id",
    customerPhone: "0812-3456-7890",
    address: "Jl. Melati Raya No. 18, Jakarta Selatan",
    createdAt: day(-1),
  }
  const bookingB: Booking = {
    ...bookingA,
    id: "book-complete",
    reference: "FYR-DEMO-0314",
    vehicleId: "veh-hrv",
    pickupAt: day(-30),
    returnAt: day(-27),
    days: 3,
    dailyPrice: 650000,
    total: 1950000,
    status: "Selesai",
    paymentStatus: "Lunas",
    createdAt: day(-35),
  }
  const bookingC: Booking = {
    ...bookingA,
    id: "book-rina",
    reference: "FYR-DEMO-0821",
    userId: "usr-rina",
    vehicleId: "veh-avanza",
    pickupAt: day(3),
    returnAt: day(6),
    dailyPrice: 450000,
    total: 1350000,
    status: "Dikonfirmasi",
    paymentStatus: "Lunas",
    customerName: "Rina Amelia",
    customerEmail: "rina@email.id",
    customerPhone: "0813-7676-1122",
    address: "Tebet, Jakarta Selatan",
    createdAt: day(-2),
  }
  return {
    users,
    vehicles,
    bookings: [bookingA, bookingB, bookingC],
    payments: [
      {
        id: "pay-complete",
        bookingId: bookingB.id,
        amount: bookingB.total,
        method: "Transfer Bank",
        status: "Lunas",
        reference: "PAY-DEMO-0314",
        submittedAt: day(-34),
        verifiedAt: day(-34),
      },
      {
        id: "pay-rina",
        bookingId: bookingC.id,
        amount: bookingC.total,
        method: "Transfer Bank",
        status: "Lunas",
        reference: "PAY-DEMO-0821",
        submittedAt: day(-1),
        verifiedAt: day(-1),
      },
    ],
    rentals: [
      {
        id: "rent-complete",
        bookingId: bookingB.id,
        pickupAt: bookingB.pickupAt,
        returnAt: bookingB.returnAt,
        pickupCondition: "Bersih, bahan bakar penuh, tanpa kerusakan.",
        returnCondition: "Kondisi baik, bahan bakar sesuai.",
      },
    ],
    notifications: [
      {
        id: "notif-1",
        userId: "usr-customer",
        title: "Pemesanan diterima",
        message: "Pemesanan FYR-DEMO-0842 sedang menunggu konfirmasi admin.",
        createdAt: day(-1),
        read: false,
      },
    ],
    sessionUserId: null,
  }
}

const STORAGE_KEY = "fy-rent-car-demo-v2"
const uid = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
export const rupiah = (value: number) => `Rp${value.toLocaleString("id-ID")}`
export const formatDate = (value: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value))
export const rentalDays = (pickupAt: string, returnAt: string) =>
  Math.max(
    0,
    Math.ceil(
      (new Date(returnAt).getTime() - new Date(pickupAt).getTime()) / 86400000,
    ),
  )

type Store = {
  state: DemoState
  currentUser?: User
  login: (
    email: string,
    password: string,
  ) => { ok: boolean, message: string, role?: Role }
  register: (
    input: Omit<User, "id" | "role" | "createdAt">,
  ) => { ok: boolean, message: string }
  logout: () => void
  reset: () => void
  updateProfile: (patch: Partial<User>) => void
  addVehicle: (input: Omit<Vehicle, "id" | "popularity" | "gallery">) => void
  updateVehicle: (id: string, patch: Partial<Vehicle>) => void
  deactivateVehicle: (id: string) => { ok: boolean, message: string }
  isAvailable: (
    vehicleId: string,
    pickupAt: string,
    returnAt: string,
    ignoreId?: string,
  ) => boolean
  createBooking: (
    input: Omit<Booking, "id" | "reference" | "createdAt" | "status" | "paymentStatus">,
  ) => Booking
  updateBookingStatus: (
    id: string,
    status: BookingStatus,
    note?: string,
  ) => { ok: boolean, message: string }
  submitPayment: (
    bookingId: string,
    method: string,
  ) => { ok: boolean, message: string }
  verifyPayment: (paymentId: string, approve: boolean) => void
  recordPickup: (
    bookingId: string,
    condition: string,
  ) => { ok: boolean, message: string }
  recordReturn: (
    bookingId: string,
    condition: string,
  ) => { ok: boolean, message: string }
  markNotificationsRead: () => void
}

const DemoContext = createContext<Store | null>(null)

const allowedTransitions: Record<BookingStatus, BookingStatus[]> = {
  "Menunggu Konfirmasi": ["Dikonfirmasi", "Ditolak", "Dibatalkan"],
  Dikonfirmasi: ["Dibatalkan", "Sedang Disewa"],
  Ditolak: [],
  Dibatalkan: [],
  "Sedang Disewa": ["Selesai"],
  Selesai: [],
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : buildSeed()
    } catch {
      return buildSeed()
    }
  })
  useEffect(
    () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state)),
    [state],
  )
  const currentUser = state.users.find(
    (user) => user.id === state.sessionUserId,
  )
  const notify = (
    data: DemoState,
    userId: string,
    title: string,
    message: string,
  ) => ({
    ...data,
    notifications: [
      {
        id: uid("notif"),
        userId,
        title,
        message,
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...data.notifications,
    ],
  })
  const store = useMemo<Store>(
    () => ({
      state,
      currentUser,
      login: (email, password) => {
        const user = state.users.find(
          (item) =>
            item.email.toLowerCase() === email.toLowerCase() &&
            item.password === password,
        )
        if (!user)
          return { ok: false, message: "Email atau kata sandi tidak sesuai." }
        setState((prev) => ({ ...prev, sessionUserId: user.id }))
        return { ok: true, message: "Login berhasil.", role: user.role }
      },
      register: (input) => {
        if (
          state.users.some(
            (user) => user.email.toLowerCase() === input.email.toLowerCase(),
          )
        )
          return { ok: false, message: "Email sudah terdaftar." }
        if (input.password.length < 8)
          return { ok: false, message: "Kata sandi minimal 8 karakter." }
        const user: User = {
          ...input,
          id: uid("usr"),
          role: "customer",
          createdAt: new Date().toISOString(),
        }
        setState((prev) => ({
          ...prev,
          users: [...prev.users, user],
          sessionUserId: user.id,
        }))
        return { ok: true, message: "Pendaftaran berhasil.", role: "customer" }
      },
      logout: () => setState((prev) => ({ ...prev, sessionUserId: null })),
      reset: () => setState(buildSeed()),
      updateProfile: (patch) =>
        setState((prev) => ({
          ...prev,
          users: prev.users.map((user) =>
            user.id === prev.sessionUserId
              ? { ...user, ...patch, id: user.id, role: user.role }
              : user,
          ),
        })),
      addVehicle: (input) =>
        setState((prev) => ({
          ...prev,
          vehicles: [
            ...prev.vehicles,
            {
              ...input,
              id: uid("veh"),
              popularity: 50,
              gallery: [input.image, input.image, input.image],
            },
          ],
        })),
      updateVehicle: (id, patch) =>
        setState((prev) => ({
          ...prev,
          vehicles: prev.vehicles.map((vehicle) =>
            vehicle.id === id ? { ...vehicle, ...patch, id } : vehicle,
          ),
        })),
      deactivateVehicle: (id) => {
        const hasHistory = state.bookings.some(
          (booking) => booking.vehicleId === id,
        )
        setState((prev) => ({
          ...prev,
          vehicles: prev.vehicles.map((vehicle) =>
            vehicle.id === id ? { ...vehicle, active: false } : vehicle,
          ),
        }))
        return {
          ok: true,
          message: hasHistory
            ? "Mobil dinonaktifkan agar riwayat penyewaan tetap utuh."
            : "Mobil berhasil dinonaktifkan.",
        }
      },
      isAvailable: (vehicleId, pickupAt, returnAt, ignoreId) => {
        const vehicle = state.vehicles.find((item) => item.id === vehicleId)
        if (
          !vehicle?.active ||
          !pickupAt ||
          !returnAt ||
          new Date(returnAt) <= new Date(pickupAt)
        )
          return false
        return !state.bookings.some(
          (booking) =>
            booking.vehicleId === vehicleId &&
            booking.id !== ignoreId &&
            ["Dikonfirmasi", "Sedang Disewa"].includes(booking.status) &&
            new Date(pickupAt) < new Date(booking.returnAt) &&
            new Date(returnAt) > new Date(booking.pickupAt),
        )
      },
      createBooking: (input) => {
        const booking: Booking = {
          ...input,
          id: uid("book"),
          reference: `FYR-${new Date().getFullYear()}-${Math.random().toString().slice(2, 8)}`,
          status: "Menunggu Konfirmasi",
          paymentStatus: "Belum Dibayar",
          createdAt: new Date().toISOString(),
        }
        setState((prev) =>
          notify(
            { ...prev, bookings: [booking, ...prev.bookings] },
            booking.userId,
            "Pemesanan berhasil dibuat",
            `${booking.reference} sedang menunggu konfirmasi admin.`,
          ),
        )
        return booking
      },
      updateBookingStatus: (id, status, note) => {
        const booking = state.bookings.find((item) => item.id === id)
        if (!booking)
          return { ok: false, message: "Pemesanan tidak ditemukan." }
        if (!allowedTransitions[booking.status].includes(status))
          return {
            ok: false,
            message: `Status ${booking.status} tidak dapat diubah menjadi ${status}.`,
          }
        if (
          status === "Dikonfirmasi" &&
          !store.isAvailable(
            booking.vehicleId,
            booking.pickupAt,
            booking.returnAt,
            booking.id,
          )
        )
          return {
            ok: false,
            message: "Jadwal kendaraan bertabrakan dengan booking lain.",
          }
        setState((prev) => {
          const next = {
            ...prev,
            bookings: prev.bookings.map((item) =>
              item.id === id ? { ...item, status, note } : item,
            ),
          }
          return notify(
            next,
            booking.userId,
            `Status ${booking.reference} diperbarui`,
            `Status pemesanan kini: ${status}.`,
          )
        })
        return {
          ok: true,
          message: `Status berhasil diubah menjadi ${status}.`,
        }
      },
      submitPayment: (bookingId, method) => {
        const booking = state.bookings.find((item) => item.id === bookingId)
        if (!booking || booking.status !== "Dikonfirmasi")
          return {
            ok: false,
            message:
              "Pembayaran hanya dapat diajukan untuk booking yang dikonfirmasi.",
          }
        if (
          state.payments.some(
            (payment) =>
              payment.bookingId === bookingId &&
              payment.status === "Menunggu Verifikasi",
          )
        )
          return { ok: false, message: "Bukti pembayaran sedang diverifikasi." }
        const payment: Payment = {
          id: uid("pay"),
          bookingId,
          amount: booking.total,
          method,
          status: "Menunggu Verifikasi",
          reference: `PAY-${Math.random().toString().slice(2, 9)}`,
          submittedAt: new Date().toISOString(),
        }
        setState((prev) => ({
          ...prev,
          payments: [payment, ...prev.payments],
          bookings: prev.bookings.map((item) =>
            item.id === bookingId
              ? { ...item, paymentStatus: "Menunggu Verifikasi" }
              : item,
          ),
        }))
        return {
          ok: true,
          message: "Bukti pembayaran tercatat dan menunggu verifikasi admin.",
        }
      },
      verifyPayment: (paymentId, approve) =>
        setState((prev) => {
          const payment = prev.payments.find((item) => item.id === paymentId)
          if (!payment) return prev
          const status: PaymentStatus = approve ? "Lunas" : "Ditolak"
          const booking = prev.bookings.find(
            (item) => item.id === payment.bookingId,
          )
          const next = {
            ...prev,
            payments: prev.payments.map((item) =>
              item.id === paymentId
                ? { ...item, status, verifiedAt: new Date().toISOString() }
                : item,
            ),
            bookings: prev.bookings.map((item) =>
              item.id === payment.bookingId
                ? { ...item, paymentStatus: status }
                : item,
            ),
          }
          return booking
            ? notify(
                next,
                booking.userId,
                "Pembayaran diperbarui",
                `Pembayaran ${payment.reference}: ${status}.`,
              )
            : next
        }),
      recordPickup: (bookingId, condition) => {
        const booking = state.bookings.find((item) => item.id === bookingId)
        if (
          !booking ||
          booking.status !== "Dikonfirmasi" ||
          booking.paymentStatus !== "Lunas"
        )
          return {
            ok: false,
            message:
              "Pengambilan memerlukan booking terkonfirmasi dan pembayaran lunas.",
          }
        setState((prev) => ({
          ...prev,
          rentals: [
            {
              id: uid("rent"),
              bookingId,
              pickupAt: new Date().toISOString(),
              pickupCondition: condition,
            },
            ...prev.rentals,
          ],
          bookings: prev.bookings.map((item) =>
            item.id === bookingId ? { ...item, status: "Sedang Disewa" } : item,
          ),
        }))
        return { ok: true, message: "Serah-terima kendaraan berhasil dicatat." }
      },
      recordReturn: (bookingId, condition) => {
        const booking = state.bookings.find((item) => item.id === bookingId)
        if (!booking || booking.status !== "Sedang Disewa")
          return {
            ok: false,
            message: "Hanya kendaraan yang sedang disewa dapat dikembalikan.",
          }
        setState((prev) => ({
          ...prev,
          rentals: prev.rentals.map((item) =>
            item.bookingId === bookingId
              ? {
                  ...item,
                  returnAt: new Date().toISOString(),
                  returnCondition: condition,
                }
              : item,
          ),
          bookings: prev.bookings.map((item) =>
            item.id === bookingId ? { ...item, status: "Selesai" } : item,
          ),
        }))
        return { ok: true, message: "Pengembalian selesai dan rental ditutup." }
      },
      markNotificationsRead: () =>
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((item) =>
            item.userId === prev.sessionUserId ? { ...item, read: true } : item,
          ),
        })),
    }),
    [state, currentUser],
  )
  return <DemoContext.Provider value={store}>{children}</DemoContext.Provider>
}

export const useDemo = () => {
  const context = useContext(DemoContext)
  if (!context) throw new Error("useDemo harus digunakan dalam DemoProvider")
  return context
}
