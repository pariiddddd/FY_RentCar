import { useEffect, useMemo, useState } from "react"
import {
  Booking,
  BookingStatus,
  DemoProvider,
  User,
  Vehicle,
  formatDate,
  rentalDays,
  rupiah,
  useDemo,
} from "./store"

type IconName = "arrow" | "calendar" | "car" | "chart" | "check" | "chevron" | "clock" | "dashboard" | "edit" | "fuel" | "location" | "menu" | "search" | "seat" | "settings" | "shield" | "star" | "trash" | "user" | "wallet" | "x"

const today = new Date().toISOString().slice(0, 10)
const futureDate = (offset: number) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

function route(path: string) {
  window.location.hash = path
}

function scrollHome(id: string) {
  route("/")
  setTimeout(() => document.getElementById(id)?.scrollIntoView(), 30)
}

function Icon({ name, size = 20 }: { name: IconName, size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    car: (
      <>
        <path d="M5 17h14l1-5-3-5H7l-3 5 1 5Z" />
        <path d="M7 17v2M17 17v2M4 12h16M8 14h.01M16 14h.01" />
      </>
    ),
    chart: <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    edit: (
      <>
        <path d="m4 20 4-1 11-11-3-3L5 16l-1 4Z" />
        <path d="m14 7 3 3" />
      </>
    ),
    fuel: <path d="M5 21V4h10v17M3 21h14M7 8h6M15 7h2l3 3v7a2 2 0 0 0 2 2" />,
    location: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    seat: (
      <>
        <path d="M7 6v7h9a3 3 0 0 1 3 3v3M5 19v-4M4 12h2M10 9h5a2 2 0 0 1 2 2v2" />
        <circle cx="7" cy="4" r="2" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19 13.5v-3l-2-.7-.7-1.7.9-1.9-2.1-2.1-1.9.9-1.7-.7L10.5 2h-3l-.7 2-1.7.7-1.9-.9-2.1 2.1.9 1.9-.7 1.7L0 10.5v3l2 .7.7 1.7-.9 1.9 2.1 2.1 1.9-.9 1.7.7.7 2.3h3l.7-2 1.7-.7 1.9.9 2.1-2.1-.9-1.9.7-1.7 1.6-1Z" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-5" />
      </>
    ),
    star: (
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    ),
    trash: <path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    wallet: (
      <path d="M4 6h14a2 2 0 0 1 2 2v10H4a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3h12M15 11h7v4h-7a2 2 0 0 1 0-4Z" />
    ),
    x: <path d="m6 6 12 12M18 6 6 18" />,
  }
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function Button({
  children,
  variant = "primary",
  icon,
  onClick,
  type = "button",
  className = "",
  disabled = false,
}: {
  children: React.ReactNode
  variant?: "primary" | "secondary" | "ghost" | "danger"
  icon?: IconName
  onClick?: () => void
  type?: "button" | "submit"
  className?: string
  disabled?: boolean
}) {
  return (
    <button
      className={`btn btn-${variant} ${className}`}
      onClick={onClick}
      type={type}
      disabled={disabled}
    >
      {children}
      {icon && <Icon name={icon} size={18} />}
    </button>
  )
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <button
      className={`logo ${light ? "logo-light" : ""}`}
      onClick={() => route("/")}
      aria-label="Beranda FY Rent Car"
    >
      <span>
        <Icon name="car" />
      </span>
      <strong>FY</strong> Rent Car
    </button>
  )
}

function Toast({ text, onClose }: { text: string, onClose: () => void }) {
  if (!text) return null
  return (
    <div className="toast">
      <Icon name="check" />
      {text}
      <button onClick={onClose} aria-label="Tutup notifikasi">
        <Icon name="x" />
      </button>
    </div>
  )
}

function Header() {
  const { currentUser } = useDemo()
  const [open, setOpen] = useState(false)
  const goSection = (id: string) => {
    route("/")
    setTimeout(() => document.getElementById(id)?.scrollIntoView(), 30)
    setOpen(false)
  }
  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Logo />
        <nav className={open ? "nav-links open" : "nav-links"}>
          <button onClick={() => route("/")}>Beranda</button>
          <button onClick={() => route("/catalog")}>Daftar Mobil</button>
          <button onClick={() => goSection("cara-sewa")}>Cara Sewa</button>
          <button onClick={() => goSection("tentang")}>Tentang Kami</button>
          <button onClick={() => goSection("kontak")}>Kontak</button>
          {currentUser && (
            <button
              className="mobile-account-link"
              onClick={() =>
                route(
                  currentUser.role === "admin"
                    ? "/admin/overview"
                    : "/account/overview",
                )
              }
            >
              Area {currentUser.role === "admin" ? "Admin" : "Pelanggan"}
            </button>
          )}
        </nav>
        <div className="nav-actions">
          {currentUser ? (
            <Button
              onClick={() =>
                route(
                  currentUser.role === "admin"
                    ? "/admin/overview"
                    : "/account/overview",
                )
              }
            >
              <Icon name="user" size={16} /> {currentUser.name.split(" ")[0]}
            </Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => route("/login")}>
                Masuk
              </Button>
              <Button onClick={() => route("/register")}>Daftar</Button>
            </>
          )}
        </div>
        <button
          className="menu-btn"
          onClick={() => setOpen(!open)}
          aria-label="Buka menu"
        >
          <Icon name={open ? "x" : "menu"} />
        </button>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer id="kontak">
      <div className="container footer-grid">
        <div>
          <Logo light />
          <p>
            Solusi rental mobil tepercaya untuk perjalanan bisnis, keluarga, dan
            liburanmu.
          </p>
          <span className="socials">Instagram · LinkedIn · Facebook</span>
        </div>
        <div>
          <h4>Perusahaan</h4>
          <button onClick={() => scrollHome("tentang")}>Tentang Kami</button>
          <button
            onClick={() => alert("Lowongan belum tersedia pada versi demo.")}
          >
            Karier
          </button>
          <button
            onClick={() => document.getElementById("kontak")?.scrollIntoView()}
          >
            Hubungi Kami
          </button>
        </div>
        <div>
          <h4>Layanan</h4>
          <button onClick={() => route("/catalog")}>Daftar Mobil</button>
          <button onClick={() => scrollHome("cara-sewa")}>Cara Sewa</button>
          <button
            onClick={() =>
              alert("Syarat lengkap ditampilkan sebelum booking dikirim.")
            }
          >
            Syarat & Ketentuan
          </button>
        </div>
        <div>
          <h4>Hubungi kami</h4>
          <p>
            Lubuk Buaya
            <br />
            Padang, Sumatera Barat
          </p>
          <p>
            +62 21 5088 2026
            <br />
            halo@fyrentcar.id
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 FY Rent Car. Seluruh hak dilindungi.</span>
        <span>Prototype frontend — tidak ada transaksi nyata.</span>
      </div>
    </footer>
  )
}

