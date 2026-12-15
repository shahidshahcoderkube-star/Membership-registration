import nodemailer from "nodemailer";

/**
 * Creates a configured Nodemailer SMTP transporter from environment variables.
 * Defaults to Office 365 STARTTLS (smtp.office365.com:587) when host/port are not set.
 */
export function createSmtpTransporter() {
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === "true";

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.office365.com",
    port,
    secure,
    requireTLS: !secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
  });
}
