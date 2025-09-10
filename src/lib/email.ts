import { Resend } from "resend";
import { render } from "@react-email/render";
import { InscriptionEmail } from "../emails/InscriptionEmail";
import { PaymentConfirmedEmail } from "../emails/PaymentConfirmedEmail";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendInscriptionEmail(params: {
  to: string;
  name: string;
  courseTitle: string;
  courseDates: string;
  payLink?: string | null;
}) {
  const html = render(
    InscriptionEmail({
      name: params.name,
      courseTitle: params.courseTitle,
      courseDates: params.courseDates,
      payLink: params.payLink,
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    })
  );

  await resend.emails.send({
    from: process.env.EMAIL_FROM || "no-reply@example.com",
    to: params.to,
    subject: `Inscripción recibida · ${params.courseTitle}`,
    html,
  });
}

export async function sendPaymentConfirmedEmail(params: {
  to: string;
  name: string;
  courseTitle: string;
  courseDates: string;
}) {
  const html = render(
    PaymentConfirmedEmail({
      name: params.name,
      courseTitle: params.courseTitle,
      courseDates: params.courseDates,
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    })
  );

  await resend.emails.send({
    from: process.env.EMAIL_FROM || "no-reply@example.com",
    to: params.to,
    subject: `Pago confirmado · ${params.courseTitle}`,
    html,
  });
}
