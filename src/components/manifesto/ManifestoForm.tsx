import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Controller, useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaFilePdf,
  FaInfoCircle,
  FaPaperPlane,
  FaPen,
  FaSpinner,
  FaWhatsapp,
} from "react-icons/fa";
import { manifestoSchema, type ManifestoInput } from "@/lib/manifesto/schema";
import { pesosEnLetras } from "@/lib/manifesto/numero-a-letras";
import { WALK_LABELS } from "@/lib/manifesto/document";
import { submitManifesto } from "@/lib/manifesto/submit";
import { waLink } from "@/lib/contact";
import SignaturePad from "./SignaturePad";

type FieldName = keyof ManifestoInput;

/** Order the page scrolls through when several fields fail at once. */
const FIELD_ORDER: FieldName[] = [
  "tutor",
  "tutorTelefono",
  "tutorEmail",
  "nombreMascota",
  "raza",
  "veterinarioNombre",
  "veterinarioTelefono",
  "veterinarioDireccion",
  "contacto1Nombre",
  "contacto1Telefono",
  "contacto2Nombre",
  "contacto2Telefono",
  "presupuestoAutorizado",
  "aceptaPaseo",
  "manifestacionFinal",
  "firma",
  "acepta",
];

const inputBase =
  "w-full rounded-xl bg-canvas px-4 py-3 text-base text-ink ring-1 ring-line placeholder:text-muted transition-shadow focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm";
const invalidRing = " ring-rose-500/70 dark:ring-rose-400/70";

interface Success {
  folio: string;
  fileName: string;
  pdfUrl: string;
  copySent: boolean;
  email?: string;
  dogName: string;
}

/* ------------------------------------------------------------------ */

