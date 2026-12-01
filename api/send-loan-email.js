import nodemailer from "nodemailer";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    if (!process.env.SMTP_USERNAME || !process.env.SMTP_PASSWORD) {
      return res.status(500).json({
        ok: false,
        error: "Missing SMTP_USERNAME or SMTP_PASSWORD in Vercel environment variables."
      });
    }

    const { to, subject, html, text } = req.body || {};
    if (!to || !subject || (!html && !text)) {
      return res.status(400).json({
        ok: false,
        error: "Missing required fields: to, subject, and html/text."
      });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || "false").toLowerCase() === "true",
      requireTLS: true,
      auth: {
        user: process.env.SMTP_USERNAME,
        pass: process.env.SMTP_PASSWORD
      }
    });

    const info = await transporter.sendMail({
      from: `"POWER CAPITAL" <${process.env.SMTP_USERNAME}>`,
      to,
      subject,
      text,
      html
    });

    return res.status(200).json({
      ok: true,
      messageId: info.messageId || `smtp-${Date.now()}`
    });
  } catch (err) {
    console.error("Gmail SMTP send error:", err?.message);
    return res.status(500).json({
      ok: false,
      error: err?.message || "Failed to send email via Gmail SMTP"
    });
  }
}
