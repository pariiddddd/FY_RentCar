"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import { Logo } from "@/components/ui/Logo"
import { Icon } from "@/components/ui/Icon"
import { Button } from "@/components/ui/Button"

export function AuthForm({ initialMode = "login" }: { initialMode?: "login" | "register" }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get("callbackUrl") || searchParams.get("next") || ""

  const [mode, setMode] = useState<"login" | "register">(initialMode)
  const [error, setError] = useState("")
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  // Form states for manual or demo autofill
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

        // Auto login after register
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
          // Check role to route properly
          const sessionRes = await fetch("/api/auth/session")
          const session = await sessionRes.json()
          const role = session?.user?.role

          if (callbackUrl) {
            router.push(callbackUrl)
          } else if (role === "ADMIN" || role === "PEMILIK") {
            router.push("/admin/overview")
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
        router.push("/admin/overview")
      } else {
        router.push("/account/overview")
      }
      router.refresh()
    }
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
        <Link href="/" className="auth-close" aria-label="Tutup dan kembali ke beranda">
          <Icon name="x" />
        </Link>
        <form onSubmit={handleSubmit}>
          <span className="mobile-logo">
            <Logo />
          </span>
          <small>AKSES MASUK</small>
          <h2>{mode === "register" ? "Buat akun FY Rent Car" : "Masuk ke akunmu"}</h2>
          <p>
            {mode === "register"
              ? "Daftar untuk menikmati kemudahan pemesanan mobil."
              : "Gunakan akun demo atau data akun yang sudah didaftarkan."}
          </p>

          {mode === "register" && (
            <>
              <label>
                <span>Nama lengkap</span>
                <input
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
              <label>
                <span>Nomor telepon</span>
                <input
                  name="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  pattern="[0-9+ -]{9,}"
                  placeholder="0812-xxxx-xxxx"
                />
              </label>
              <label>
                <span>Alamat lengkap</span>
                <input
                  name="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </label>
            </>
          )}

          <label>
            <span>Alamat email</span>
            <input
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            <span>Kata sandi</span>
            <div className="password-row">
              <input
                name="password"
                type={show ? "text" : "password"}
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="button" onClick={() => setShow(!show)}>
                {show ? "Sembunyikan" : "Lihat"}
              </button>
            </div>
          </label>

          {mode === "register" && (
            <label>
              <span>Konfirmasi kata sandi</span>
              <input
                name="confirm"
                type={show ? "text" : "password"}
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </label>
          )}

          {error && <div className="form-error">{error}</div>}

          <Button type="submit" className="full" disabled={loading}>
            {loading ? "Memproses..." : mode === "register" ? "Daftar Sekarang" : "Masuk"}
          </Button>

          {mode === "login" && (
            <div className="demo-credentials">
              <b>Akun demo</b>
              <span>Pelanggan: pelanggan@fyrentcar.id / Demo123!</span>
              <span>Admin: admin@fyrentcar.id / Admin123!</span>
              <span>Pemilik: pemilik@fyrentcar.id / Pemilik123!</span>
            </div>
          )}

          {mode === "login" && (
            <div className="demo-buttons">
              <Button
                variant="secondary"
                type="button"
                onClick={() => fillAndLoginDemo("customer")}
                disabled={loading}
              >
                Demo Pelanggan
              </Button>
              <Button
                variant="secondary"
                type="button"
                onClick={() => fillAndLoginDemo("admin")}
                disabled={loading}
              >
                Demo Admin
              </Button>
            </div>
          )}

          <p className="switch-auth">
            {mode === "register" ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "register" ? "login" : "register")
                setError("")
              }}
            >
              {mode === "register" ? "Masuk" : "Daftar sekarang"}
            </button>
          </p>

          <small className="mock-note">
            Autentikasi terhubung dengan PostgreSQL server dan password terenkripsi bcrypt.
          </small>
        </form>
      </section>
    </main>
  )
}

