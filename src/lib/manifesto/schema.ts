/**
 * Validation for the manifesto (términos y condiciones) form.
 * One schema shared by the browser form and the server action, so both sides
 * enforce exactly the same rules.
 */
import { z } from "zod";

const MAX_SIGNATURE_LENGTH = 400_000; // ~300 KB of PNG as base64.

const name = (message: string) => z.string().trim().min(3, message).max(120, "Máximo 120 caracteres.");

const phone = z
  .string()
  .trim()
  .max(30, "Teléfono demasiado largo.")
  .refine((v) => v.replace(/\D/g, "").length >= 10, "Escribe un teléfono de 10 dígitos.");

export const WALK_OPTIONS = ["si", "no"] as const;

export const manifestoSchema = z.object({
  // Tutor y mascota
  tutor: name("Escribe tu nombre completo."),
  tutorTelefono: phone,
  tutorEmail: z.union([z.literal(""), z.email("Revisa el formato del correo.")]).optional(),
  nombreMascota: z.string().trim().min(1, "Escribe el nombre de tu perrito.").max(60, "Máximo 60 caracteres."),
  raza: z.string().trim().min(2, "Escribe la raza (o «Mestizo»).").max(60, "Máximo 60 caracteres."),

  // Cláusula 5: veterinario y contactos
  veterinarioNombre: name("Escribe el nombre del veterinario o clínica."),
  veterinarioTelefono: phone,
  veterinarioDireccion: z.string().trim().min(8, "Escribe la dirección del veterinario.").max(200, "Máximo 200 caracteres."),
  contacto1Nombre: name("Escribe el nombre del contacto principal."),
  contacto1Telefono: phone,
  contacto2Nombre: name("Escribe el nombre del contacto alterno."),
  contacto2Telefono: phone,
  presupuestoAutorizado: z
    .number({ error: "Escribe el monto que autorizas." })
    .int("Usa un monto sin centavos.")
    .min(1, "El monto debe ser mayor a $0.")
    .max(1_000_000, "Revisa el monto."),

  // Cláusula 8: paseos colectivos
  aceptaPaseo: z.enum(WALK_OPTIONS, { error: "Elige si aceptas o no los paseos." }),

  // Cláusula 11: declaración de salud
  manifestacionFinal: z.string().trim().max(1000, "Máximo 1000 caracteres.").optional(),

  // Firma y aceptación
  firma: z
    .string({ error: "Dibuja tu firma en el recuadro." })
    .startsWith("data:image/png;base64,", "Dibuja tu firma en el recuadro.")
    .max(MAX_SIGNATURE_LENGTH, "La firma es demasiado grande; bórrala y vuelve a firmar."),
  acepta: z.literal(true, { error: "Debes aceptar el manifiesto para continuar." }),

  /** Honeypot: invisible to people, bots fill it. */
  empresa: z.string().max(200).optional(),
});

export type ManifestoInput = z.infer<typeof manifestoSchema>;
