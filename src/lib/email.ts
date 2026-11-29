import nodemailer from "nodemailer"

interface EmailOptions {
  to: string
  subject: string
  text: string
  html?: string
}

export async function sendEmail({ to, subject, text, html }: EmailOptions): Promise<boolean> {
  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const port = Number(process.env.SMTP_PORT) || 587
  const from = process.env.SMTP_FROM || "FY Rent Car <no-reply@fyrentcar.id>"

  // Fallback logging ke konsol jika SMTP belum diatur
  if (!host || !user || !pass) {
    console.log(`[EMAIL NOTIFICATION] (Simulasi SMTP belum aktif)`)
    console.log(`To: ${to}`)
    console.log(`Subject: ${subject}`)
    console.log(`Body: ${text}`)
    return true
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    })

    await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html: html || `<p>${text.replace(/\n/g, "<br/>")}</p>`,
    })

    return true
  } catch (error) {
    console.error("[EMAIL ERROR] Gagal mengirim email:", error)
    return false
  }
}
