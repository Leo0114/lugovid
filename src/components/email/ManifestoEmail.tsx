/**
 * Email sent when a tutor signs the manifesto. Table layout and inline styles
 * only, so it renders the same in Gmail, Outlook and Apple Mail. Rendered to
 * static markup on the server; React escapes every value.
 */
import type { CSSProperties } from "react";
import type { ManifestoFormData } from "@/constants/manifesto";

export interface ManifestoEmailProps {
  folio: string;
  data: ManifestoFormData;
  tutorTelefono: string;
  tutorEmail?: string;
  /** "business": the LugoVID inbox. "tutor": the copy for the tutor. */
  audience: "business" | "tutor";
}

const C = {
  canvas: "#f1f8f8",
  panel: "#ffffff",
  ink: "#0c2230",
  muted: "#4b6470",
  line: "#cfe3e4",
  brand: "#16698a",
  deep: "#0b2430",
  soft: "#e9f4f4",
};

const font = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const s = {
  body: { margin: 0, padding: "32px 12px", backgroundColor: C.canvas, fontFamily: font } as CSSProperties,
  card: { maxWidth: 600, margin: "0 auto", backgroundColor: C.panel, borderRadius: 16, border: `1px solid ${C.line}`, overflow: "hidden" } as CSSProperties,
  head: { backgroundColor: C.deep, padding: "28px 32px", color: "#ffffff" } as CSSProperties,
  eyebrow: { margin: 0, fontSize: 12, fontWeight: 600, color: "#8fd3e8" } as CSSProperties,
  title: { margin: "8px 0 0", fontSize: 22, lineHeight: 1.3, fontWeight: 700, color: "#ffffff" } as CSSProperties,
  sub: { margin: "6px 0 0", fontSize: 13, color: "rgba(255,255,255,0.75)" } as CSSProperties,
  section: { padding: "24px 32px 8px" } as CSSProperties,
  h2: { margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: C.brand } as CSSProperties,
  label: { padding: "8px 0", fontSize: 12, color: C.muted, verticalAlign: "top", width: "42%" } as CSSProperties,
  value: { padding: "8px 0", fontSize: 14, color: C.ink, fontWeight: 600, verticalAlign: "top" } as CSSProperties,
  note: { margin: "16px 32px 24px", padding: "14px 16px", backgroundColor: C.soft, borderRadius: 12, fontSize: 13, lineHeight: 1.6, color: C.ink } as CSSProperties,
  foot: { padding: "18px 32px", borderTop: `1px solid ${C.line}`, fontSize: 12, lineHeight: 1.6, color: C.muted } as CSSProperties,
};

function Rows({ rows }: { rows: [string, string | undefined][] }) {
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{ borderCollapse: "collapse" }}>
      <tbody>
        {rows
          .filter(([, v]) => v)
          .map(([label, value]) => (
            <tr key={label} style={{ borderBottom: `1px solid ${C.line}` }}>
              <td style={s.label}>{label}</td>
              <td style={s.value}>{value}</td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}

export function ManifestoEmail({ folio, data, tutorTelefono, tutorEmail, audience }: ManifestoEmailProps) {
  const isTutor = audience === "tutor";
  return (
    <div style={s.body}>
      <div style={s.card}>
        <div style={s.head}>
          <p style={s.eyebrow}>LugoVID · Estancia Canina</p>
          <h1 style={s.title}>
            {isTutor ? `Gracias, ${data.tutor}. Recibimos tu manifiesto.` : `Nuevo manifiesto firmado: ${data.nombreMascota}`}
          </h1>
          <p style={s.sub}>
            Folio {folio} · {data.fecha}
          </p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>Tutor y mascota</h2>
          <Rows
            rows={[
              ["Tutor", data.tutor],
              ["Teléfono", tutorTelefono],
              ["Correo", tutorEmail],
              ["Mascota", data.nombreMascota],
              ["Raza", data.raza],
            ]}
          />
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>Emergencias (cláusula 5)</h2>
          <Rows
            rows={[
              ["Veterinario", data.veterinarioNombre],
              ["Teléfono del veterinario", data.veterinarioTelefono],
              ["Dirección del veterinario", data.veterinarioDireccion],
              ["Contacto principal", data.contactoEmergencia1],
              ["Contacto alterno", data.contactoEmergencia2],
              ["Presupuesto autorizado", `$${data.presupuestoAutorizado} (${data.presupuestoAutorizadoLetra} 00/100)`],
            ]}
          />
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>Paseos y salud</h2>
          <Rows
            rows={[
              ["Paseos colectivos (cláusula 8)", data.aceptaPaseo],
              ["Declaración de salud (cláusula 11)", data.manifestacionFinal],
            ]}
          />
        </div>

        <p style={s.note}>
          {isTutor
            ? "Adjuntamos tu manifiesto firmado en PDF. Guárdalo: lo revisaremos contigo al recibir a tu perrito."
            : "El manifiesto completo, con las 11 cláusulas llenas y la firma del tutor, va adjunto en PDF."}
        </p>

        <div style={s.foot}>
          LugoVID · Av. Niños Héroes 1275, La Oriental Sur, Colima · Tel. (312) 593-8264
        </div>
      </div>
    </div>
  );
}

/** Plain-text twin for clients that block HTML. */
export function manifestoEmailText({ folio, data, tutorTelefono, tutorEmail }: ManifestoEmailProps) {
  return [
    `Manifiesto LugoVID · Folio ${folio} · ${data.fecha}`,
    "",
    `Tutor: ${data.tutor}`,
    `Teléfono: ${tutorTelefono}`,
    tutorEmail ? `Correo: ${tutorEmail}` : null,
    `Mascota: ${data.nombreMascota} (${data.raza})`,
    "",
    `Veterinario: ${data.veterinarioNombre} · ${data.veterinarioTelefono} · ${data.veterinarioDireccion}`,
    `Contacto principal: ${data.contactoEmergencia1}`,
    `Contacto alterno: ${data.contactoEmergencia2}`,
    `Presupuesto autorizado: $${data.presupuestoAutorizado} (${data.presupuestoAutorizadoLetra} 00/100)`,
    `Paseos colectivos: ${data.aceptaPaseo}`,
    `Declaración de salud: ${data.manifestacionFinal}`,
    "",
    "El manifiesto firmado va adjunto en PDF.",
  ]
    .filter((line) => line !== null)
    .join("\n");
}
