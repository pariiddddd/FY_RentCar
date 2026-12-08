"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import { Logo } from "@/components/ui/Logo"
import { Icon } from "@/components/ui/Icon"

export function AuthForm({ initialMode = "login" }: { initialMode?: "login" | "register" }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get("callbackUrl") || searchParams.get("next") || ""

  const [mode, setMode] = useState<"login" | "register">(initialMode)
  const [error, setError] = useState("")
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (mode === "register") {
      if (password !== confirmPassword) {
        setError("Konfirmasi kata sandi tidak sama.")
        setLoading(false)
        return
      }

      try {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone, address, password }),
        })
        const data = await res.json()
        if (!res.ok || !data.ok) {
          setError(data.message || "Pendaftaran gagal.")
          setLoading(false)
          return
        }

        const loginRes = await signIn("credentials", {
          email,
          password,
          redirect: false,
        })

        if (loginRes?.error) {
          setError("Pendaftaran berhasil, silakan masuk.")
          setMode("login")
        } else {
          router.push(callbackUrl || "/account/overview")
          router.refresh()
        }
      } catch (err: any) {
        setError(err.message || "Terjadi kesalahan.")
      } finally {
        setLoading(false)
      }
    } else {
      try {
        const res = await signIn("credentials", {
          email,
          password,
          redirect: false,
        })

        if (res?.error) {
          setError("Email atau kata sandi tidak sesuai.")
        } else {
          const sessionRes = await fetch("/api/auth/session")
          const session = await sessionRes.json()
          const role = session?.user?.role

          if (callbackUrl) {
            router.push(callbackUrl)
          } else if (role === "ADMIN" || role === "PEMILIK") {
            router.push("/admin")
          } else {
            router.push("/account/overview")
          }
          router.refresh()
        }
      } catch (err: any) {
        setError(err.message || "Gagal masuk.")
      } finally {
        setLoading(false)
      }
    }
  }

  const fillAndLoginDemo = async (role: "customer" | "admin") => {
    setError("")
    setLoading(true)
    const demoEmail = role === "admin" ? "admin@fyrentcar.id" : "pelanggan@fyrentcar.id"
    const demoPassword = role === "admin" ? "Admin123!" : "Demo123!"
    setEmail(demoEmail)
    setPassword(demoPassword)

    const res = await signIn("credentials", {
      email: demoEmail,
      password: demoPassword,
      redirect: false,
    })

    if (res?.error) {
      setError("Gagal masuk dengan akun demo.")
      setLoading(false)
    } else {
      if (callbackUrl) {
        router.push(callbackUrl)
      } else if (role === "admin") {
        router.push("/admin")
      } else {
        router.push("/account/overview")
      }
      router.refresh()
    }
  }

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#f5f7fa]">
      {/* Left Editorial Visual */}
      <section
        className="hidden lg:flex relative flex-col justify-between p-12 text-white bg-[#142b4a] bg-cover bg-center overflow-hidden"
        style={{ backgroundImage: "url('/images/hero-2.jpg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[#142b4a]/95 via-[#142b4a]/50 to-[#142b4a]/40 pointer-events-none" />

        <div className="relative z-10">
          <Logo light />
        </div>

        <div className="relative z-10 max-w-lg space-y-4">
          <span className="inline-block text-[10px] uppercase tracking-[0.25em] text-sky-200/90 font-semibold">
            FY Rent Car · Padang, Sumatera Barat
          </span>
          <h1 className="font-serif text-4xl xl:text-5xl font-normal leading-[1.12] tracking-tight text-white">
            Perjalanan Nyaman, <br />
            <span className="italic font-light">Armada Terawat</span>
          </h1>
          <p className="text-sm text-white/80 font-light leading-relaxed">
            Pesan kendaraan lepas kunci dengan proses yang jelas, tarif transparan, dan dukungan layanan tepercaya di Ranah Minang.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[11px] text-white/55 border-t border-white/15 pt-5">
          <span>© 2026 FY Rent Car</span>
          <span>Lembah Harau · Sumatera Barat</span>
        </div>
      </section>

      {/* Right Auth Form */}
      <section className="relative flex items-center justify-center p-6 sm:p-10">
        <Link
          href="/"
          aria-label="Tutup dan kembali ke beranda"
          className="absolute top-6 right-6 w-9 h-9 rounded-md bg-white border border-slate-200 text-slate-500 hover:text-[#142b4a] hover:border-slate-300 flex items-center justify-center transition-colors"
        >
          <Icon name="x" size={16} />
        </Link>

        <div className="w-full max-w-md">
          <div className="lg:hidden mb-6 flex justify-center">
            <Logo />
          </div>

          <div className="bg-white rounded-md border border-slate-200/80 p-7 sm:p-8">
            <div className="mb-6">
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#2563eb] font-semibold">
                {mode === "register" ? "Pendaftaran Pelanggan" : "Akses Masuk"}
              </span>
              <h2 className="font-serif text-3xl font-semibold text-[#142b4a] mt-1">
                {mode === "register" ? "Buat Akun Baru" : "Masuk ke Akun"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {mode === "register"
                  ? "Lengkapi data diri Anda untuk mulai menyewa armada kami."
                  : "Gunakan email terdaftar atau akun demo yang tersedia."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                      Nama Lengkap
                    </label>
                    <input
                      name="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Nama sesuai KTP"
                      className="w-full text-xs px-3 py-2.5 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                        Nomor Telepon
                      </label>
                      <input
                        name="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        pattern="[0-9+ -]{9,}"
                        placeholder="0812-xxxx-xxxx"
                        className="w-full text-xs px-3 py-2.5 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                        Alamat Domisili
                      </label>
                      <input
                        name="address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        required
                        placeholder="Kota / Kecamatan"
                        className="w-full text-xs px-3 py-2.5 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                  Alamat Email
                </label>
                <input
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="nama@email.com"
                  className="w-full text-xs px-3 py-2.5 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                  Kata Sandi
                </label>
                <div className="flex items-center border border-slate-200 rounded-md focus-within:border-[#2563eb] pr-2">
                  <input
                    name="password"
                    type={show ? "text" : "password"}
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Minimal 8 karakter"
                    className="w-full text-xs px-3 py-2.5 bg-transparent outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    className="text-[11px] font-medium text-[#2563eb] hover:underline shrink-0 px-1.5"
                  >
                    {show ? "Sembunyikan" : "Lihat"}
                  </button>
                </div>
              </div>

              {mode === "register" && (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                    Konfirmasi Kata Sandi
                  </label>
                  <input
                    name="confirm"
                    type={show ? "text" : "password"}
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="Ulangi kata sandi"
                    className="w-full text-xs px-3 py-2.5 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#2563eb]"
                  />
                </div>
              )}

              {error && (
                <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-md bg-[#2563eb] hover:bg-blue-600 text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {loading
                  ? "Memproses..."
                  : mode === "register"
                  ? "Daftar Sekarang"
                  : "Masuk"}
              </button>
            </form>

            {mode === "login" && (
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
                <div className="p-3 rounded-md bg-[#f5f7fa] border border-slate-200/80 text-[11px] text-slate-600 space-y-1">
                  <b className="block text-[#142b4a] text-xs mb-1">Akun Demo</b>
                  <p>
                    Pelanggan: <span className="font-mono">pelanggan@fyrentcar.id</span> /{" "}
                    <span className="font-mono">Demo123!</span>
                  </p>
                  <p>
                    Admin: <span className="font-mono">admin@fyrentcar.id</span> /{" "}
                    <span className="font-mono">Admin123!</span>
                  </p>
                  <p>
                    Pemilik: <span className="font-mono">pemilik@fyrentcar.id</span> /{" "}
                    <span className="font-mono">Pemilik123!</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => fillAndLoginDemo("customer")}
                    disabled={loading}
                    className="py-2 px-3 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-[#142b4a] transition-colors disabled:opacity-50"
                  >
                    Demo Pelanggan
                  </button>
                  <button
                    type="button"
                    onClick={() => fillAndLoginDemo("admin")}
                    disabled={loading}
                    className="py-2 px-3 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-[#142b4a] transition-colors disabled:opacity-50"
                  >
                    Demo Admin
                  </button>
                </div>
              </div>
            )}

            <p className="mt-6 text-center text-xs text-slate-500">
              {mode === "register" ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "register" ? "login" : "register")
                  setError("")
                }}
                className="font-semibold text-[#2563eb] hover:underline"
              >
                {mode === "register" ? "Masuk" : "Daftar sekarang"}
              </button>
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