function Field({
  id,
  label,
  error,
  hint,
  optional,
  className = "",
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {optional && <span className="ml-1.5 text-[13px] font-normal text-muted">(opcional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[13px] font-medium text-rose-700 dark:text-rose-400">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-[13px] text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function Group({ n, title, desc, children }: { n: number; title: string; desc?: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="contents">
        <span className="flex items-start gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[13px] font-bold tabular-nums text-primary-ink dark:bg-primary/20">
            {n}
          </span>
          <span className="min-w-0 pt-0.5">
            <span className="block text-base font-bold text-ink">{title}</span>
            {desc && <span className="mt-0.5 block text-sm text-muted">{desc}</span>}
          </span>
        </span>
      </legend>
      {/* Margins don't apply to a `display: contents` legend, so the gap lives here. */}
      <div className="mt-5 space-y-5">{children}</div>
    </fieldset>
  );
}

const base64ToBlobUrl = (base64: string) => {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
};

/* ------------------------------------------------------------------ */

export default function ManifestoForm() {
  const uid = useId();
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<Success | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const formTopRef = useRef<HTMLDivElement | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<ManifestoInput>({
    resolver: zodResolver(manifestoSchema),
    mode: "onTouched",
    defaultValues: {
      tutor: "",
      tutorTelefono: "",
      tutorEmail: "",
      nombreMascota: "",
      raza: "",
      veterinarioNombre: "",
      veterinarioTelefono: "",
      veterinarioDireccion: "",
      contacto1Nombre: "",
      contacto1Telefono: "",
      contacto2Nombre: "",
      contacto2Telefono: "",
      manifestacionFinal: "",
      empresa: "",
    },
  });

  // Free the PDF blob when it's replaced or the component unmounts.
  useEffect(() => () => void (success && URL.revokeObjectURL(success.pdfUrl)), [success]);

  useEffect(() => {
    if (success) requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, [success]);

  const amount = watch("presupuestoAutorizado");
  const amountWords =
    Number.isInteger(amount) && amount > 0 && amount <= 1_000_000 ? `${pesosEnLetras(amount)} 00/100 M.N.` : null;

  const err = (name: FieldName) => errors[name]?.message;
  const a11y = (name: FieldName, hasHint = false) => {
    const id = `${uid}-${name}`;
    return {
      id,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${id}-error` : hasHint ? `${id}-hint` : undefined,
    };
  };
  const cls = (name: FieldName, extra = "") => inputBase + extra + (errors[name] ? invalidRing : "");

  const focusFirstError = (found: FieldErrors<ManifestoInput>) => {
    const first = FIELD_ORDER.find((f) => found[f]);
    if (!first) return;
    const el = document.getElementById(`${uid}-${first}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.focus({ preventScroll: true });
  };

  /** Sending is off until LugoVID has its inbox; see src/lib/manifesto/submit.ts. */
  const canSend = submitManifesto !== null;

  const onSubmit = async (values: ManifestoInput) => {
    setServerError(null);
    if (!submitManifesto) return;
    try {
      const receipt = await submitManifesto(values);
      setSuccess({
        folio: receipt.folio,
        fileName: receipt.fileName,
        pdfUrl: receipt.pdfBase64 ? base64ToBlobUrl(receipt.pdfBase64) : "",
        copySent: receipt.copySent,
        email: values.tutorEmail || undefined,
        dogName: values.nombreMascota,
      });
    } catch (error) {
      setServerError(
        error instanceof Error && error.message ? error.message : "No pudimos enviar tu documento. Intenta de nuevo.",
      );
    }
  };

  const startOver = () => {
    reset();
    setSuccess(null);
    requestAnimationFrame(() => formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const errorCount = Object.keys(errors).length;

  /* ---------------- Success ---------------- */

  if (success) {
    return (
      <div ref={resultRef} className="mx-auto max-w-3xl scroll-mt-24">
        <div className="rounded-3xl bg-panel p-6 shadow-e2 ring-1 ring-line sm:p-10" role="status">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary/15 text-2xl text-secondary-ink">
              <FaCheckCircle aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-xl font-extrabold tracking-tight text-balance text-ink sm:text-2xl">
                Listo, recibimos el manifiesto de {success.dogName}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Folio <strong className="font-semibold tabular-nums text-ink">{success.folio}</strong>. Ya está en el
                correo de LugoVID
                {success.copySent && success.email ? (
                  <>
                    {" "}y enviamos una copia a <strong className="text-ink">{success.email}</strong>
                  </>
                ) : null}
                .
              </p>
              {success.email && !success.copySent && (
                <p className="mt-2 text-[13px] text-muted">
                  No pudimos enviar la copia a tu correo; descarga el PDF para conservarlo.
                </p>
              )}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {success.pdfUrl && (
              <a href={success.pdfUrl} download={success.fileName} className="btn btn-primary h-12 w-full">
                <FaFilePdf aria-hidden="true" />
                Descargar PDF
              </a>
            )}
            <a
              href={waLink(`Hola LugoVID, acabo de firmar el manifiesto de ${success.dogName}. Folio: ${success.folio}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn h-12 w-full bg-[#25D366] text-[#06361b] hover:bg-[#2ee072]"
            >
              <FaWhatsapp className="text-lg" aria-hidden="true" />
              Avisar por WhatsApp
            </a>
          </div>

          <button
            type="button"
            onClick={startOver}
            className="press mt-6 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[13px] font-semibold text-ink ring-1 ring-line hover:bg-panel-alt"
          >
            <FaPen className="text-[11px]" aria-hidden="true" />
            Llenar otro manifiesto
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- Form ---------------- */

  return (
    <div ref={formTopRef} className="mx-auto max-w-3xl scroll-mt-24">
      <form
        onSubmit={handleSubmit(onSubmit, focusFirstError)}
        noValidate
        aria-busy={isSubmitting}
        className="relative space-y-10 rounded-3xl bg-panel p-5 shadow-e2 ring-1 ring-line sm:p-8 lg:p-10"
      >
        {/* Honeypot */}
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
          <label>
            Empresa
            <input type="text" tabIndex={-1} autoComplete="off" {...register("empresa")} />
          </label>
        </div>

        <Group n={1} title="Tutor y mascota">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            <Field id={`${uid}-tutor`} label="Nombre completo del tutor" error={err("tutor")}>
              <input type="text" autoComplete="name" placeholder="Ej. Sofía Martínez Gómez" className={cls("tutor")} {...a11y("tutor")} {...register("tutor")} />
            </Field>
            <Field id={`${uid}-tutorTelefono`} label="Teléfono / WhatsApp" error={err("tutorTelefono")}>
              <input type="tel" inputMode="tel" autoComplete="tel" placeholder="Ej. 312 123 4567" className={cls("tutorTelefono")} {...a11y("tutorTelefono")} {...register("tutorTelefono")} />
            </Field>
            <Field
              id={`${uid}-tutorEmail`}
              label="Correo electrónico"
              optional
              hint={canSend ? "Te enviamos una copia del PDF firmado." : undefined}
              error={err("tutorEmail")}
              className="sm:col-span-2"
            >
              <input type="email" inputMode="email" autoComplete="email" placeholder="Ej. sofia@correo.com" className={cls("tutorEmail")} {...a11y("tutorEmail", true)} {...register("tutorEmail")} />
            </Field>
            <Field id={`${uid}-nombreMascota`} label="Nombre de la mascota" error={err("nombreMascota")}>
              <input type="text" placeholder="Ej. Bruno" className={cls("nombreMascota")} {...a11y("nombreMascota")} {...register("nombreMascota")} />
            </Field>
            <Field id={`${uid}-raza`} label="Raza" error={err("raza")}>
              <input type="text" placeholder="Ej. Golden Retriever, Mestizo" className={cls("raza")} {...a11y("raza")} {...register("raza")} />
            </Field>
          </div>
        </Group>

        <Group n={2} title="Veterinario de confianza" desc="A donde llevaremos a tu perrito si surge una emergencia (cláusula 5).">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            <Field id={`${uid}-veterinarioNombre`} label="Veterinario o clínica" error={err("veterinarioNombre")}>
              <input type="text" placeholder="Ej. Dra. Ana López / Clínica Huellitas" className={cls("veterinarioNombre")} {...a11y("veterinarioNombre")} {...register("veterinarioNombre")} />
            </Field>
            <Field id={`${uid}-veterinarioTelefono`} label="Teléfono del veterinario" error={err("veterinarioTelefono")}>
              <input type="tel" inputMode="tel" placeholder="Ej. 312 555 1234" className={cls("veterinarioTelefono")} {...a11y("veterinarioTelefono")} {...register("veterinarioTelefono")} />
            </Field>
            <Field id={`${uid}-veterinarioDireccion`} label="Dirección del veterinario" error={err("veterinarioDireccion")} className="sm:col-span-2">
              <input type="text" autoComplete="off" placeholder="Calle, número y colonia" className={cls("veterinarioDireccion")} {...a11y("veterinarioDireccion")} {...register("veterinarioDireccion")} />
            </Field>
          </div>
        </Group>

        <Group n={3} title="Contactos de emergencia" desc="Primero llamamos al principal; si no responde, al alterno, quien podrá tomar decisiones sobre tu mascota.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            <Field id={`${uid}-contacto1Nombre`} label="Contacto principal" error={err("contacto1Nombre")}>
              <input type="text" placeholder="Nombre completo" className={cls("contacto1Nombre")} {...a11y("contacto1Nombre")} {...register("contacto1Nombre")} />
            </Field>
            <Field id={`${uid}-contacto1Telefono`} label="Teléfono del contacto principal" error={err("contacto1Telefono")}>
              <input type="tel" inputMode="tel" placeholder="Ej. 312 123 4567" className={cls("contacto1Telefono")} {...a11y("contacto1Telefono")} {...register("contacto1Telefono")} />
            </Field>
            <Field id={`${uid}-contacto2Nombre`} label="Contacto alterno" error={err("contacto2Nombre")}>
              <input type="text" placeholder="Nombre completo" className={cls("contacto2Nombre")} {...a11y("contacto2Nombre")} {...register("contacto2Nombre")} />
            </Field>
            <Field id={`${uid}-contacto2Telefono`} label="Teléfono del contacto alterno" error={err("contacto2Telefono")}>
              <input type="tel" inputMode="tel" placeholder="Ej. 312 987 6543" className={cls("contacto2Telefono")} {...a11y("contacto2Telefono")} {...register("contacto2Telefono")} />
            </Field>
          </div>
        </Group>

        <Group n={4} title="Presupuesto para emergencias" desc="Monto máximo que autorizas para atender una emergencia. Se garantiza con un pagaré que se te devuelve al recoger a tu perrito.">
          <Field
            id={`${uid}-presupuestoAutorizado`}
            label="Monto autorizado (MXN)"
            error={err("presupuestoAutorizado")}
            hint={amountWords ?? "Escribe el monto sin centavos."}
          >
            <div className="relative sm:max-w-xs">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-muted sm:text-sm" aria-hidden="true">
                $
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                placeholder="1500"
                className={cls("presupuestoAutorizado", " pl-8 tabular-nums")}
                {...a11y("presupuestoAutorizado", true)}
                {...register("presupuestoAutorizado", { valueAsNumber: true })}
              />
            </div>
          </Field>
        </Group>

        <Group n={5} title="Paseos colectivos" desc="Paseos de 15 minutos junto con los demás perritos (cláusula 8).">
          <div
            role="radiogroup"
            aria-labelledby={`${uid}-walk-label`}
            aria-describedby={errors.aceptaPaseo ? `${uid}-aceptaPaseo-error` : undefined}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <span id={`${uid}-walk-label`} className="sr-only">
              ¿Aceptas que lleven a pasear a tu perro?
            </span>
            {(["si", "no"] as const).map((option) => (
              <label
                key={option}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl bg-canvas p-4 ring-1 transition-shadow has-[:checked]:ring-2 has-[:checked]:ring-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary ${
                  errors.aceptaPaseo ? "ring-rose-500/70" : "ring-line"
                }`}
              >
                <input
                  type="radio"
                  value={option}
                  id={option === "si" ? `${uid}-aceptaPaseo` : undefined}
                  className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-primary"
                  {...register("aceptaPaseo")}
                />
                <span className="text-sm leading-relaxed text-ink">{WALK_LABELS[option]}</span>
              </label>
            ))}
          </div>
          {errors.aceptaPaseo && (
            <p id={`${uid}-aceptaPaseo-error`} className="text-[13px] font-medium text-rose-700 dark:text-rose-400">
              {errors.aceptaPaseo.message}
            </p>
          )}
        </Group>

        <Group n={6} title="Salud de tu mascota" desc="Enfermedades, medicamentos o indicaciones que debamos conocer (cláusula 11).">
          <Field
            id={`${uid}-manifestacionFinal`}
            label="Declaración de salud"
            optional
            hint="Si lo dejas vacío, declaras que tu mascota no presenta ninguna enfermedad."
            error={err("manifestacionFinal")}
          >
            <textarea
              rows={3}
              placeholder="Ej. Toma medicamento para la tiroides a las 8:00 am; dejo la dosis y la receta."
              className={cls("manifestacionFinal", " min-h-24 resize-y")}
              {...a11y("manifestacionFinal", true)}
              {...register("manifestacionFinal")}
            />
          </Field>
        </Group>

        <Group n={7} title="Firma del tutor">
          <Controller
            control={control}
            name="firma"
            render={({ field }) => (
              <SignaturePad
                id={`${uid}-firma`}
                value={field.value ?? null}
                onChange={(v) => {
                  field.onChange(v ?? undefined);
                  field.onBlur();
                }}
                invalid={!!errors.firma}
                describedBy={errors.firma ? `${uid}-firma-error` : undefined}
              />
            )}
          />
          {errors.firma ? (
            <p id={`${uid}-firma-error`} className="text-[13px] font-medium text-rose-700 dark:text-rose-400">
              {errors.firma.message}
            </p>
          ) : (
            <p className="text-[13px] text-muted">Tu firma se estampa en el PDF del manifiesto.</p>
          )}

          <div>
            <label
              className={`flex cursor-pointer items-start gap-3.5 rounded-2xl bg-canvas p-4 ring-1 sm:p-5 ${
                errors.acepta ? "ring-rose-500/70" : "ring-line"
              }`}
            >
              <input
                type="checkbox"
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-primary"
                {...a11y("acepta")}
                {...register("acepta")}
              />
              <span className="text-sm leading-relaxed text-ink">
                Leí las 11 cláusulas, declaro que los datos son verídicos y <strong>acepto el manifiesto</strong> de
                LugoVID en su totalidad.
              </span>
            </label>
            {errors.acepta && (
              <p id={`${uid}-acepta-error`} className="mt-1.5 text-[13px] font-medium text-rose-700 dark:text-rose-400">
                {errors.acepta.message}
              </p>
            )}
          </div>
        </Group>

        <div className="space-y-4">
          {(serverError || (submitCount > 0 && errorCount > 0)) && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-800 dark:text-rose-300"
            >
              <FaExclamationTriangle className="mt-0.5 shrink-0" aria-hidden="true" />
              {serverError ??
                (errorCount === 1 ? "Falta 1 dato por completar." : `Faltan ${errorCount} datos por completar.`)}
            </p>
          )}

          {canSend ? (
            <>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary h-14 w-full text-base font-bold disabled:cursor-wait disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="animate-spin text-lg" aria-hidden="true" />
                    Generando y enviando…
                  </>
                ) : (
                  <>
                    <FaPaperPlane className="text-base" aria-hidden="true" />
                    Firmar y enviar
                  </>
                )}
              </button>
              <p className="text-center text-[13px] text-muted">
                Generamos tu manifiesto en PDF y lo enviamos al correo de LugoVID.
              </p>
            </>
          ) : (
            <>
              <button
                type="submit"
                disabled
                aria-describedby={`${uid}-sending-off`}
                className="btn btn-primary h-14 w-full cursor-not-allowed text-base font-bold opacity-60"
              >
                <FaPaperPlane className="text-base" aria-hidden="true" />
                Envío en línea muy pronto
              </button>
              <p
                id={`${uid}-sending-off`}
                className="flex items-start justify-center gap-2 text-center text-[13px] text-muted"
              >
                <FaInfoCircle className="mt-0.5 shrink-0" aria-hidden="true" />
                Por ahora este formulario no envía ningún dato. Muy pronto podrás firmarlo y enviarlo desde aquí.
              </p>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
