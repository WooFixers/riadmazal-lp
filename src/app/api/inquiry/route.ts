import { NextResponse } from "next/server";
import { getDictionary, isValidLocale, type Locale } from "@/locales";

interface InquiryPayload {
  locale?: string;
  checkIn?: string;
  bookingType?: "double" | "group" | "exclusive";
  guests?: number | string;
  fullName?: string;
  email?: string;
  phone?: string;
  notes?: string;
}

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";
const FROM_EMAIL = "contact@riadmazal.com";
const FROM_NAME = "Riad Mazal";
const BCC_EMAIL = "riadmazal@gmail.com";

const CLIENT_CONFIRMATION_COPY: Record<
  Locale,
  { subject: string; greeting: string; body: string; closing: string }
> = {
  en: {
    subject: "We received your New Year's Eve inquiry — Riad Mazal",
    greeting: "Dear",
    body: "Thank you for reaching out to Riad Mazal. We have received your New Year's Eve inquiry and our team will reply shortly with availability and your custom quote.",
    closing: "Warm regards,\nRiad Mazal · Marrakech",
  },
  fr: {
    subject: "Nous avons bien reçu votre demande — Riad Mazal",
    greeting: "Bonjour",
    body: "Merci d'avoir contacté le Riad Mazal. Nous avons bien reçu votre demande pour le Nouvel An et notre équipe vous répondra très prochainement avec les disponibilités et votre devis sur mesure.",
    closing: "Bien cordialement,\nRiad Mazal · Marrakech",
  },
  it: {
    subject: "Abbiamo ricevuto la tua richiesta — Riad Mazal",
    greeting: "Gentile",
    body: "Grazie per aver contattato il Riad Mazal. Abbiamo ricevuto la tua richiesta per Capodanno e il nostro team ti risponderà al più presto con la disponibilità e il tuo preventivo su misura.",
    closing: "Cordiali saluti,\nRiad Mazal · Marrakech",
  },
  es: {
    subject: "Hemos recibido tu consulta — Riad Mazal",
    greeting: "Hola",
    body: "Gracias por contactar con Riad Mazal. Hemos recibido tu solicitud para Nochevieja y nuestro equipo te responderá muy pronto con la disponibilidad y tu presupuesto personalizado.",
    closing: "Un cordial saludo,\nRiad Mazal · Marrakech",
  },
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendBrevoEmail(
  apiKey: string,
  payload: Record<string, unknown>
): Promise<void> {
  const res = await fetch(BREVO_ENDPOINT, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Brevo API error (${res.status}): ${errText}`);
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Email service is not configured (missing BREVO_API_KEY)." },
      { status: 500 }
    );
  }

  let body: InquiryPayload;
  try {
    body = (await request.json()) as InquiryPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const locale: Locale =
    body.locale && isValidLocale(body.locale) ? body.locale : "en";
  const dict = getDictionary(locale);

  const fullName = (body.fullName ?? "").trim();
  const email = (body.email ?? "").trim();
  const phone = (body.phone ?? "").trim();
  const notes = (body.notes ?? "").trim();
  const guests = String(body.guests ?? "2").trim();
  const checkInId = body.checkIn === "dec31" ? "dec31" : "dec30";
  const bookingType =
    body.bookingType === "group" || body.bookingType === "exclusive"
      ? body.bookingType
      : "double";

  if (!fullName || !email || !phone) {
    return NextResponse.json(
      { error: "Full name, email, and phone are required." },
      { status: 400 }
    );
  }

  const checkInLabel =
    dict.experience.dates.find((d) => d.id === checkInId)?.label ?? checkInId;
  const bookingLabel = dict.quote.fields.bookingOptions[bookingType];
  const clientCopy = CLIENT_CONFIRMATION_COPY[locale];

  const adminHtml = `
    <div style="font-family: Georgia, serif; color: #16221b; max-width: 600px; line-height: 1.6;">
      <h2 style="color: #112e1f; margin-bottom: 16px;">New Year's Eve Inquiry — Riad Mazal</h2>
      <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 14px;">
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;"><strong>Guest</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;">${escapeHtml(fullName)}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;"><strong>Email</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;">${escapeHtml(email)}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;"><strong>WhatsApp / Phone</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;">${escapeHtml(phone)}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;"><strong>Check-in dates</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;">${escapeHtml(checkInLabel)}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;"><strong>Booking type</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;">${escapeHtml(bookingLabel)}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;"><strong>Guests</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;">${escapeHtml(guests)}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;"><strong>Language</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5dfd2;">${locale.toUpperCase()}</td></tr>
        <tr><td style="padding: 8px 0;"><strong>Notes</strong></td><td style="padding: 8px 0;">${escapeHtml(notes || "—")}</td></tr>
      </table>
    </div>
  `;

  const clientHtml = `
    <div style="font-family: Georgia, serif; color: #16221b; max-width: 600px; line-height: 1.65;">
      <p>${escapeHtml(clientCopy.greeting)} ${escapeHtml(fullName)},</p>
      <p>${escapeHtml(clientCopy.body)}</p>
      <div style="background: #f7f4ee; border: 1px solid #e5dfd2; padding: 16px; margin: 20px 0; font-family: Arial, sans-serif; font-size: 13px;">
        <p style="margin: 0 0 6px;"><strong>${escapeHtml(dict.quote.fields.checkIn)}:</strong> ${escapeHtml(checkInLabel)}</p>
        <p style="margin: 0 0 6px;"><strong>${escapeHtml(dict.quote.fields.bookingType)}:</strong> ${escapeHtml(bookingLabel)}</p>
        <p style="margin: 0;"><strong>${escapeHtml(dict.quote.fields.guests)}:</strong> ${escapeHtml(guests)}</p>
      </div>
      <p style="font-size: 13px; color: #5a635d;">WhatsApp: +212 6 61 14 87 83</p>
      <p style="white-space: pre-line;">${escapeHtml(clientCopy.closing)}</p>
    </div>
  `;

  try {
    await Promise.all([
      sendBrevoEmail(apiKey, {
        sender: { name: FROM_NAME, email: FROM_EMAIL },
        to: [{ email: FROM_EMAIL, name: FROM_NAME }],
        bcc: [{ email: BCC_EMAIL }],
        replyTo: { email, name: fullName },
        subject: `New Year's Eve Inquiry (${locale.toUpperCase()}) — ${fullName}`,
        htmlContent: adminHtml,
      }),
      sendBrevoEmail(apiKey, {
        sender: { name: FROM_NAME, email: FROM_EMAIL },
        to: [{ email, name: fullName }],
        replyTo: { email: FROM_EMAIL, name: FROM_NAME },
        subject: clientCopy.subject,
        htmlContent: clientHtml,
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to send inquiry emails via Brevo:", error);
    return NextResponse.json(
      { error: "Unable to send your inquiry right now. Please try WhatsApp." },
      { status: 502 }
    );
  }
}
