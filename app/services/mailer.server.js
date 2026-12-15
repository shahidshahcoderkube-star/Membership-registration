import nodemailer from "nodemailer";

/**
 * Sends an email using Microsoft Graph API (Client Credentials flow).
 */
async function sendViaMicrosoftGraph({ from, to, subject, html }) {
  const tenantId = process.env.MS_TENANT_ID;
  const clientId = process.env.MS_CLIENT_ID;
  const clientSecret = process.env.MS_CLIENT_SECRET;

  const tokenRes = await fetch(
    `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        scope: "https://graph.microsoft.com/.default",
        grant_type: "client_credentials",
      }),
      signal: AbortSignal.timeout(10000),
    }
  );

  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    const err = new Error(
      tokenData.error_description || tokenData.error || "Failed to get Microsoft Graph token"
    );
    err.code = "MS_GRAPH_AUTH";
    err.responseCode = tokenRes.status;
    throw err;
  }

  const mailRes = await fetch(
    `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/sendMail`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: {
          subject,
          body: {
            contentType: "HTML",
            content: html,
          },
          toRecipients: [
            {
              emailAddress: {
                address: to,
              },
            },
          ],
        },
        saveToSentItems: true,
      }),
      signal: AbortSignal.timeout(10000),
    }
  );

  if (!mailRes.ok) {
    const errBody = await mailRes.text();
    const err = new Error(`Microsoft Graph sendMail failed (${mailRes.status}): ${errBody}`);
    err.code = "MS_GRAPH_SEND";
    err.responseCode = mailRes.status;
    err.response = errBody;
    throw err;
  }
}

/**
 * Creates a configured Nodemailer SMTP transporter from environment variables.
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

/**
 * Sends an email via Microsoft Graph API if MS_TENANT_ID/MS_CLIENT_ID/MS_CLIENT_SECRET
 * are configured, otherwise falls back to Nodemailer SMTP.
 */
export async function sendEmail({ to, subject, text, html }) {
  const from = process.env.SMTP_USER;

  if (process.env.MS_TENANT_ID && process.env.MS_CLIENT_ID && process.env.MS_CLIENT_SECRET) {
    if (!from) {
      throw new Error("Missing SMTP_USER (sender email address) for Microsoft Graph.");
    }
    await sendViaMicrosoftGraph({ from, to, subject, html });
    return;
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    const err = new Error("Missing email credentials.");
    err.code = "MISSING_CREDENTIALS";
    throw err;
  }

  const transporter = createSmtpTransporter();
  await transporter.sendMail({ from, to, subject, text, html });
}
