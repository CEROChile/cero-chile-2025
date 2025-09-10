import * as React from "react";
import { Html, Head, Preview, Body, Container, Text, Link, Hr } from "@react-email/components";

export function PaymentConfirmedEmail({
  name, courseTitle, courseDates, siteUrl,
}: { name: string; courseTitle: string; courseDates: string; siteUrl: string; }) {
  return (
    <Html>
      <Head />
      <Preview>Pago confirmado · {courseTitle}</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ backgroundColor: "#ffffff", margin: "24px auto", padding: "24px", borderRadius: 8, maxWidth: 600 }}>
          <Text style={{ fontSize: 18, fontWeight: 700 }}>¡Pago confirmado, {name || "participante"}! 🎉</Text>
          <Text>
            Tu pago para <b>{courseTitle}</b> ({courseDates}) fue confirmado. Ya tienes acceso al material del curso cuando esté disponible.
          </Text>
          <Text>
            Podrás acceder a la galería y recursos desde tu cuenta en <Link href={siteUrl}>{siteUrl}</Link>.
          </Text>
          <Hr />
          <Text>Nos vemos en el curso 👋</Text>
          <Text>Equipo CERO Chile</Text>
        </Container>
      </Body>
    </Html>
  );
}