function SectionTitle({
  eyebrow,
  title,
  text,
}: {
  eyebrow?: string
  title: string
  text?: string
}) {
  return (
    <div className="section-title">
      {eyebrow && <span>{eyebrow}</span>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  )
}

function SearchPanel() {
  const [start, setStart] = useState(futureDate(2))
  const [end, setEnd] = useState(futureDate(5))
  const [category, setCategory] = useState("Semua")
  const submit = () =>
    route(
      `/catalog?start=${start}&end=${end}&category=${encodeURIComponent(category)}`,
    )
  return (
    <div className="search-panel">
      <label>
        <span>
          <Icon name="location" size={17} /> Lokasi penjemputan
        </span>
        <select>
          <option>Jakarta Selatan</option>
          <option>Jakarta Pusat</option>
        </select>
      </label>
      <label>
        <span>
          <Icon name="calendar" size={17} /> Mulai sewa
        </span>
        <input
          type="date"
          min={today}
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />
      </label>
      <label>
        <span>
          <Icon name="calendar" size={17} /> Pengembalian
        </span>
        <input
          type="date"
          min={start}
          value={end}
          onChange={(e) => setEnd(e.target.value)}
        />
      </label>
      <label>
        <span>
          <Icon name="car" size={17} /> Jenis mobil
        </span>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>Semua</option>
          <option>MPV</option>
          <option>SUV</option>
          <option>Hatchback</option>
        </select>
      </label>
      <Button onClick={submit}>
        <Icon name="search" size={18} /> Cari Mobil
      </Button>
    </div>
  )
}

function CarCard({
  vehicle,
  start,
  end,
}: {
  vehicle: Vehicle
  start?: string
  end?: string
}) {
  const { isAvailable } = useDemo()
  const pickup = `${start || futureDate(2)}T09:00`
  const back = `${end || futureDate(5)}T09:00`
  const available = isAvailable(vehicle.id, pickup, back)
  return (
    <article className="car-card">
      <div className="car-image">
        <img src={vehicle.image} alt={`${vehicle.brand} ${vehicle.model}`} />
        <span className={`availability ${available ? "" : "unavailable"}`}>
          <i /> {available ? "Tersedia" : "Tidak tersedia"}
        </span>
      </div>
      <div className="car-body">
        <div className="car-heading">
          <div>
            <small>{vehicle.category}</small>
            <h3>
              {vehicle.brand} {vehicle.model}
            </h3>
          </div>
          <span className="rating">
            <Icon name="star" size={14} /> 4.9
          </span>
        </div>
        <div className="specs">
          <span>
            <Icon name="settings" size={16} />
            {vehicle.transmission}
          </span>
          <span>
            <Icon name="seat" size={16} />
            {vehicle.seats} Kursi
          </span>
          <span>
            <Icon name="fuel" size={16} />
            {vehicle.fuel}
          </span>
        </div>
        <div className="card-foot">
          <div>
            <small>Mulai dari</small>
            <strong>
              {rupiah(vehicle.price)} <em>/hari</em>
            </strong>
          </div>
          <Button
            variant="secondary"
            onClick={() =>
              route(
                `/vehicle/${vehicle.id}?start=${start || ""}&end=${end || ""}`,
              )
            }
          >
            Lihat Detail
          </Button>
        </div>
      </div>
    </article>
  )
}

function Home() {
  const { state } = useDemo()
  const active = state.vehicles.filter((vehicle) => vehicle.active)
  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="eyebrow-pill">
                <Icon name="star" size={15} /> Rental mobil tepercaya di Padang
              </div>
              <h1>
                Temukan Mobil yang Tepat untuk <em>Perjalananmu</em>
              </h1>
              <p>
                Sewa mobil dengan mudah, cepat, dan nyaman bersama FY Rent Car.
                Armada terbaik untuk setiap rencana perjalananmu.
              </p>
              <div className="hero-actions">
                <Button onClick={() => route("/catalog")} icon="arrow">
                  Cari Mobil
                </Button>
                <Button variant="secondary" onClick={() => route("/catalog")}>
                  Lihat Daftar Mobil
                </Button>
              </div>
              <div className="trust-row">
                <span>
                  <b>4.9</b>
                  <small>Rating pelanggan</small>
                </span>
                <i />
                <span>
                  <b>{active.length}+</b>
                  <small>Armada demo</small>
                </span>
                <i />
                <span>
                  <b>24/7</b>
                  <small>Dukungan bantuan</small>
                </span>
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-orbit" />
              <img src={active[0]?.image} alt="Mobil premium FY Rent Car" />
              <div className="floating-card">
                <span>
                  <Icon name="shield" />
                </span>
                <div>
                  <strong>Perjalanan aman</strong>
                  <small>Armada rutin diperiksa</small>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="search-float container">
          <SearchPanel />
        </section>
        <section className="section container">
          <div className="title-row">
            <SectionTitle
              eyebrow="ARMADA PILIHAN"
              title="Mobil favorit untuk perjalananmu"
              text="Temukan kendaraan nyaman dengan kondisi prima dan harga transparan."
            />
            <Button
              variant="ghost"
              onClick={() => route("/catalog")}
              icon="arrow"
            >
              Lihat Semua Mobil
            </Button>
          </div>
          <div className="car-grid">
            {active.slice(0, 3).map((vehicle) => (
              <CarCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        </section>
        <section className="why-section" id="tentang">
          <div className="container">
            <SectionTitle
              eyebrow="KENAPA FY RENT CAR?"
              title="Lebih dari sekadar sewa mobil"
              text="Kami memastikan setiap perjalanan terasa aman, praktis, dan menyenangkan."
            />
            <div className="benefit-grid">
              {[
                [
                  "car",
                  "Pilihan Mobil Beragam",
                  "Beragam kategori mobil untuk bisnis, keluarga, atau liburan.",
                ],
                [
                  "wallet",
                  "Harga Transparan",
                  "Tanpa biaya tersembunyi. Bayar sesuai rincian yang tertera.",
                ],
                [
                  "calendar",
                  "Pemesanan Mudah",
                  "Pilih mobil dan jadwal sewa hanya dalam beberapa langkah.",
                ],
                [
                  "shield",
                  "Layanan Terpercaya",
                  "Armada terawat dan tim siap membantu kapan pun dibutuhkan.",
                ],
              ].map(([icon, title, text]) => (
                <article className="benefit-card" key={title}>
                  <span>
                    <Icon name={icon as IconName} />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section container process" id="cara-sewa">
          <SectionTitle
            eyebrow="CARA SEWA"
            title="Empat langkah, langsung jalan"
          />
          <div className="steps">
            {[
              "Pilih mobil",
              "Tentukan jadwal",
              "Lengkapi data",
              "Pantau konfirmasi",
            ].map((step, i) => (
              <div className="step" key={step}>
                <b>0{i + 1}</b>
                <span>{step}</span>
                {i < 3 && <i />}
              </div>
            ))}
          </div>
        </section>
        <section className="testimonial">
          <div className="container testimonial-grid">
            <div>
              <SectionTitle
                eyebrow="CERITA PELANGGAN"
                title="Dipercaya untuk berbagai perjalanan"
              />
              <blockquote>
                “Proses sewanya cepat dan mobilnya sangat bersih. Semua status
                juga mudah dipantau.”
              </blockquote>
              <div className="reviewer">
                <div className="avatar">AR</div>
                <div>
                  <strong>Andi Ramadhan</strong>
                  <small>Pelanggan terverifikasi</small>
                </div>
                <span>★★★★★</span>
              </div>
            </div>
            <div className="faq-mini">
              <h3>Pertanyaan populer</h3>
              {[
                "Apa saja syarat untuk menyewa mobil?",
                "Apakah bisa sewa mobil tanpa sopir?",
                "Bagaimana cara memperpanjang masa sewa?",
              ].map((q, i) => (
                <details key={q} open={i === 0}>
                  <summary>
                    {q}
                    <span>+</span>
                  </summary>
                  <p>
                    {i === 0
                      ? "Siapkan KTP, SIM A aktif, dan dokumen pendukung sesuai proses verifikasi."
                      : "Hubungi tim kami agar ketersediaan dan perubahan jadwal dapat diperiksa."}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

function Catalog({ queryString }: { queryString: URLSearchParams }) {
  const { state, isAvailable } = useDemo()
  const initialCategory = queryString.get("category") || "Semua"
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState(initialCategory)
  const [maxPrice, setMaxPrice] = useState(900000)
  const [transmission, setTransmission] = useState("Semua")
  const [seats, setSeats] = useState(0)
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [sort, setSort] = useState("popular")
  const start = queryString.get("start") || futureDate(2)
  const end = queryString.get("end") || futureDate(5)
  const reset = () => {
    setQuery("")
    setCategory("Semua")
    setMaxPrice(900000)
    setTransmission("Semua")
    setSeats(0)
    setOnlyAvailable(false)
    setSort("popular")
  }
  const visible = useMemo(
    () =>
      state.vehicles
        .filter((vehicle) => vehicle.active)
        .filter((vehicle) =>
          `${vehicle.brand} ${vehicle.model}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .filter(
          (vehicle) =>
            category === "Semua" || vehicle.category.includes(category),
        )
        .filter((vehicle) => vehicle.price <= maxPrice)
        .filter(
          (vehicle) =>
            transmission === "Semua" || vehicle.transmission === transmission,
        )
        .filter((vehicle) => !seats || vehicle.seats === seats)
        .filter(
          (vehicle) =>
            !onlyAvailable ||
            isAvailable(vehicle.id, `${start}T09:00`, `${end}T09:00`),
        )
        .sort((a, b) =>
          sort === "low"
            ? a.price - b.price
            : sort === "high"
              ? b.price - a.price
              : b.popularity - a.popularity,
        ),
    [
      state.vehicles,
      query,
      category,
      maxPrice,
      transmission,
      seats,
      onlyAvailable,
      sort,
      start,
      end,
      isAvailable,
    ],
  )
  return (
    <>
      <Header />
      <main className="page-main">
        <div className="container">
          <div className="breadcrumb">
            <button onClick={() => route("/")}>Beranda</button>
            <Icon name="chevron" size={15} />
            <span>Daftar Mobil</span>
          </div>
          <div className="catalog-head">
            <div>
              <h1>Temukan mobil terbaikmu</h1>
              <p>
                Ketersediaan dihitung untuk {formatDate(`${start}T00:00`)}–
                {formatDate(`${end}T00:00`)}.
              </p>
            </div>
            <span>
              <b>{visible.length}</b> mobil ditemukan
            </span>
          </div>
          <div className="catalog-layout">
            <aside className="filters">
              <div className="filter-title">
                <h3>Filter Pencarian</h3>
                <button onClick={reset}>Reset</button>
              </div>
              <label className="search-input">
                <Icon name="search" size={18} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari merek atau model..."
                />
              </label>
              <fieldset>
                <legend>Jenis Mobil</legend>
                {["Semua", "MPV", "SUV", "Hatchback"].map((item) => (
                  <label className="radio" key={item}>
                    <input
                      type="radio"
                      checked={category === item}
                      onChange={() => setCategory(item)}
                    />
                    <span />
                    {item}
                  </label>
                ))}
              </fieldset>
              <fieldset>
                <legend>Harga maksimum: {rupiah(maxPrice)}</legend>
                <input
                  type="range"
                  min="300000"
                  max="900000"
                  step="50000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                />
              </fieldset>
              <fieldset>
                <legend>Transmisi</legend>
                <select
                  className="filter-select"
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                >
                  <option>Semua</option>
                  <option>Otomatis</option>
                  <option>Manual</option>
                </select>
              </fieldset>
              <fieldset>
                <legend>Kapasitas</legend>
                <div className="capacity">
                  {[0, 5, 7].map((n) => (
                    <button
                      className={seats === n ? "active" : ""}
                      onClick={() => setSeats(n)}
                      key={n}
                    >
                      {n || "Semua"}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="check">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                />
                <span>
                  <Icon name="check" size={13} />
                </span>
                Hanya yang tersedia
              </label>
            </aside>
            <section className="results">
              <div className="result-toolbar">
                <p>
                  Menampilkan <b>{visible.length} kendaraan</b>
                </p>
                <label>
                  Urutkan:{" "}
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option value="popular">Paling populer</option>
                    <option value="low">Harga terendah</option>
                    <option value="high">Harga tertinggi</option>
                  </select>
                </label>
              </div>
              {visible.length ? (
                <div className="car-grid catalog-grid">
                  {visible.map((vehicle) => (
                    <CarCard
                      key={vehicle.id}
                      vehicle={vehicle}
                      start={start}
                      end={end}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty">
                  <span>
                    <Icon name="car" size={34} />
                  </span>
                  <h3>Mobil tidak ditemukan</h3>
                  <p>Coba ubah pencarian atau filter yang dipilih.</p>
                  <Button onClick={reset}>Atur Ulang Filter</Button>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

function VehicleDetail({
  id,
  queryString,
}: {
  id: string
  queryString: URLSearchParams
}) {
  const { state, isAvailable } = useDemo()
  const vehicle = state.vehicles.find((item) => item.id === id)
  const [start, setStart] = useState(queryString.get("start") || futureDate(2))
  const [end, setEnd] = useState(queryString.get("end") || futureDate(5))
  const [selectedImage, setSelectedImage] = useState(vehicle?.image || "")
  const pickupAt = `${start}T09:00`
  const returnAt = `${end}T09:00`
  const days = rentalDays(pickupAt, returnAt)
  const available = vehicle
    ? isAvailable(vehicle.id, pickupAt, returnAt)
    : false
  if (!vehicle) return <NotFound />
  return (
    <>
      <Header />
      <main className="page-main">
        <div className="container">
          <div className="breadcrumb">
            <button onClick={() => route("/")}>Beranda</button>
            <Icon name="chevron" size={15} />
            <button onClick={() => route("/catalog")}>Daftar Mobil</button>
            <Icon name="chevron" size={15} />
            <span>
              {vehicle.brand} {vehicle.model}
            </span>
          </div>
          <div className="detail-layout">
            <section>
              <div className="gallery">
                <img
                  className="main-photo"
                  src={selectedImage}
                  alt={`${vehicle.brand} ${vehicle.model}`}
                />
                <div className="thumbs">
                  {vehicle.gallery.map((image, i) => (
                    <button
                      className={selectedImage === image ? "active" : ""}
                      key={`${image}-${i}`}
                      onClick={() => setSelectedImage(image)}
                    >
                      <img src={image} alt={`Tampilan ${i + 1}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="detail-copy">
                <span
                  className={`availability ${available ? "" : "unavailable"}`}
                >
                  <i />{" "}
                  {available ? "Tersedia" : "Tidak tersedia pada jadwal ini"}
                </span>
                <small>{vehicle.category.toUpperCase()}</small>
                <h1>
                  {vehicle.brand} {vehicle.model}
                </h1>
                <div className="detail-rating">
                  <span>★★★★★</span>
                  <b>4.9</b>
                  <small>(48 ulasan)</small>
                </div>
                <div className="spec-grid">
                  {[
                    ["settings", "Transmisi", vehicle.transmission],
                    ["fuel", "Bahan bakar", vehicle.fuel],
                    ["seat", "Kapasitas", `${vehicle.seats} Kursi`],
                    ["car", "Tahun", String(vehicle.year)],
                  ].map(([icon, label, value]) => (
                    <div key={label}>
                      <span>
                        <Icon name={icon as IconName} />
                      </span>
                      <small>{label}</small>
                      <b>{value}</b>
                    </div>
                  ))}
                </div>
                <h3>Tentang kendaraan</h3>
                <p>{vehicle.description}</p>
                <h3>Termasuk dalam penyewaan</h3>
                <div className="included">
                  <span>
                    <Icon name="check" /> Asuransi kendaraan
                  </span>
                  <span>
                    <Icon name="check" /> Servis & perawatan
                  </span>
                  <span>
                    <Icon name="check" /> Bantuan darurat 24 jam
                  </span>
                  <span>
                    <Icon name="check" /> Batas 250 km/hari
                  </span>
                </div>
              </div>
            </section>
            <aside className="booking-card">
              <div className="price-head">
                <div>
                  <small>Harga sewa</small>
                  <strong>
                    {rupiah(vehicle.price)} <em>/ hari</em>
                  </strong>
                </div>
                <span>
                  <Icon name="shield" /> Harga transparan
                </span>
              </div>
              <div className="date-pair">
                <label>
                  <span>Tanggal mulai</span>
                  <input
                    type="date"
                    min={today}
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                  />
                </label>
                <label>
                  <span>Tanggal kembali</span>
                  <input
                    type="date"
                    min={start}
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                  />
                </label>
              </div>
              <div className="cost">
                <div>
                  <span>
                    {rupiah(vehicle.price)} × {days} hari
                  </span>
                  <b>{rupiah(days * vehicle.price)}</b>
                </div>
                <div>
                  <span>Biaya layanan</span>
                  <b>Gratis</b>
                </div>
                <div className="cost-total">
                  <span>Total estimasi</span>
                  <b>{rupiah(days * vehicle.price)}</b>
                </div>
              </div>
              {days > 0 && available ? (
                <Button
                  className="full"
                  onClick={() =>
                    route(`/booking/${vehicle.id}?start=${start}&end=${end}`)
                  }
                  icon="arrow"
                >
                  Sewa Mobil Ini
                </Button>
              ) : (
                <div className="form-error">
                  {days < 1
                    ? "Tanggal kembali harus setelah tanggal mulai."
                    : "Mobil sudah dipesan pada periode ini."}
                </div>
              )}
              <p className="safe-note">
                <Icon name="shield" size={16} /> Belum ada pembayaran pada tahap
                ini
              </p>
            </aside>
          </div>
        </div>
      </main>
    </>
  )
}

function Auth({
  registerMode = false,
  queryString,
}: {
  registerMode?: boolean
  queryString: URLSearchParams
}) {
  const { login, register, currentUser } = useDemo()
  const [mode, setMode] = useState(registerMode)
  const [error, setError] = useState("")
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    if (currentUser)
      route(
        currentUser.role === "admin"
          ? "/admin/overview"
          : queryString.get("next") || "/account/overview",
      )
  }, [currentUser])
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setLoading(true)
    const data = new FormData(event.currentTarget)
    if (mode) {
      if (data.get("password") !== data.get("confirm")) {
        setError("Konfirmasi kata sandi tidak sama.")
        setLoading(false)
        return
      }
      const result = register({
        name: String(data.get("name")),
        email: String(data.get("email")),
        phone: String(data.get("phone")),
        address: String(data.get("address")),
        password: String(data.get("password")),
      })
      if (!result.ok) setError(result.message)
      else route("/account/overview")
    } else {
      const result = login(
        String(data.get("email")),
        String(data.get("password")),
      )
      if (!result.ok) setError(result.message)
      else
        route(
          result.role === "admin"
            ? "/admin/overview"
            : queryString.get("next") || "/account/overview",
        )
    }
    setLoading(false)
  }
  const demo = (role: "customer" | "admin") => {
    const result = login(
      role === "admin" ? "admin@fyrentcar.id" : "pelanggan@fyrentcar.id",
      role === "admin" ? "Admin123!" : "Demo123!",
    )
    if (result.ok)
      route(
        role === "admin"
          ? "/admin/overview"
          : queryString.get("next") || "/account/overview",
      )
  }
  return (
    <main className="auth">
      <section className="auth-visual">
        <Logo light />
        <div>
          <span className="eyebrow-pill">Perjalanan dimulai di sini</span>
          <h1>Mobil terbaik untuk setiap cerita perjalanan.</h1>
          <p>
            Pesan kendaraan dengan proses sederhana, harga jelas, dan dukungan
            tepercaya.
          </p>
        </div>
        <small>Foto oleh Peter Miranda di Unsplash</small>
      </section>
      <section className="auth-form">
        <button className="auth-close" onClick={() => route("/")}>
          <Icon name="x" />
        </button>
        <form onSubmit={submit}>
          <span className="mobile-logo">
            <Logo />
          </span>
          <small>AKSES DEMO</small>
          <h2>{mode ? "Buat akun FY Rent Car" : "Masuk ke akunmu"}</h2>
          <p>
            {mode
              ? "Data akun disimpan lokal pada browser ini."
              : "Gunakan akun demo atau data akun yang sudah didaftarkan."}
          </p>
          {mode && (
            <>
              <label>
                <span>Nama lengkap</span>
                <input name="name" required />
              </label>
              <label>
                <span>Nomor telepon</span>
                <input name="phone" required pattern="[0-9+ -]{9,}" />
              </label>
              <label>
                <span>Alamat lengkap</span>
                <input name="address" required />
              </label>
            </>
          )}
          <label>
            <span>Alamat email</span>
            <input name="email" type="email" required />
          </label>
          <label>
            <span>Kata sandi</span>
            <div className="password-row">
              <input
                name="password"
                type={show ? "text" : "password"}
                minLength={8}
                required
              />
              <button type="button" onClick={() => setShow(!show)}>
                {show ? "Sembunyikan" : "Lihat"}
              </button>
            </div>
          </label>
          {mode && (
            <label>
              <span>Konfirmasi kata sandi</span>
              <input
                name="confirm"
                type={show ? "text" : "password"}
                minLength={8}
                required
              />
            </label>
          )}
          {error && <div className="form-error">{error}</div>}
          <Button type="submit" className="full" disabled={loading}>
            {loading ? "Memproses..." : mode ? "Daftar Sekarang" : "Masuk"}
          </Button>
          {!mode && (
            <div className="demo-credentials">
              <b>Akun demo</b>
              <span>Pelanggan: pelanggan@fyrentcar.id / Demo123!</span>
              <span>Admin: admin@fyrentcar.id / Admin123!</span>
            </div>
          )}
          {!mode && (
            <div className="demo-buttons">
              <Button variant="secondary" onClick={() => demo("customer")}>
                Demo Pelanggan
              </Button>
              <Button variant="secondary" onClick={() => demo("admin")}>
                Demo Admin
              </Button>
            </div>
          )}
          <p className="switch-auth">
            {mode ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(!mode)
                setError("")
              }}
            >
              {mode ? "Masuk" : "Daftar sekarang"}
            </button>
          </p>
          <small className="mock-note">
            Autentikasi ini hanya simulasi localStorage dan tidak aman untuk
            produksi.
          </small>
        </form>
      </section>
    </main>
  )
}

function BookingFlow({
  vehicleId,
  queryString,
}: {
  vehicleId: string
  queryString: URLSearchParams
}) {
  const { state, currentUser, createBooking, isAvailable } = useDemo()
  const vehicle = state.vehicles.find((item) => item.id === vehicleId)
  const [step, setStep] = useState(1)
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [created, setCreated] = useState<Booking>()
  const [form, setForm] = useState({
    start: queryString.get("start") || futureDate(2),
    startTime: "09:00",
    end: queryString.get("end") || futureDate(5),
    endTime: "09:00",
    location: "Cabang Jakarta Selatan",
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    phone: currentUser?.phone || "",
    address: currentUser?.address || "",
    terms: false,
  })
  if (!vehicle || !currentUser) return <NotFound />
  const pickupAt = `${form.start}T${form.startTime}`
  const returnAt = `${form.end}T${form.endTime}`
  const days = rentalDays(pickupAt, returnAt)
  const total = days * vehicle.price
  const next = () => {
    setError("")
    if (
      step === 1 &&
      (days < 1 || !isAvailable(vehicle.id, pickupAt, returnAt))
    ) {
      setError(
        days < 1
          ? "Waktu pengembalian harus setelah penjemputan."
          : "Mobil tidak tersedia pada jadwal yang dipilih.",
      )
      return
    }
    if (
      step === 2 &&
      (!form.name || !form.email || !form.phone || !form.address)
    ) {
      setError("Lengkapi seluruh data penyewa.")
      return
    }
    if (step === 3 && !form.terms) {
      setError("Setujui syarat penyewaan sebelum mengirim booking.")
      return
    }
    if (step === 3) {
      setSubmitting(true)
      const booking = createBooking({
        userId: currentUser.id,
        vehicleId: vehicle.id,
        pickupAt,
        returnAt,
        location: form.location,
        days,
        dailyPrice: vehicle.price,
        serviceFee: 0,
        total,
        customerName: form.name,
        customerEmail: form.email,
        customerPhone: form.phone,
        address: form.address,
      })
      setCreated(booking)
      setSubmitting(false)
    }
    setStep(step + 1)
  }
  return (
    <>
      <Header />
      <main className="booking-page">
        <div className="container narrow">
          <button
            className="back-link"
            onClick={() => route(`/vehicle/${vehicle.id}`)}
          >
            ← Kembali ke detail mobil
          </button>
          <div className="booking-title">
            <span>PEMESANAN MOBIL</span>
            <h1>Selesaikan pemesananmu</h1>
            <p>Setiap perubahan akan masuk ke data demo bersama.</p>
          </div>
          <div className="progress">
            {["Pilih Jadwal", "Data Penyewa", "Ringkasan", "Konfirmasi"].map(
              (label, i) => (
                <div className={step >= i + 1 ? "active" : ""} key={label}>
                  <span>
                    {step > i + 1 ? <Icon name="check" size={15} /> : i + 1}
                  </span>
                  <small>{label}</small>
                </div>
              ),
            )}
          </div>
          <div className="booking-layout">
            <section className="form-card">
              {step === 1 && (
                <>
                  <h2>Atur jadwal sewa</h2>
                  <p>
                    Ketersediaan diperiksa terhadap booking terkonfirmasi dan
                    rental aktif.
                  </p>
                  <div className="form-grid">
                    <label>
                      <span>Tanggal penjemputan</span>
                      <input
                        type="date"
                        min={today}
                        value={form.start}
                        onChange={(e) =>
                          setForm({ ...form, start: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      <span>Waktu penjemputan</span>
                      <input
                        type="time"
                        value={form.startTime}
                        onChange={(e) =>
                          setForm({ ...form, startTime: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      <span>Tanggal pengembalian</span>
                      <input
                        type="date"
                        min={form.start}
                        value={form.end}
                        onChange={(e) =>
                          setForm({ ...form, end: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      <span>Waktu pengembalian</span>
                      <input
                        type="time"
                        value={form.endTime}
                        onChange={(e) =>
                          setForm({ ...form, endTime: e.target.value })
                        }
                      />
                    </label>
                    <label className="wide">
                      <span>Lokasi penjemputan</span>
                      <select
                        value={form.location}
                        onChange={(e) =>
                          setForm({ ...form, location: e.target.value })
                        }
                      >
                        <option>Cabang Jakarta Selatan</option>
                        <option>Cabang Jakarta Pusat</option>
                      </select>
                    </label>
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <h2>Data penyewa</h2>
                  <p>
                    Gunakan data identitas yang benar untuk simulasi verifikasi.
                  </p>
                  <div className="form-grid">
                    <label>
                      <span>Nama lengkap</span>
                      <input
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      <span>Nomor telepon</span>
                      <input
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                      />
                    </label>
                    <label className="wide">
                      <span>Alamat email</span>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                      />
                    </label>
                    <label className="wide">
                      <span>Alamat lengkap</span>
                      <textarea
                        value={form.address}
                        onChange={(e) =>
                          setForm({ ...form, address: e.target.value })
                        }
                      />
                    </label>
                    <label className="wide upload">
                      <span>Dokumen identitas</span>
                      <button
                        type="button"
                        onClick={() =>
                          alert(
                            "Pada prototype, dokumen tidak diunggah atau disimpan.",
                          )
                        }
                      >
                        <Icon name="arrow" /> Simulasikan pemilihan dokumen
                      </button>
                      <small>Tidak ada berkas pribadi yang disimpan.</small>
                    </label>
                  </div>
                </>
              )}
              {step === 3 && (
                <>
                  <h2>Ringkasan pesanan</h2>
                  <p>Periksa rincian sebelum membuat pemesanan.</p>
                  <div className="summary-list">
                    <div>
                      <span>Kendaraan</span>
                      <b>
                        {vehicle.brand} {vehicle.model}
                      </b>
                    </div>
                    <div>
                      <span>Periode</span>
                      <b>
                        {formatDate(pickupAt)}–{formatDate(returnAt)}
                      </b>
                    </div>
                    <div>
                      <span>Durasi</span>
                      <b>{days} hari</b>
                    </div>
                    <div>
                      <span>Tarif harian</span>
                      <b>{rupiah(vehicle.price)}</b>
                    </div>
                    <div>
                      <span>Biaya layanan</span>
                      <b>Rp0</b>
                    </div>
                    <div className="sum-total">
                      <span>Total estimasi</span>
                      <b>{rupiah(total)}</b>
                    </div>
                  </div>
                  <label className="terms">
                    <input
                      type="checkbox"
                      checked={form.terms}
                      onChange={(e) =>
                        setForm({ ...form, terms: e.target.checked })
                      }
                    />
                    <span>
                      <Icon name="check" size={13} />
                    </span>
                    Saya memahami dan menyetujui syarat penyewaan.
                  </label>
                </>
              )}
              {step === 4 && created && (
                <div className="success-state">
                  <span>
                    <Icon name="check" size={32} />
                  </span>
                  <small>REFERENSI PEMESANAN</small>
                  <h2>{created.reference}</h2>
                  <p>
                    Pemesanan tersimpan dan sedang menunggu konfirmasi admin.
                    Pembayaran belum dilakukan.
                  </p>
                  <div className="status-box">
                    <span>Status pemesanan</span>
                    <b>{created.status}</b>
                  </div>
                  <Button
                    className="full"
                    onClick={() =>
                      route(`/account/bookings?detail=${created.id}`)
                    }
                  >
                    Lihat Detail Pemesanan
                  </Button>
                </div>
              )}
              {error && <div className="form-error">{error}</div>}
              {step < 4 && (
                <div className="form-actions">
                  {step > 1 ? (
                    <Button variant="ghost" onClick={() => setStep(step - 1)}>
                      Kembali
                    </Button>
                  ) : (
                    <span />
                  )}
                  <Button onClick={next} disabled={submitting} icon="arrow">
                    {submitting
                      ? "Menyimpan..."
                      : step === 3
                        ? "Buat Pemesanan"
                        : "Lanjutkan"}
                  </Button>
                </div>
              )}
            </section>
            <aside className="mini-summary">
              <h3>Ringkasan kendaraan</h3>
              <div className="summary-car">
                <img src={vehicle.image} alt="" />
                <div>
                  <small>{vehicle.category}</small>
                  <b>
                    {vehicle.brand} {vehicle.model}
                  </b>
                  <span>
                    {vehicle.transmission} · {vehicle.seats} Kursi
                  </span>
                </div>
              </div>
              <div className="summary-list">
                <div>
                  <span>Durasi sewa</span>
                  <b>{days} hari</b>
                </div>
                <div>
                  <span>Harga per hari</span>
                  <b>{rupiah(vehicle.price)}</b>
                </div>
                <div className="sum-total">
                  <span>Total estimasi</span>
                  <b>{rupiah(total)}</b>
                </div>
              </div>
              <p>
                <Icon name="shield" size={16} /> Pembayaran setelah pesanan
                dikonfirmasi.
              </p>
            </aside>
          </div>
        </div>
      </main>
    </>
  )
}

function StatCard({
  icon,
  label,
  value,
  note,
}: {
  icon: IconName
  label: string
  value: string
  note: string
}) {
  return (
    <article className="stat-card">
      <div>
        <span>
          <Icon name={icon} />
        </span>
        <small>{label}</small>
      </div>
      <b>{value}</b>
      <p>{note}</p>
    </article>
  )
}

function Status({ children }: { children: string }) {
  const positive = ["Lunas", "Selesai", "Dikonfirmasi", "Tersedia"].includes(
    children,
  )
  const negative = ["Ditolak", "Dibatalkan"].includes(children)
  return (
    <span
      className={`status ${
        positive ? "success" : negative ? "danger-status" : "pending"
      }`}
    >
      {children}
    </span>
  )
}

function DashboardTop({ title, subtitle }: { title: string, subtitle: string }) {
  const { currentUser, state } = useDemo()
  const unread = state.notifications.filter(
    (item) => item.userId === currentUser?.id && !item.read,
  ).length
  return (
    <header className="dash-top">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div>
        <button
          className="notification"
          onClick={() =>
            route(
              currentUser?.role === "admin"
                ? "/admin/bookings"
                : "/account/notifications",
            )
          }
          aria-label="Notifikasi"
        >
          {unread || "○"}
        </button>
        <div className="admin-user">
          <span>
            {currentUser?.name
              .split(" ")
              .map((x) => x[0])
              .slice(0, 2)
              .join("")}
          </span>
          <div>
            <b>{currentUser?.name}</b>
            <small>
              {currentUser?.role === "admin" ? "Administrator" : "Pelanggan"}
            </small>
          </div>
        </div>
      </div>
    </header>
  )
}

const customerNav = [
  ["overview", "dashboard", "Ringkasan"],
  ["bookings", "calendar", "Pemesanan Saya"],
  ["history", "clock", "Riwayat Penyewaan"],
  ["payments", "wallet", "Pembayaran"],
  ["profile", "user", "Profil Saya"],
  ["notifications", "shield", "Notifikasi"],
]

function CustomerSidebar({ section }: { section: string }) {
  const { logout } = useDemo()
  return (
    <aside className="dash-sidebar">
      <Logo light />
      <nav>
        {customerNav.map(([key, icon, label]) => (
          <button
            className={section === key ? "active" : ""}
            onClick={() => route(`/account/${key}`)}
            key={key}
          >
            <Icon name={icon as IconName} />
            {label}
          </button>
        ))}
        <button
          className="mobile-dash-logout"
          onClick={() => {
            logout()
            route("/")
          }}
        >
          <Icon name="x" />
          Keluar
        </button>
      </nav>
      <button
        className="logout"
        onClick={() => {
          logout()
          route("/")
        }}
      >
        ← Keluar
      </button>
    </aside>
  )
}

function BookingTable({
  bookings,
  admin = false,
  onDetail,
}: {
  bookings: Booking[]
  admin?: boolean
  onDetail: (booking: Booking) => void
}) {
  const { state } = useDemo()
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>ID Booking</th>
            {admin && <th>Pelanggan</th>}
            <th>Kendaraan</th>
            <th>Periode</th>
            <th>Total</th>
            <th>Status</th>
            <th>Pembayaran</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => {
            const vehicle = state.vehicles.find(
              (item) => item.id === booking.vehicleId,
            )
            return (
              <tr key={booking.id}>
                <td>
                  <b>{booking.reference}</b>
                </td>
                {admin && <td>{booking.customerName}</td>}
                <td>
                  {vehicle?.brand} {vehicle?.model}
                </td>
                <td>
                  {formatDate(booking.pickupAt)}–{formatDate(booking.returnAt)}
                </td>
                <td>{rupiah(booking.total)}</td>
                <td>
                  <Status>{booking.status}</Status>
                </td>
                <td>
                  <Status>{booking.paymentStatus}</Status>
                </td>
                <td>
                  <button
                    className="link-button"
                    onClick={() => onDetail(booking)}
                  >
                    Detail
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {!bookings.length && (
        <EmptyState
          title="Belum ada data"
          text="Data yang sesuai akan muncul di sini."
        />
      )}
    </div>
  )
}

function EmptyState({ title, text }: { title: string, text: string }) {
  return (
    <div className="empty compact-empty">
      <span>
        <Icon name="calendar" size={28} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}

function BookingDetailModal({
  booking,
  admin = false,
  onClose,
  toast,
}: {
  booking: Booking
  admin?: boolean
  onClose: () => void
  toast: (text: string) => void
}) {
  const { state, updateBookingStatus, submitPayment } = useDemo()
  const vehicle = state.vehicles.find((item) => item.id === booking.vehicleId)
  const act = (status: BookingStatus) => {
    if (!confirm(`Ubah status menjadi ${status}?`)) return
    const result = updateBookingStatus(booking.id, status)
    toast(result.message)
    if (result.ok) onClose()
  }
  const pay = () => {
    const result = submitPayment(booking.id, "Transfer Bank Demo")
    toast(result.message)
    if (result.ok) onClose()
  }
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>{booking.reference}</h2>
            <p>Dibuat {formatDate(booking.createdAt)}</p>
          </div>
          <button onClick={onClose}>
            <Icon name="x" />
          </button>
        </div>
        <div className="detail-list">
          <div>
            <span>Pelanggan</span>
            <b>{booking.customerName}</b>
          </div>
          <div>
            <span>Kendaraan</span>
            <b>
              {vehicle?.brand} {vehicle?.model}
            </b>
          </div>
          <div>
            <span>Periode</span>
            <b>
              {formatDate(booking.pickupAt)}–{formatDate(booking.returnAt)}
            </b>
          </div>
          <div>
            <span>Lokasi</span>
            <b>{booking.location}</b>
          </div>
          <div>
            <span>Total</span>
            <b>{rupiah(booking.total)}</b>
          </div>
          <div>
            <span>Status</span>
            <Status>{booking.status}</Status>
          </div>
          <div>
            <span>Pembayaran</span>
            <Status>{booking.paymentStatus}</Status>
          </div>
        </div>
        <div className="modal-actions">
          {admin && booking.status === "Menunggu Konfirmasi" && (
            <>
              <Button variant="danger" onClick={() => act("Ditolak")}>
                Tolak
              </Button>
              <Button onClick={() => act("Dikonfirmasi")}>Setujui</Button>
            </>
          )}
          {!admin && booking.status === "Menunggu Konfirmasi" && (
            <Button variant="danger" onClick={() => act("Dibatalkan")}>
              Batalkan Pemesanan
            </Button>
          )}
          {!admin &&
            booking.status === "Dikonfirmasi" &&
            booking.paymentStatus !== "Lunas" && (
              <Button onClick={pay}>Ajukan Pembayaran Demo</Button>
            )}
          <Button variant="ghost" onClick={onClose}>
            Tutup
          </Button>
        </div>
      </div>
    </div>
  )
}

function CustomerDashboard({
  section,
  queryString,
}: {
  section: string
  queryString: URLSearchParams
}) {
  const { state, currentUser, updateProfile, markNotificationsRead } = useDemo()
  const [detail, setDetail] = useState<Booking | undefined>(() =>
    state.bookings.find((item) => item.id === queryString.get("detail")),
  )
  const [toast, setToast] = useState("")
  const own = state.bookings.filter(
    (booking) => booking.userId === currentUser?.id,
  )
  const active = own.filter((booking) =>
    ["Menunggu Konfirmasi", "Dikonfirmasi", "Sedang Disewa"].includes(
      booking.status,
    ),
  )
  const payments = state.payments.filter((payment) =>
    own.some((booking) => booking.id === payment.bookingId),
  )
  const notifications = state.notifications.filter(
    (item) => item.userId === currentUser?.id,
  )
  const title =
    customerNav.find((item) => item[0] === section)?.[2] || "Ringkasan"
  return (
    <div className="dashboard-shell customer-shell">
      <CustomerSidebar section={section} />
      <main className="dash-main">
        <DashboardTop
          title={title}
          subtitle="Kelola perjalanan dan data akun demo milikmu."
        />
        {section === "overview" && (
          <>
            <div className="stat-grid customer-stats">
              <StatCard
                icon="calendar"
                label="Total Pemesanan"
                value={String(own.length)}
                note="Seluruh riwayat"
              />
              <StatCard
                icon="car"
                label="Sewa Aktif"
                value={String(
                  active.filter((x) => x.status === "Sedang Disewa").length,
                )}
                note="Sedang berjalan"
              />
              <StatCard
                icon="wallet"
                label="Menunggu Pembayaran"
                value={String(
                  own.filter(
                    (x) =>
                      x.paymentStatus !== "Lunas" &&
                      x.status === "Dikonfirmasi",
                  ).length,
                )}
                note="Perlu tindakan"
              />
              <StatCard
                icon="clock"
                label="Total Perjalanan"
                value={`${own.filter((x) => x.status === "Selesai").reduce((sum, x) => sum + x.days, 0)} hari`}
                note="Rental selesai"
              />
            </div>
            <section className="table-card">
              <div className="table-head">
                <div>
                  <h3>Pemesanan aktif</h3>
                  <p>Status terbaru dari data bersama.</p>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => route("/catalog")}
                  icon="arrow"
                >
                  Sewa Lagi
                </Button>
              </div>
              <BookingTable bookings={active} onDetail={setDetail} />
            </section>
          </>
        )}
        {section === "bookings" && (
          <section className="table-card">
            <div className="table-head">
              <div>
                <h3>Pemesanan saya</h3>
                <p>Semua booking milik akun ini.</p>
              </div>
              <Button onClick={() => route("/catalog")}>Buat Pemesanan</Button>
            </div>
            <BookingTable bookings={own} onDetail={setDetail} />
          </section>
        )}
        {section === "history" && (
          <section className="table-card">
            <div className="table-head">
              <div>
                <h3>Riwayat penyewaan</h3>
                <p>Booking selesai atau dibatalkan.</p>
              </div>
            </div>
            <BookingTable
              bookings={own.filter((x) =>
                ["Selesai", "Dibatalkan", "Ditolak"].includes(x.status),
              )}
              onDetail={setDetail}
            />
          </section>
        )}
        {section === "payments" && (
          <section className="table-card">
            <div className="table-head">
              <div>
                <h3>Informasi pembayaran</h3>
                <p>Semua pembayaran adalah simulasi tanpa transaksi nyata.</p>
              </div>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Referensi</th>
                    <th>Booking</th>
                    <th>Metode</th>
                    <th>Jumlah</th>
                    <th>Tanggal</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td>
                        <b>{payment.reference}</b>
                      </td>
                      <td>
                        {own.find((x) => x.id === payment.bookingId)?.reference}
                      </td>
                      <td>{payment.method}</td>
                      <td>{rupiah(payment.amount)}</td>
                      <td>{formatDate(payment.submittedAt)}</td>
                      <td>
                        <Status>{payment.status}</Status>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!payments.length && (
                <EmptyState
                  title="Belum ada pembayaran"
                  text="Ajukan pembayaran dari detail booking yang telah dikonfirmasi."
                />
              )}
            </div>
          </section>
        )}
        {section === "profile" && currentUser && (
          <ProfileForm
            user={currentUser}
            onSave={(patch) => {
              updateProfile(patch)
              setToast("Profil berhasil diperbarui.")
            }}
          />
        )}
        {section === "notifications" && (
          <section className="table-card notification-list">
            <div className="table-head">
              <div>
                <h3>Notifikasi</h3>
                <p>Pembaruan booking dan pembayaranmu.</p>
              </div>
              <Button variant="ghost" onClick={markNotificationsRead}>
                Tandai sudah dibaca
              </Button>
            </div>
            {notifications.map((item) => (
              <article className={item.read ? "" : "unread"} key={item.id}>
                <span>
                  <Icon name="shield" />
                </span>
                <div>
                  <b>{item.title}</b>
                  <p>{item.message}</p>
                  <small>{formatDate(item.createdAt)}</small>
                </div>
              </article>
            ))}
            {!notifications.length && (
              <EmptyState
                title="Belum ada notifikasi"
                text="Pembaruan akun akan muncul di sini."
              />
            )}
          </section>
        )}
        {detail && (
          <BookingDetailModal
            booking={detail}
            onClose={() => setDetail(undefined)}
            toast={setToast}
          />
        )}
        <Toast text={toast} onClose={() => setToast("")} />
      </main>
    </div>
  )
}

function ProfileForm({
  user,
  onSave,
}: {
  user: User
  onSave: (patch: Partial<User>) => void
}) {
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onSave({
      name: String(data.get("name")),
      phone: String(data.get("phone")),
      address: String(data.get("address")),
    })
  }
  return (
    <section className="form-card profile-card">
      <h2>Profil Saya</h2>
      <p>Email akun tidak dapat diubah pada prototype ini.</p>
      <form className="form-grid" onSubmit={submit}>
        <label>
          <span>Nama lengkap</span>
          <input name="name" defaultValue={user.name} required />
        </label>
        <label>
          <span>Nomor telepon</span>
          <input name="phone" defaultValue={user.phone} required />
        </label>
        <label className="wide">
          <span>Email</span>
          <input value={user.email} disabled />
        </label>
        <label className="wide">
          <span>Alamat</span>
          <textarea name="address" defaultValue={user.address} required />
        </label>
        <Button type="submit">Simpan Perubahan</Button>
      </form>
    </section>
  )
}

const adminNav = [
  ["overview", "dashboard", "Dashboard"],
  ["vehicles", "car", "Data Mobil"],
  ["customers", "user", "Pelanggan"],
  ["bookings", "calendar", "Pemesanan"],
  ["payments", "wallet", "Pembayaran"],
  ["rentals", "clock", "Pengambilan & Kembali"],
  ["reports", "chart", "Laporan"],
  ["settings", "settings", "Pengaturan"],
]

function AdminSidebar({ section }: { section: string }) {
  const { logout } = useDemo()
  return (
    <aside className="dash-sidebar admin-sidebar">
      <Logo light />
      <small className="nav-label">OPERASIONAL</small>
      <nav>
        {adminNav.map(([key, icon, label]) => (
          <button
            className={section === key ? "active" : ""}
            onClick={() => route(`/admin/${key}`)}
            key={key}
          >
            <Icon name={icon as IconName} />
            {label}
          </button>
        ))}
        <button
          className="mobile-dash-logout"
          onClick={() => {
            logout()
            route("/")
          }}
        >
          <Icon name="x" />
          Keluar
        </button>
      </nav>
      <button
        className="logout"
        onClick={() => {
          logout()
          route("/")
        }}
      >
        ← Keluar
      </button>
    </aside>
  )
}

function AdminDashboard({ section }: { section: string }) {
  const { state, reset } = useDemo()
  const [toast, setToast] = useState("")
  const activeVehicles = state.vehicles.filter((vehicle) => vehicle.active)
  const income = state.payments
    .filter((payment) => payment.status === "Lunas")
    .reduce((sum, payment) => sum + payment.amount, 0)
  const title = adminNav.find((item) => item[0] === section)?.[2] || "Dashboard"
  return (
    <div className="dashboard-shell">
      <AdminSidebar section={section} />
      <main className="dash-main admin-main">
        <DashboardTop
          title={title}
          subtitle="Data operasional dihitung langsung dari penyimpanan demo."
        />
        {section === "overview" && (
          <>
            <div className="stat-grid admin-stats">
              <StatCard
                icon="car"
                label="Total Mobil Aktif"
                value={String(activeVehicles.length)}
                note={`${state.vehicles.length - activeVehicles.length} nonaktif`}
              />
              <StatCard
                icon="check"
                label="Booking Aktif"
                value={String(
                  state.bookings.filter((x) =>
                    ["Dikonfirmasi", "Sedang Disewa"].includes(x.status),
                  ).length,
                )}
                note="Perlu dipantau"
              />
              <StatCard
                icon="user"
                label="Total Pelanggan"
                value={String(
                  state.users.filter((x) => x.role === "customer").length,
                )}
                note="Akun demo tersimpan"
              />
              <StatCard
                icon="calendar"
                label="Menunggu Konfirmasi"
                value={String(
                  state.bookings.filter(
                    (x) => x.status === "Menunggu Konfirmasi",
                  ).length,
                )}
                note="Perlu ditinjau"
              />
              <StatCard
                icon="wallet"
                label="Pendapatan Tercatat"
                value={rupiah(income)}
                note="Pembayaran terverifikasi"
              />
            </div>
            <section className="table-card">
              <div className="table-head">
                <div>
                  <h3>Pemesanan terbaru</h3>
                  <p>Data yang sama dengan halaman pengelolaan.</p>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => route("/admin/bookings")}
                  icon="arrow"
                >
                  Kelola
                </Button>
              </div>
              <BookingTable
                bookings={state.bookings.slice(0, 6)}
                admin
                onDetail={() => route("/admin/bookings")}
              />
            </section>
          </>
        )}
        {section === "vehicles" && <VehicleAdmin toast={setToast} />}
        {section === "customers" && <CustomerAdmin />}
        {section === "bookings" && <BookingAdmin toast={setToast} />}
        {section === "payments" && <PaymentAdmin toast={setToast} />}
        {section === "rentals" && <RentalAdmin toast={setToast} />}
        {section === "reports" && <Reports />}
        {section === "settings" && (
          <section className="form-card profile-card">
            <h2>Pengaturan Demo</h2>
            <p>
              Reset akan menghapus seluruh perubahan localStorage dan
              mengembalikan data awal.
            </p>
            <Button
              variant="danger"
              onClick={() => {
                if (confirm("Reset seluruh data demo?")) {
                  reset()
                  setToast("Data demo berhasil direset.")
                }
              }}
            >
              Reset Data Demo
            </Button>
          </section>
        )}
        <Toast text={toast} onClose={() => setToast("")} />
      </main>
    </div>
  )
}

function VehicleAdmin({ toast }: { toast: (text: string) => void }) {
  const { state, addVehicle, updateVehicle, deactivateVehicle } = useDemo()
  const [query, setQuery] = useState("")
  const [editing, setEditing] = useState<Vehicle | null | undefined>(undefined)
  const visible = state.vehicles.filter((vehicle) =>
    `${vehicle.brand} ${vehicle.model} ${vehicle.plate}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  )
  return (
    <>
      <section className="table-card">
        <div className="admin-toolbar">
          <label className="search-input">
            <Icon name="search" size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari mobil atau nomor polisi..."
            />
          </label>
          <Button onClick={() => setEditing(null)}>+ Tambah Mobil</Button>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Kendaraan</th>
                <th>Kategori</th>
                <th>Nomor Polisi</th>
                <th>Harga / Hari</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((vehicle) => (
                <tr key={vehicle.id}>
                  <td>
                    <div className="vehicle-cell">
                      <img src={vehicle.image} alt="" />
                      <div>
                        <b>
                          {vehicle.brand} {vehicle.model}
                        </b>
                        <small>
                          {vehicle.year} · {vehicle.transmission}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>{vehicle.category}</td>
                  <td>
                    <b>{vehicle.plate}</b>
                  </td>
                  <td>{rupiah(vehicle.price)}</td>
                  <td>
                    <Status>{vehicle.active ? "Tersedia" : "Nonaktif"}</Status>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        onClick={() => setEditing(vehicle)}
                        aria-label="Edit"
                      >
                        <Icon name="edit" size={17} />
                      </button>
                      <button
                        onClick={() => {
                          if (
                            confirm(
                              `Nonaktifkan ${vehicle.brand} ${vehicle.model}?`,
                            )
                          )
                            toast(deactivateVehicle(vehicle.id).message)
                        }}
                        aria-label="Nonaktifkan"
                      >
                        <Icon name="trash" size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {editing !== undefined && (
        <VehicleForm
          vehicle={editing}
          onClose={() => setEditing(undefined)}
          onSave={(data) => {
            if (editing) updateVehicle(editing.id, data)
            else
              addVehicle(data as Omit<Vehicle, "id" | "popularity" | "gallery">)
            setEditing(undefined)
            toast(
              editing
                ? "Data mobil berhasil diperbarui."
                : "Mobil baru muncul di katalog pelanggan.",
            )
          }}
        />
      )}
    </>
  )
}

function VehicleForm({
  vehicle,
  onClose,
  onSave,
}: {
  vehicle: Vehicle | null
  onClose: () => void
  onSave: (data: Partial<Vehicle>) => void
}) {
  const fallback =
    "https://images.unsplash.com/photo-1629421865882-d64347f3961c?auto=format&fit=crop&w=1200&q=85"
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onSave({
      brand: String(data.get("brand")),
      model: String(data.get("model")),
      category: String(data.get("category")),
      price: Number(data.get("price")),
      transmission: String(data.get("transmission")) as Vehicle["transmission"],
      seats: Number(data.get("seats")),
      fuel: String(data.get("fuel")),
      year: Number(data.get("year")),
      plate: String(data.get("plate")),
      image: String(data.get("image")) || fallback,
      description: String(data.get("description")),
      active: data.get("active") === "on",
    })
  }
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form
        className="modal large-modal"
        onMouseDown={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <div className="modal-head">
          <div>
            <h2>{vehicle ? "Edit Data Mobil" : "Tambah Data Mobil"}</h2>
            <p>Perubahan langsung terlihat pada katalog.</p>
          </div>
          <button type="button" onClick={onClose}>
            <Icon name="x" />
          </button>
        </div>
        <div className="form-grid">
          <label>
            <span>Merek</span>
            <input name="brand" defaultValue={vehicle?.brand} required />
          </label>
          <label>
            <span>Model</span>
            <input name="model" defaultValue={vehicle?.model} required />
          </label>
          <label>
            <span>Kategori</span>
            <input
              name="category"
              defaultValue={vehicle?.category || "MPV"}
              required
            />
          </label>
          <label>
            <span>Nomor polisi</span>
            <input name="plate" defaultValue={vehicle?.plate} required />
          </label>
          <label>
            <span>Harga per hari</span>
            <input
              name="price"
              type="number"
              min="100000"
              defaultValue={vehicle?.price || 450000}
              required
            />
          </label>
          <label>
            <span>Tahun</span>
            <input
              name="year"
              type="number"
              min="2000"
              max="2030"
              defaultValue={vehicle?.year || 2024}
              required
            />
          </label>
          <label>
            <span>Transmisi</span>
            <select
              name="transmission"
              defaultValue={vehicle?.transmission || "Otomatis"}
            >
              <option>Otomatis</option>
              <option>Manual</option>
            </select>
          </label>
          <label>
            <span>Kursi</span>
            <input
              name="seats"
              type="number"
              min="2"
              max="12"
              defaultValue={vehicle?.seats || 5}
              required
            />
          </label>
          <label>
            <span>Bahan bakar</span>
            <input
              name="fuel"
              defaultValue={vehicle?.fuel || "Bensin"}
              required
            />
          </label>
          <label>
            <span>URL gambar</span>
            <input
              name="image"
              type="url"
              defaultValue={vehicle?.image || fallback}
            />
          </label>
          <label className="wide">
            <span>Deskripsi</span>
            <textarea
              name="description"
              defaultValue={
                vehicle?.description ||
                "Kendaraan terawat dan nyaman untuk perjalanan."
              }
              required
            />
          </label>
          <label className="terms">
            <input
              type="checkbox"
              name="active"
              defaultChecked={vehicle?.active ?? true}
            />
            <span>
              <Icon name="check" size={13} />
            </span>
            Aktif dan tampil di katalog
          </label>
        </div>
        <div className="modal-actions">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit">Simpan Mobil</Button>
        </div>
      </form>
    </div>
  )
}

function CustomerAdmin() {
  const { state } = useDemo()
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<User>()
  const customers = state.users.filter(
    (user) =>
      user.role === "customer" &&
      `${user.name} ${user.email}`.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <>
      <section className="table-card">
        <div className="admin-toolbar">
          <label className="search-input">
            <Icon name="search" size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau email..."
            />
          </label>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Pelanggan</th>
                <th>Kontak</th>
                <th>Terdaftar</th>
                <th>Total Booking</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <b>{user.name}</b>
                  </td>
                  <td>
                    {user.email}
                    <br />
                    {user.phone}
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    {state.bookings.filter((x) => x.userId === user.id).length}
                  </td>
                  <td>
                    <button
                      className="link-button"
                      onClick={() => setSelected(user)}
                    >
                      Lihat Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {selected && (
        <div
          className="modal-backdrop"
          onMouseDown={() => setSelected(undefined)}
        >
          <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>{selected.name}</h2>
                <p>Data hanya terlihat oleh admin demo.</p>
              </div>
              <button onClick={() => setSelected(undefined)}>
                <Icon name="x" />
              </button>
            </div>
            <div className="detail-list">
              <div>
                <span>Email</span>
                <b>{selected.email}</b>
              </div>
              <div>
                <span>Telepon</span>
                <b>{selected.phone}</b>
              </div>
              <div>
                <span>Alamat</span>
                <b>{selected.address}</b>
              </div>
              <div>
                <span>Booking</span>
                <b>
                  {
                    state.bookings.filter((x) => x.userId === selected.id)
                      .length
                  }
                </b>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function BookingAdmin({ toast }: { toast: (text: string) => void }) {
  const { state } = useDemo()
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("Semua")
  const [payment, setPayment] = useState("Semua")
  const [vehicleId, setVehicleId] = useState("Semua")
  const [detail, setDetail] = useState<Booking>()
  const visible = state.bookings
    .filter((booking) =>
      `${booking.reference} ${booking.customerName}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    )
    .filter((booking) => status === "Semua" || booking.status === status)
    .filter(
      (booking) => payment === "Semua" || booking.paymentStatus === payment,
    )
    .filter(
      (booking) => vehicleId === "Semua" || booking.vehicleId === vehicleId,
    )
  return (
    <>
      <section className="table-card">
        <div className="admin-toolbar">
          <label className="search-input">
            <Icon name="search" size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari booking atau pelanggan..."
            />
          </label>
          <div className="admin-filter-row">
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option>Semua</option>
              {[
                "Menunggu Konfirmasi",
                "Dikonfirmasi",
                "Sedang Disewa",
                "Selesai",
                "Ditolak",
                "Dibatalkan",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              value={payment}
              onChange={(e) => setPayment(e.target.value)}
            >
              <option>Semua</option>
              <option>Belum Dibayar</option>
              <option>Menunggu Verifikasi</option>
              <option>Lunas</option>
              <option>Ditolak</option>
            </select>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
            >
              <option value="Semua">Semua Mobil</option>
              {state.vehicles.map((vehicle) => (
                <option value={vehicle.id} key={vehicle.id}>
                  {vehicle.brand} {vehicle.model}
                </option>
              ))}
            </select>
          </div>
        </div>
        <BookingTable bookings={visible} admin onDetail={setDetail} />
      </section>
      {detail && (
        <BookingDetailModal
          booking={detail}
          admin
          onClose={() => setDetail(undefined)}
          toast={toast}
        />
      )}
    </>
  )
}

function PaymentAdmin({ toast }: { toast: (text: string) => void }) {
  const { state, verifyPayment } = useDemo()
  const [status, setStatus] = useState("Semua")
  const rows = state.payments.filter(
    (payment) => status === "Semua" || payment.status === status,
  )
  return (
    <section className="table-card">
      <div className="admin-toolbar">
        <div>
          <b>Pembayaran Simulasi</b>
          <p className="muted-copy">
            Verifikasi tidak memproses uang sungguhan.
          </p>
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Semua</option>
          <option>Menunggu Verifikasi</option>
          <option>Lunas</option>
          <option>Ditolak</option>
        </select>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Referensi</th>
              <th>Booking</th>
              <th>Pelanggan</th>
              <th>Jumlah</th>
              <th>Metode</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((payment) => {
              const booking = state.bookings.find(
                (x) => x.id === payment.bookingId,
              )
              return (
                <tr key={payment.id}>
                  <td>
                    <b>{payment.reference}</b>
                  </td>
                  <td>{booking?.reference}</td>
                  <td>{booking?.customerName}</td>
                  <td>{rupiah(payment.amount)}</td>
                  <td>{payment.method}</td>
                  <td>
                    <Status>{payment.status}</Status>
                  </td>
                  <td>
                    {payment.status === "Menunggu Verifikasi" ? (
                      <div className="inline-actions">
                        <button
                          onClick={() => {
                            verifyPayment(payment.id, false)
                            toast("Pembayaran ditolak.")
                          }}
                        >
                          Tolak
                        </button>
                        <button
                          onClick={() => {
                            verifyPayment(payment.id, true)
                            toast("Pembayaran diverifikasi sebagai lunas.")
                          }}
                        >
                          Verifikasi
                        </button>
                      </div>
                    ) : (
                      "Selesai"
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {!rows.length && (
          <EmptyState
            title="Tidak ada pembayaran"
            text="Ubah filter atau tunggu pengajuan pelanggan."
          />
        )}
      </div>
    </section>
  )
}

function RentalAdmin({ toast }: { toast: (text: string) => void }) {
  const { state, recordPickup, recordReturn } = useDemo()
  const [selected, setSelected] = useState<Booking>()
  const eligible = state.bookings.filter((booking) =>
    ["Dikonfirmasi", "Sedang Disewa"].includes(booking.status),
  )
  const operate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selected) return
    const condition = String(new FormData(event.currentTarget).get("condition"))
    const result =
      selected.status === "Dikonfirmasi"
        ? recordPickup(selected.id, condition)
        : recordReturn(selected.id, condition)
    toast(result.message)
    if (result.ok) setSelected(undefined)
  }
  return (
    <>
      <section className="table-card">
        <div className="table-head">
          <div>
            <h3>Jadwal pengambilan & pengembalian</h3>
            <p>Hanya booking yang memenuhi aturan dapat diproses.</p>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Booking</th>
                <th>Pelanggan</th>
                <th>Kendaraan</th>
                <th>Jadwal</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {eligible.map((booking) => {
                const vehicle = state.vehicles.find(
                  (x) => x.id === booking.vehicleId,
                )
                return (
                  <tr key={booking.id}>
                    <td>
                      <b>{booking.reference}</b>
                    </td>
                    <td>{booking.customerName}</td>
                    <td>
                      {vehicle?.brand} {vehicle?.model}
                    </td>
                    <td>
                      {formatDate(booking.pickupAt)}–
                      {formatDate(booking.returnAt)}
                    </td>
                    <td>
                      <Status>{booking.status}</Status>
                    </td>
                    <td>
                      <button
                        className="link-button"
                        onClick={() => setSelected(booking)}
                      >
                        {booking.status === "Dikonfirmasi"
                          ? "Catat Pengambilan"
                          : "Catat Pengembalian"}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
      {selected && (
        <div
          className="modal-backdrop"
          onMouseDown={() => setSelected(undefined)}
        >
          <form
            className="modal"
            onMouseDown={(e) => e.stopPropagation()}
            onSubmit={operate}
          >
            <div className="modal-head">
              <div>
                <h2>
                  {selected.status === "Dikonfirmasi"
                    ? "Serah Terima Kendaraan"
                    : "Pengembalian Kendaraan"}
                </h2>
                <p>{selected.reference}</p>
              </div>
              <button type="button" onClick={() => setSelected(undefined)}>
                <Icon name="x" />
              </button>
            </div>
            {selected.status === "Dikonfirmasi" &&
              selected.paymentStatus !== "Lunas" && (
                <div className="form-error">
                  Pengambilan belum dapat diproses karena pembayaran belum
                  lunas.
                </div>
              )}
            <div className="form-grid">
              <label className="wide">
                <span>Catatan kondisi kendaraan</span>
                <textarea
                  name="condition"
                  required
                  placeholder="Contoh: Bersih, bahan bakar penuh, tanpa kerusakan..."
                />
              </label>
            </div>
            <div className="modal-actions">
              <Button variant="ghost" onClick={() => setSelected(undefined)}>
                Batal
              </Button>
              <Button
                type="submit"
                disabled={
                  selected.status === "Dikonfirmasi" &&
                  selected.paymentStatus !== "Lunas"
                }
              >
                Simpan Catatan
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

function Reports() {
  const { state } = useDemo()
  const [from, setFrom] = useState(futureDate(-365))
  const [to, setTo] = useState(futureDate(30))
  const bookings = state.bookings.filter(
    (booking) =>
      new Date(booking.createdAt) >= new Date(from) &&
      new Date(booking.createdAt) <= new Date(`${to}T23:59`),
  )
  const revenue = state.payments
    .filter(
      (payment) =>
        payment.status === "Lunas" &&
        new Date(payment.submittedAt) >= new Date(from) &&
        new Date(payment.submittedAt) <= new Date(`${to}T23:59`),
    )
    .reduce((sum, payment) => sum + payment.amount, 0)
  const exportCsv = () => {
    const rows = [
      ["Referensi", "Pelanggan", "Status", "Pembayaran", "Total"],
      ...bookings.map((x) => [
        x.reference,
        x.customerName,
        x.status,
        x.paymentStatus,
        String(x.total),
      ]),
    ]
    const blob = new Blob(
      [rows.map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")],
      { type: "text/csv" },
    )
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `laporan-fy-${from}-${to}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }
  return (
    <>
      <section className="report-filter">
        <label>
          Dari
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <label>
          Sampai
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>
        <Button onClick={exportCsv}>Ekspor CSV</Button>
      </section>
      <div className="stat-grid customer-stats">
        <StatCard
          icon="calendar"
          label="Booking"
          value={String(bookings.length)}
          note="Dalam rentang tanggal"
        />
        <StatCard
          icon="wallet"
          label="Pendapatan"
          value={rupiah(revenue)}
          note="Pembayaran lunas"
        />
        <StatCard
          icon="check"
          label="Selesai"
          value={String(bookings.filter((x) => x.status === "Selesai").length)}
          note="Rental ditutup"
        />
        <StatCard
          icon="car"
          label="Utilisasi"
          value={`${Math.round((bookings.filter((x) => ["Dikonfirmasi", "Sedang Disewa", "Selesai"].includes(x.status)).length / Math.max(1, state.vehicles.filter((x) => x.active).length)) * 100)}%`}
          note="Booking per armada"
        />
      </div>
      <section className="table-card">
        <div className="table-head">
          <div>
            <h3>Rincian laporan</h3>
            <p>Berubah otomatis mengikuti data dan rentang tanggal.</p>
          </div>
        </div>
        <BookingTable
          bookings={bookings}
          admin
          onDetail={() => route("/admin/bookings")}
        />
      </section>
    </>
  )
}

function AccessDenied() {
  const { currentUser } = useDemo()
  return (
    <main className="error-page">
      <span>
        <Icon name="shield" size={40} />
      </span>
      <h1>Akses tidak diizinkan</h1>
      <p>
        Halaman ini membutuhkan peran yang berbeda. Masuk dengan akun yang
        sesuai.
      </p>
      <Button
        onClick={() =>
          route(
            currentUser
              ? currentUser.role === "admin"
                ? "/admin/overview"
                : "/account/overview"
              : "/login",
          )
        }
      >
        Kembali ke area akun
      </Button>
    </main>
  )
}

function NotFound() {
  return (
    <main className="error-page">
      <b>404</b>
      <h1>Halaman tidak ditemukan</h1>
      <p>Tautan mungkin sudah berubah atau data tidak tersedia.</p>
      <Button onClick={() => route("/")}>Kembali ke Beranda</Button>
    </main>
  )
}

function Router() {
  const { currentUser } = useDemo()
  const [hash, setHash] = useState(window.location.hash.slice(1) || "/")
  useEffect(() => {
    const update = () => {
      setHash(window.location.hash.slice(1) || "/")
      window.scrollTo({ top: 0 })
    }
    window.addEventListener("hashchange", update)
    return () => window.removeEventListener("hashchange", update)
  }, [])
  const [path, rawQuery = ""] = hash.split("?")
  const parts = path.split("/").filter(Boolean)
  const queryString = new URLSearchParams(rawQuery)
  if (path === "/") return <Home />
  if (path === "/catalog") return <Catalog queryString={queryString} />
  if (path === "/login") return <Auth queryString={queryString} />
  if (path === "/register")
    return <Auth registerMode queryString={queryString} />
  if (parts[0] === "vehicle" && parts[1])
    return <VehicleDetail id={parts[1]} queryString={queryString} />
  if (parts[0] === "booking" && parts[1]) {
    if (!currentUser) {
      route(`/login?next=${encodeURIComponent(hash)}`)
      return null
    }
    if (currentUser.role !== "customer") return <AccessDenied />
    return <BookingFlow vehicleId={parts[1]} queryString={queryString} />
  }
  if (parts[0] === "account") {
    if (!currentUser) return <AccessDenied />
    if (currentUser.role !== "customer") return <AccessDenied />
    return (
      <CustomerDashboard
        section={parts[1] || "overview"}
        queryString={queryString}
      />
    )
  }
  if (parts[0] === "admin") {
    if (!currentUser) return <AccessDenied />
    if (currentUser.role !== "admin") return <AccessDenied />
    return <AdminDashboard section={parts[1] || "overview"} />
  }
  return <NotFound />
}

export default function App() {
  return (
    <DemoProvider>
      <Router />
    </DemoProvider>
  )
}
