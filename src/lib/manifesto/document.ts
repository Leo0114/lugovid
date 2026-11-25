/**
 * Turns the manifesto source (src/constants/manifesto.ts) plus a tutor's
 * answers into a filled document. Pure functions: the terms page, the PDF and
 * the email all render from these, so the wording never drifts between them.
 */
import { MANIFESTO_CLAUSES, type ManifestoFormData } from "@/constants/manifesto";
import { pesosEnLetras } from "./numero-a-letras";
import type { ManifestoInput } from "./schema";

export type ManifestoField = keyof ManifestoFormData;

/** What each blank asks for, shown on the terms page before it's filled. */
export const FIELD_LABELS: Record<ManifestoField, string> = {
  fecha: "fecha",
  tutor: "nombre del tutor",
  nombreMascota: "nombre de la mascota",
  raza: "raza",
  veterinarioNombre: "nombre del veterinario",
  veterinarioTelefono: "teléfono del veterinario",
  veterinarioDireccion: "dirección del veterinario",
  contactoEmergencia1: "contacto principal",
  contactoEmergencia2: "contacto alterno",
  presupuestoAutorizado: "monto",
  presupuestoAutorizadoLetra: "monto con letra",
  aceptaPaseo: "acepto / no acepto",
  manifestacionFinal: "declaración de salud",
  firmaTutor: "nombre y firma",
};

export const WALK_LABELS = {
  si: "SÍ acepto que lleven a pasear a mi perro",
  no: "NO acepto que lleven a pasear a mi perro",
} as const;

export const NO_HEALTH_NOTES = "Mi mascota no presenta ninguna enfermedad ni requiere indicaciones especiales.";

export type Segment = { kind: "text"; value: string } | { kind: "field"; key: ManifestoField; value: string };

const PLACEHOLDER = /\{\{(\w+)\}\}/g;

/** "5.- Autorizo…" → "Autorizo…": the number is rendered on its own. */
export const clauseBody = (text: string) => text.replace(/^\d+\.-\s*/, "");

/** Splits a clause into literal text and fields; `data` fills the fields when given. */
export function segmentClause(text: string, data?: Partial<ManifestoFormData>): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const match of text.matchAll(PLACEHOLDER)) {
    const key = match[1] as ManifestoField;
    if (match.index > last) out.push({ kind: "text", value: text.slice(last, match.index) });
    out.push({ kind: "field", key, value: data?.[key] ?? "" });
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push({ kind: "text", value: text.slice(last) });
  return out;
}

const mxInteger = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 });

export const formatLongDate = (date: Date) =>
  new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Mexico_City",
  }).format(date);

const contact = (name: string, phone: string) => `${name.trim()} (tel. ${phone.trim()})`;

/** The values that go into every `{{placeholder}}` of the manifesto. */
export function toManifestoData(input: ManifestoInput, signedAt: Date): ManifestoFormData {
  return {
    fecha: formatLongDate(signedAt),
    tutor: input.tutor.trim(),
    nombreMascota: input.nombreMascota.trim(),
    raza: input.raza.trim(),
    veterinarioNombre: input.veterinarioNombre.trim(),
    veterinarioTelefono: input.veterinarioTelefono.trim(),
    veterinarioDireccion: input.veterinarioDireccion.trim(),
    contactoEmergencia1: contact(input.contacto1Nombre, input.contacto1Telefono),
    contactoEmergencia2: contact(input.contacto2Nombre, input.contacto2Telefono),
    presupuestoAutorizado: mxInteger.format(input.presupuestoAutorizado),
    presupuestoAutorizadoLetra: pesosEnLetras(input.presupuestoAutorizado),
    aceptaPaseo: WALK_LABELS[input.aceptaPaseo],
    manifestacionFinal: input.manifestacionFinal?.trim() || NO_HEALTH_NOTES,
    firmaTutor: input.tutor.trim(),
  };
}

export interface FilledClause {
  number: number;
  heading: string;
  segments: Segment[];
}

export const fillClauses = (data: ManifestoFormData): FilledClause[] =>
  MANIFESTO_CLAUSES.map((c) => ({
    number: c.number,
    heading: c.heading,
    segments: segmentClause(clauseBody(c.text), data),
  }));

/** "LV-20261125-4821": readable, sortable by date, hard to guess. */
export function createFolio(date: Date): string {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" })
    .format(date)
    .replaceAll("-", "");
  const random = crypto.getRandomValues(new Uint16Array(1))[0] % 10_000;
  return `LV-${ymd}-${String(random).padStart(4, "0")}`;
}
