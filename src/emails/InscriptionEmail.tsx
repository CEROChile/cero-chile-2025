import * as React from "react";
import { Html, Head, Preview, Body, Container, Text, Link, Hr } from "@react-email/components";
export function InscriptionEmail({
  name, courseTitle, courseDates, payLink, siteUrl,
}: { name: string; courseTitle: string; courseDates: string; payLink?: string | null; siteUrl: string; }) {
  return (
    <Html>
      <Head />
      <Preview>Inscripción recibida · {courseTitle}</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ backgroundColor: "#ffffff", margin: "24px auto", padding: "24px", borderRadius: 8, maxWidth: 600 }}>
          <Text style={{ fontSize: 18, fontWeight: 700 }}>Hola {name || "participante"},</Text>
          <Text>Hemos recibido tu inscripción para <b>{courseTitle}</b> ({courseDates}).</Text>
          {payLink ? (
            <Text>Para completar tu registro, paga aquí: <Link href={payLink}>Pagar inscripción</Link></Text>
          ) : (
            <Text>El pago será validado por el equipo. Si ya pagaste por transferencia u OC, ignora este paso.</Text>
          )}
          <Hr />
          <Text>Puedes ver tus cursos en <Link href={siteUrl}>{siteUrl}</Link>.</Text>
          <Text>Equipo CERO Chile</Text>
        </Container>
      </Body>
    </Html>
  );
}
