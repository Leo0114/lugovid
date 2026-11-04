import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  FaCheckCircle,
  FaFilePdf,
  FaWhatsapp,
  FaShieldAlt,
  FaSignature,
  FaCopy,
  FaExclamationTriangle,
  FaClock,
  FaHome,
  FaFileMedical,
  FaPaw,
  FaUndo,
  FaUserShield,
  FaChevronRight,
  FaChevronLeft,
  FaChevronDown,
  FaCheck,
  FaPen,
} from "react-icons/fa";
import { lugoTermsData } from "../../constants/terminos";
import { waLink } from "../../lib/contact";
import logo from "../../assets/images/logo.png";

/* -------------------------------------------------------------------------
   Types & constants
------------------------------------------------------------------------- */

type FieldName =
  | "tutorName"
  | "tutorPhone"
  | "dogName"
  | "dogBreed"
  | "emergencyName"
  | "emergencyPhone"
  | "signature"
  | "accepted";

type Errors = Partial<Record<FieldName, string>>;

const SIZES = [
  "Chico (Menos de 10 kg)",
  "Mediano (10 a 20 kg)",
  "Grande (20 a 30 kg)",
  "Extra Grande (Más de 30 kg)",
];

const SERVICES: { value: string; label: string }[] = [
  { value: "Pensión canina (Sin jaulas)", label: "Pensión canina (Sin jaulas)" },
  { value: "Guardería de día (hasta 9h)", label: "Guardería de día (hasta 9h)" },
  { value: "Baños y Grooming", label: "Baños & Grooming (Lunes 30% OFF)" },
  { value: "Escuela Canina (5 semanas)", label: "Escuela Canina (5 semanas)" },
  { value: "Paseos y Ejercicio", label: "Paseos y ejercicio supervisado" },
  { value: "Pool Day / Recreación", label: "Pool Day / Eventos recreativos" },
];

const SIGN_INK = "#14212a";
const sections = lugoTermsData.secciones;
const negocio = lugoTermsData.negocio;

/** "1. Requisitos..." → "Requisitos..." (the number is shown separately). */
const stripNumber = (title: string) => title.replace(/^\d+\.\s*/, "");
const digits = (v: string) => v.replace(/\D/g, "");

const SectionIcon = ({ name, className = "" }: { name: string; className?: string }) => {
  const props = { className: `shrink-0 ${className}`, "aria-hidden": true } as const;
  switch (name) {
    case "shield":
      return <FaShieldAlt {...props} />;
    case "home":
      return <FaHome {...props} />;
    case "clock":
      return <FaClock {...props} />;
    case "medical":
      return <FaFileMedical {...props} />;
    default:
      return <FaPaw {...props} />;
  }
};

/* -------------------------------------------------------------------------
   Form primitives
------------------------------------------------------------------------- */

const inputBase =
  "w-full rounded-xl bg-canvas px-4 py-3 text-base text-ink ring-1 ring-line placeholder:text-muted/70 transition-shadow focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm";

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

function Field({ id, label, required, error, hint, className = "", children }: FieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required && (
          <span className="ml-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[13px] font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : (
        hint && <p className="text-[13px] text-muted">{hint}</p>
      )}
    </div>
  );
}

function StepHeading({ n, title, desc }: { n: number; title: string; desc?: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[13px] font-bold tabular-nums text-primary-ink dark:bg-primary/20">
        {n}
      </span>
      <div className="min-w-0 pt-0.5">
        <h3 className="text-base font-bold text-ink">{title}</h3>
        {desc && <p className="mt-0.5 text-sm text-muted">{desc}</p>}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------
   The document (shared by the on-screen preview and the print/PDF copy)
------------------------------------------------------------------------- */

interface DocData {
  folio: string;
  timestamp: string;
  tutorName: string;
  tutorPhone: string;
  dogName: string;
  dogBreed: string;
  dogSize: string;
  serviceType: string;
  emergencyName: string;
  emergencyPhone: string;
  comments: string;
  signatureDataUrl: string | null;
}

function ServiceDocument(d: DocData) {
  const val = (v: string, fallback = "No especificado") => v.trim() || fallback;
  return (
    <article className="lv-doc">
      <header className="lv-doc-head">
        <div className="lv-doc-brand">
          <img src={logo.src} alt="Lugo Vid" width={71} height={48} />
          <div>
            <strong>{negocio.nombre}</strong>
            <span>{negocio.ubicacion}</span>
            <span>WhatsApp {negocio.whatsapp}</span>
          </div>
        </div>
        <div className="lv-doc-folio">
          Folio
          <b>{d.folio}</b>
          {d.timestamp}
        </div>
      </header>

      <div className="lv-doc-title">
        <h1>Contrato de hospedaje canino y carta de consentimiento</h1>
        <p>Estancia libre de jaulas y autorización de atención médica veterinaria</p>
      </div>

      <p className="lv-doc-intro">
        Conste por el presente instrumento privado que celebran, por una parte, <strong>LUGO VID</strong>,
        representada por su personal acreditado, y por la otra, el <strong>TUTOR O PROPIETARIO RESPONSABLE</strong>,
        cuyos datos y los del ejemplar canino se hacen constar a continuación bajo protesta de decir verdad.
      </p>

      <section className="lv-doc-section">
        <h2>I. Datos del tutor y la mascota</h2>
        <div className="lv-doc-grid">
          <div className="lv-doc-field">
            <span>Tutor responsable</span>
            <b>{val(d.tutorName)}</b>
          </div>
          <div className="lv-doc-field">
            <span>Teléfono / WhatsApp</span>
            <b>{val(d.tutorPhone)}</b>
          </div>
          <div className="lv-doc-field">
            <span>Nombre de la mascota</span>
            <b>{val(d.dogName)}</b>
          </div>
          <div className="lv-doc-field">
            <span>Raza</span>
            <b>{val(d.dogBreed, "Mestizo")}</b>
          </div>
          <div className="lv-doc-field">
            <span>Tamaño / peso</span>
            <b>{d.dogSize}</b>
          </div>
          <div className="lv-doc-field">
            <span>Servicio contratado</span>
            <b>{d.serviceType}</b>
          </div>
          <div className="lv-doc-field">
            <span>Contacto de emergencia</span>
            <b>{val(d.emergencyName)}</b>
          </div>
          <div className="lv-doc-field">
            <span>Teléfono de emergencia</span>
            <b>{val(d.emergencyPhone)}</b>
          </div>
          <div className="lv-doc-field is-wide">
            <span>Observaciones, alergias y medicación</span>
            <b style={{ fontWeight: 400 }}>
              {d.comments.trim() || "Sin observaciones médicas, alergias ni antecedentes clínicos declarados."}
            </b>
          </div>
        </div>
      </section>

      <section className="lv-doc-section">
        <h2>II. Cláusulas y condiciones del servicio</h2>
        <p className="lv-doc-clause">
          <strong>PRIMERA. Objeto y modalidad libre de jaulas.</strong> Lugo Vid se obliga a proporcionar alojamiento,
          convivencia y recreación a la mascota dentro de casa en grupos controlados, sin encierro en jaulas ni corrales
          punitivos, con supervisión continua y videovigilancia perimetral activa.
        </p>
        <p className="lv-doc-clause">
          <strong>SEGUNDA. Declaración sanitaria y requisitos obligatorios.</strong> El Tutor declara bajo protesta de
          decir verdad que la mascota cuenta con esquema de vacunación completo (múltiple, rabia, bordetella) y
          desparasitación vigente comprobable (NexGard, Bravecto o Simparica). Se hace constar que no presenta pulgas ni
          garrapatas y no se encuentra en periodo de celo. Asimismo, el Tutor reconoce la obligatoriedad de haber cursado
          la guardería previa de valoración.
        </p>
        <p className="lv-doc-clause">
          <strong>TERCERA. Alimentación y pertenencias.</strong> El Tutor provee la porción exacta de alimento habitual de
          la mascota para prevenir cuadros de estrés gástrico. Lugo Vid no se responsabiliza por daños o desgaste natural
          de juguetes, correas o pertenencias traídas a la estancia.
        </p>
        <p className="lv-doc-clause">
          <strong>CUARTA. Horarios de entrega y check-out.</strong> La hora límite de entrega en pensión es a las 12:00
          horas (mediodía). Posterior a dicho horario, se devengará el costo de guardería según el tamaño de la mascota.
          Los horarios de atención son estrictos (lunes a viernes de 8:00 a 19:00 hrs, sábado de 8:00 a 17:00 hrs y
          domingo de 10:00 a 13:00 hrs). Fuera de horario no se reciben ni entregan ejemplares por respeto al descanso del
          grupo.
        </p>
        <p className="lv-doc-clause">
          <strong>QUINTA. Política de anticipo y liquidación.</strong> El anticipo del 50% garantiza la fecha y no es
          reembolsable bajo ninguna circunstancia. El 50% restante se liquida obligatoriamente al ingresar.
        </p>
        <p className="lv-doc-clause">
          <strong>SEXTA. Autorización médica y veterinaria expresa.</strong> En caso de contingencia médica, accidente o
          síntoma atípico, Lugo Vid procurará contactar de inmediato al Tutor y a su Contacto de Emergencia. En caso de no
          ser localizables o de suscitarse una urgencia que comprometa la salud o vida del canino,{" "}
          <strong>el Tutor concede autorización expresa e irrevocable a Lugo Vid</strong> para trasladar al animal a la
          clínica veterinaria designada.{" "}
          <strong>
            Todos los gastos médicos, honorarios, estudios, medicamentos y traslados serán cubiertos en su totalidad por
            el Tutor
          </strong>{" "}
          al momento de la entrega.
        </p>
        <p className="lv-doc-clause">
          <strong>SÉPTIMA. Exclusión de responsabilidad.</strong> Lugo Vid queda deslindado de responsabilidad jurídica
          derivada de padecimientos preexistentes no declarados, condiciones congénitas o episodios fortuitos de fuerza
          mayor no imputables a negligencia comprobada.
        </p>
      </section>

      <section className="lv-doc-section">
        <h2>III. Firmas</h2>
        <p className="lv-doc-intro" style={{ textAlign: "center" }}>
          Enteradas las partes del contenido y alcance de este instrumento, lo ratifican y firman de mutuo acuerdo en la
          Ciudad de Colima, Colima, el {d.timestamp}.
        </p>
        <div className="lv-doc-signs">
          <div className="lv-doc-sign">
            <div className="lv-doc-sign-area">
              {d.signatureDataUrl ? <img src={d.signatureDataUrl} alt="Firma del tutor" /> : null}
            </div>
            <div className="lv-doc-sign-line">
              <b>{d.tutorName.trim() || "El tutor responsable"}</b>
              <span>Tutor / propietario responsable</span>
            </div>
          </div>
          <div className="lv-doc-sign">
            <div className="lv-doc-sign-area">
              <span className="lv-doc-seal">
                LUGO VID
                <span style={{ fontWeight: 500, letterSpacing: "0.02em" }}>{d.folio}</span>
              </span>
            </div>
            <div className="lv-doc-sign-line">
              <b>Por Lugo Vid</b>
              <span>Recepción y registro de ingreso</span>
            </div>
          </div>
        </div>
      </section>

      <footer className="lv-doc-foot">
        Documento digital de control y consentimiento · {negocio.nombre} · Folio {d.folio}
      </footer>
    </article>
  );
}

/* -------------------------------------------------------------------------
   Main component
------------------------------------------------------------------------- */

export default function TermsAcceptanceApp() {
  // Reader
  const [activeTab, setActiveTab] = useState<string>(sections[0]?.id ?? "");
  const [visited, setVisited] = useState<Set<string>>(() => new Set([sections[0]?.id ?? ""]));
  const readerRef = useRef<HTMLDivElement | null>(null);
  const pillsRef = useRef<HTMLDivElement | null>(null);

  // Form fields
  const [tutorName, setTutorName] = useState("");
  const [tutorPhone, setTutorPhone] = useState("");
  const [dogName, setDogName] = useState("");
  const [dogBreed, setDogBreed] = useState("");
  const [dogSize, setDogSize] = useState(SIZES[1]);
  const [serviceType, setServiceType] = useState(SERVICES[0].value);
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [comments, setComments] = useState("");
  const [acceptedCheckbox, setAcceptedCheckbox] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [triedSubmit, setTriedSubmit] = useState(false);

  // Result
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [folio, setFolio] = useState("");
  const [timestamp, setTimestamp] = useState("");
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement | null>(null);

  // Signature
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const canvasWidth = useRef(0);
  const [isSigned, setIsSigned] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const signatureRef = useRef<string | null>(null);

  // Print target, mounted straight under <body> so printing can isolate it.
  const [printRoot, setPrintRoot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const el = document.createElement("div");
    el.id = "lv-print-root";
    document.body.appendChild(el);
    setPrintRoot(el);
    return () => el.remove();
  }, []);

  /* ---------------- Reader ---------------- */

  const activeIndex = Math.max(0, sections.findIndex((s) => s.id === activeTab));
  const active = sections[activeIndex];

  const goTo = (id: string, scroll = true) => {
    setActiveTab(id);
    setVisited((prev) => new Set(prev).add(id));
    if (scroll && readerRef.current) {
      const top = readerRef.current.getBoundingClientRect().top;
      // Only move the page when the start of the clauses is out of view.
      if (top < 0 || top > window.innerHeight * 0.6) {
        const offset = window.matchMedia("(min-width: 1024px)").matches ? 112 : 140;
        window.scrollTo({ top: window.scrollY + top - offset, behavior: "smooth" });
      }
    }
  };

  // Keep the active pill visible in the horizontal bar.
  useEffect(() => {
    const bar = pillsRef.current;
    const pill = bar?.querySelector<HTMLElement>(`[data-id="${activeTab}"]`);
    if (bar && pill) {
      const left = pill.offsetLeft - bar.clientWidth / 2 + pill.clientWidth / 2;
      bar.scrollTo({ left, behavior: "smooth" });
    }
  }, [activeTab]);

  /* ---------------- Signature pad ---------------- */

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    // Hidden (e.g. while the result is shown): keep the current bitmap.
    if (rect.width === 0 || Math.round(rect.width) === canvasWidth.current) return;
    canvasWidth.current = Math.round(rect.width);

    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = SIGN_INK;
    ctx.fillStyle = SIGN_INK;

    // Resizing clears a canvas; paint the saved signature back, scaled.
    const saved = signatureRef.current;
    if (saved) {
      const img = new window.Image();
      img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
      img.src = saved;
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setupCanvas();
    const ro = new ResizeObserver(() => setupCanvas());
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [setupCanvas]);

  const pointFrom = (e: { clientX: number; clientY: number }) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = pointFrom(e);
    lastPoint.current = p;
    // A tap leaves a dot, like a pen would.
    ctx.beginPath();
    ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx || !lastPoint.current) return;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    ctx.beginPath();
    ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
    for (const ev of events.length ? events : [e.nativeEvent]) {
      const p = pointFrom(ev);
      ctx.lineTo(p.x, p.y);
      lastPoint.current = p;
    }
    ctx.stroke();
  };

  const onPointerUp = () => {
    if (!drawing.current) return;
    drawing.current = false;
    lastPoint.current = null;
    const url = canvasRef.current?.toDataURL("image/png") ?? null;
    signatureRef.current = url;
    setSignatureDataUrl(url);
    setIsSigned(true);
    if (triedSubmit) setErrors((prev) => ({ ...prev, signature: undefined }));
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    signatureRef.current = null;
    setSignatureDataUrl(null);
    setIsSigned(false);
  };

  /* ---------------- Validation & submit ---------------- */

  const validate = (): Errors => {
    const e: Errors = {};
    if (!tutorName.trim()) e.tutorName = "Escribe el nombre completo del tutor.";
    if (digits(tutorPhone).length < 10) e.tutorPhone = "Escribe un teléfono de 10 dígitos.";
    if (!dogName.trim()) e.dogName = "Escribe el nombre de tu perrito.";
    if (!dogBreed.trim()) e.dogBreed = "Escribe la raza (o «Mestizo»).";
    if (!emergencyName.trim()) e.emergencyName = "Escribe un contacto de emergencia.";
    if (digits(emergencyPhone).length < 10) e.emergencyPhone = "Escribe un teléfono de 10 dígitos.";
    if (!isSigned) e.signature = "Dibuja tu firma en el recuadro.";
    if (!acceptedCheckbox) e.accepted = "Debes aceptar los términos para continuar.";
    return e;
  };

  // Once the user tried to submit, errors update live as they fix things.
  useEffect(() => {
    if (triedSubmit) setErrors(validate());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tutorName, tutorPhone, dogName, dogBreed, emergencyName, emergencyPhone, acceptedCheckbox, isSigned]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTriedSubmit(true);
    const found = validate();
    setErrors(found);
    const first = (Object.keys(found) as FieldName[])[0];
    if (first) {
      const target = document.getElementById(first === "accepted" ? "check-terms-formal" : first === "signature" ? "signature-pad" : first);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (target instanceof HTMLInputElement) target.focus({ preventScroll: true });
      return;
    }

    const now = new Date();
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    setFolio(`LV-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`);
    setTimestamp(
      now.toLocaleDateString("es-MX", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    );
    setHasSubmitted(true);
  };

  useEffect(() => {
    if (hasSubmitted) {
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }, [hasSubmitted]);

  const editData = () => {
    setHasSubmitted(false);
    requestAnimationFrame(() =>
      document.getElementById("firma")?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
  };

  /* ---------------- Actions ---------------- */

  const handlePrint = () => {
    const html = document.documentElement;
    html.classList.add("lv-printing");
    const done = () => {
      html.classList.remove("lv-printing");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
    // Some mobile browsers never fire `afterprint`.
    setTimeout(done, 60_000);
  };

  const getWhatsAppMessage = () =>
    `*TÉRMINOS DEL SERVICIO ACEPTADOS · LUGO VID*\n\n` +
    `*Folio:* ${folio}\n` +
    `*Fecha:* ${timestamp}\n\n` +
    `*DATOS DEL TUTOR*\n` +
    `• Nombre: ${tutorName}\n` +
    `• Teléfono / WhatsApp: ${tutorPhone}\n\n` +
    `*DATOS DE LA MASCOTA*\n` +
    `• Nombre: ${dogName}\n` +
    `• Raza: ${dogBreed || "No especificada"}\n` +
    `• Tamaño: ${dogSize}\n` +
    `• Servicio: ${serviceType}\n\n` +
    `*CONTACTO DE EMERGENCIA*\n` +
    `• Nombre: ${emergencyName || "No especificado"}\n` +
    `• Teléfono: ${emergencyPhone || "No especificado"}\n\n` +
    `${comments ? `*COMENTARIOS Y OBSERVACIONES*\n${comments}\n\n` : ""}` +
    `*ESTADO:* Aceptado y firmado digitalmente conforme al protocolo de Lugo Vid (estancia libre de jaulas, vacunación vigente, check-out a las 12:00 pm y autorización médica para emergencias).`;

  const handleWhatsAppSend = () => {
    window.open(waLink(getWhatsAppMessage()), "_blank", "noopener");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getWhatsAppMessage());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const docData: DocData = {
    folio,
    timestamp,
    tutorName,
    tutorPhone,
    dogName,
    dogBreed,
    dogSize,
    serviceType,
    emergencyName,
    emergencyPhone,
    comments,
    signatureDataUrl,
  };

  const errorCount = Object.values(errors).filter(Boolean).length;
  const invalid = (f: FieldName) =>
    errors[f] ? { "aria-invalid": true, "aria-describedby": `${f}-error` } : {};
  const ring = (f: FieldName) => (errors[f] ? " ring-rose-500/70 dark:ring-rose-400/70" : "");

  /* ---------------- Render ---------------- */

  return (
    <div className="w-full">
      {/* ===================================================================
          1. TERMS READER
          Phones/tablets: sticky pill bar above the clauses.
          Desktop: sticky index on the left, clauses at reading width.
          =================================================================== */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[19rem_minmax(0,1fr)]">
        {/* Index */}
        <div className="sticky top-16 z-20 -mx-4 bg-canvas-alt/90 px-4 py-3 backdrop-blur-md sm:top-20 md:-mx-8 md:px-8 lg:top-28 lg:mx-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          {/* Pills (< lg) */}
          <div
            ref={pillsRef}
            role="tablist"
            aria-label="Secciones de los términos"
            className="no-scrollbar flex gap-2 overflow-x-auto lg:hidden"
          >
            {sections.map((sec, i) => {
              const isActive = activeTab === sec.id;
              return (
                <button
                  key={sec.id}
                  data-id={sec.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="terms-panel"
                  onClick={() => goTo(sec.id)}
                  className={`press inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold ${
                    isActive
                      ? "bg-primary-dark text-white shadow-md shadow-primary/20"
                      : "bg-panel text-ink ring-1 ring-line"
                  }`}
                >
                  <span className={`tabular-nums ${isActive ? "text-white/70" : "text-muted"}`}>{i + 1}</span>
                  {sec.shortTitle}
                  {visited.has(sec.id) && !isActive && (
                    <FaCheck className="text-[10px] text-secondary-ink" aria-label="revisada" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Sidebar (lg+) */}
          <nav aria-label="Índice de cláusulas" className="hidden lg:block">
            <p className="mb-3 px-1 text-[13px] font-semibold text-muted">
              Has revisado {visited.size} de {sections.length} secciones
            </p>
            <ul className="space-y-1.5">
              {sections.map((sec, i) => {
                const isActive = activeTab === sec.id;
                const seen = visited.has(sec.id);
                return (
                  <li key={sec.id}>
                    <button
                      type="button"
                      onClick={() => goTo(sec.id)}
                      aria-current={isActive ? "true" : undefined}
                      className={`press group flex w-full cursor-pointer items-center gap-3 rounded-2xl p-3 text-left ${
                        isActive
                          ? "bg-primary-dark text-white shadow-lg shadow-primary/20"
                          : "text-ink hover:bg-panel"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm ${
                          isActive ? "bg-white/15 text-white" : "bg-panel text-primary-ink ring-1 ring-line"
                        }`}
                      >
                        <SectionIcon name={sec.iconName} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold leading-snug">{sec.shortTitle}</span>
                        <span className={`block text-[12px] ${isActive ? "text-white/75" : "text-muted"}`}>
                          Sección {i + 1} · {sec.clauses.length} cláusulas
                        </span>
                      </span>
                      {seen && !isActive ? (
                        <FaCheck className="shrink-0 text-[11px] text-secondary-ink" aria-label="revisada" />
                      ) : (
                        <FaChevronRight
                          className={`shrink-0 text-[11px] ${isActive ? "text-white" : "text-muted"}`}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 rounded-2xl bg-panel p-4 text-[13px] ring-1 ring-line">
              <span className="flex items-center gap-1.5 font-semibold text-ink">
                <FaUserShield className="text-secondary-ink" aria-hidden="true" />
                Garantía de confianza
              </span>
              <p className="mt-1.5 leading-relaxed text-muted">
                Cada cláusula protege la salud, el descanso y la tranquilidad de cada huésped, sin jaulas ni métodos de
                confinamiento.
              </p>
            </div>
          </nav>
        </div>

        {/* Clauses */}
        <div
          ref={readerRef}
          id="terms-panel"
          role="tabpanel"
          className="scroll-mt-36 rounded-3xl bg-panel p-5 shadow-e2 ring-1 ring-line sm:p-8 lg:p-10"
        >
          {active && (
            <div key={active.id} className="terms-fade">
              <header className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-secondary-ink">
                    Sección {activeIndex + 1} de {sections.length}
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-balance text-ink md:text-3xl">
                    {stripNumber(active.title)}
                  </h2>
                  <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-muted">{active.subtitle}</p>
                </div>
                {active.badge && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary-ink ring-1 ring-secondary/25">
                    <FaShieldAlt className="text-[10px]" aria-hidden="true" />
                    {active.badge}
                  </span>
                )}
              </header>

              <ol className="mt-6 space-y-3">
                {active.clauses.map((clause) => (
                  <li
                    key={clause.number}
                    className={`rounded-2xl p-4 sm:p-5 ${
                      clause.important
                        ? "bg-accent/10 ring-1 ring-accent/30"
                        : "bg-canvas/70 ring-1 ring-line/80"
                    }`}
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <span className="mt-0.5 shrink-0 rounded-lg bg-panel px-2 py-1 font-mono text-xs font-bold text-primary-ink ring-1 ring-line">
                        {clause.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-bold text-ink sm:text-base">
                          <span>{clause.heading}</span>
                          {clause.important && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-accent/20 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-accent">
                              <FaExclamationTriangle className="text-[10px]" aria-hidden="true" /> Requisito crítico
                            </span>
                          )}
                        </h3>
                        <p className="mt-1.5 max-w-[72ch] text-sm leading-relaxed text-ink/85 sm:text-[15px]">
                          {clause.text}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Prev / next keep the reading flow going without hunting for tabs. */}
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
                <button
                  type="button"
                  onClick={() => activeIndex > 0 && goTo(sections[activeIndex - 1].id)}
                  disabled={activeIndex === 0}
                  className="press inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold text-ink ring-1 ring-line hover:bg-panel-alt disabled:pointer-events-none disabled:opacity-40"
                >
                  <FaChevronLeft className="text-xs" aria-hidden="true" />
                  <span className="hidden sm:inline">Anterior</span>
                </button>
                {activeIndex < sections.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => goTo(sections[activeIndex + 1].id)}
                    className="btn btn-primary h-11 min-w-0 !px-5"
                  >
                    <span className="truncate">
                      Siguiente<span className="hidden sm:inline">: {sections[activeIndex + 1].shortTitle}</span>
                    </span>
                    <FaChevronRight className="shrink-0 text-xs" aria-hidden="true" />
                  </button>
                ) : (
                  <a href="#firma" className="btn btn-primary h-11 !px-5">
                    Continuar a la firma
                    <FaSignature className="shrink-0 text-sm" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===================================================================
          2. DATA & SIGNATURE FORM
          =================================================================== */}
      <div id="firma" className="mx-auto mt-12 max-w-4xl scroll-mt-24 md:mt-16" hidden={hasSubmitted}>
        <div className="rounded-3xl bg-panel p-5 shadow-e2 ring-1 ring-line sm:p-8 lg:p-10">
          <div className="border-b border-line pb-6">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-primary-ink">
              <FaSignature aria-hidden="true" />
              Consentimiento informado
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-balance text-ink sm:text-3xl">
              Datos y firma digital
            </h2>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-muted">
              Completa los datos para generar tu documento. Podrás <strong className="text-ink">descargarlo en PDF</strong>{" "}
              o <strong className="text-ink">enviarlo a nuestro WhatsApp</strong> para validarlo antes del ingreso.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-10">
            {/* Tutor */}
            <fieldset className="space-y-5">
              <legend className="contents">
                <StepHeading n={1} title="Tutor responsable" />
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                <Field id="tutorName" label="Nombre completo" required error={errors.tutorName}>
                  <input
                    id="tutorName"
                    type="text"
                    autoComplete="name"
                    placeholder="Ej. Sofía Martínez Gómez"
                    value={tutorName}
                    onChange={(e) => setTutorName(e.target.value)}
                    className={inputBase + ring("tutorName")}
                    {...invalid("tutorName")}
                  />
                </Field>
                <Field id="tutorPhone" label="Teléfono / WhatsApp" required error={errors.tutorPhone}>
                  <input
                    id="tutorPhone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="Ej. 312 123 4567"
                    value={tutorPhone}
                    onChange={(e) => setTutorPhone(e.target.value)}
                    className={inputBase + ring("tutorPhone")}
                    {...invalid("tutorPhone")}
                  />
                </Field>
              </div>
            </fieldset>

            {/* Pet */}
            <fieldset className="space-y-5">
              <legend className="contents">
                <StepHeading n={2} title="Mascota y servicio" />
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                <Field id="dogName" label="Nombre del perrito" required error={errors.dogName}>
                  <input
                    id="dogName"
                    type="text"
                    placeholder="Ej. Bruno"
                    value={dogName}
                    onChange={(e) => setDogName(e.target.value)}
                    className={inputBase + ring("dogName")}
                    {...invalid("dogName")}
                  />
                </Field>
                <Field id="dogBreed" label="Raza" required error={errors.dogBreed}>
                  <input
                    id="dogBreed"
                    type="text"
                    placeholder="Ej. Golden Retriever, Mestizo, Pug"
                    value={dogBreed}
                    onChange={(e) => setDogBreed(e.target.value)}
                    className={inputBase + ring("dogBreed")}
                    {...invalid("dogBreed")}
                  />
                </Field>
                <Field id="dogSize" label="Tamaño" required>
                  <div className="relative">
                    <select
                      id="dogSize"
                      value={dogSize}
                      onChange={(e) => setDogSize(e.target.value)}
                      className={`${inputBase} cursor-pointer appearance-none pr-10`}
                    >
                      {SIZES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <FaChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted" aria-hidden="true" />
                  </div>
                </Field>
                <Field id="serviceType" label="Servicio a contratar" required>
                  <div className="relative">
                    <select
                      id="serviceType"
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className={`${inputBase} cursor-pointer appearance-none pr-10`}
                    >
                      {SERVICES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <FaChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted" aria-hidden="true" />
                  </div>
                </Field>
              </div>
            </fieldset>

            {/* Emergency */}
            <fieldset className="space-y-5">
              <legend className="contents">
                <StepHeading n={3} title="Contacto de emergencia" desc="Una persona distinta al tutor, por si no logramos localizarte." />
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                <Field id="emergencyName" label="Nombre" required error={errors.emergencyName}>
                  <input
                    id="emergencyName"
                    type="text"
                    placeholder="Ej. Carlos Mendoza (familiar o amigo)"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                    className={inputBase + ring("emergencyName")}
                    {...invalid("emergencyName")}
                  />
                </Field>
                <Field id="emergencyPhone" label="Teléfono" required error={errors.emergencyPhone}>
                  <input
                    id="emergencyPhone"
                    type="tel"
                    inputMode="tel"
                    placeholder="Ej. 312 987 6543"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    className={inputBase + ring("emergencyPhone")}
                    {...invalid("emergencyPhone")}
                  />
                </Field>
              </div>
            </fieldset>

            {/* Comments */}
            <fieldset className="space-y-5">
              <legend className="contents">
                <StepHeading n={4} title="Cuidados especiales" desc="Opcional." />
              </legend>
              <Field
                id="comments"
                label="Observaciones médicas, alergias, medicación, alimentación o conducta"
              >
                <textarea
                  id="comments"
                  rows={3}
                  placeholder="Ej. Es alérgico al pollo. Toma medicamento a las 2:00 pm (se entrega receta y dosis). Le dan miedo los truenos."
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  className={`${inputBase} min-h-24 resize-y`}
                />
              </Field>
            </fieldset>

            {/* Signature */}
            <fieldset className="space-y-4">
              <legend className="contents">
                <StepHeading n={5} title="Firma del tutor" desc="Dibuja tu firma con el dedo o el mouse." />
              </legend>
              <div
                id="signature-pad"
                className={`relative scroll-mt-40 overflow-hidden rounded-2xl border-2 border-dashed bg-white ${
                  errors.signature ? "border-rose-500/70" : "border-primary/40"
                }`}
              >
                <canvas
                  ref={canvasRef}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  aria-label="Área de firma"
                  role="img"
                  className="block h-44 w-full cursor-crosshair touch-none sm:h-48"
                />
                {/* Baseline, like the line on a paper form. */}
                <div className="pointer-events-none absolute inset-x-6 bottom-10 border-b border-slate-300" aria-hidden="true" />
                {!isSigned && (
                  <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center text-sm font-medium text-slate-400">
                    Firma aquí
                  </p>
                )}
                {isSigned && (
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="press absolute right-3 top-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-semibold text-rose-600 shadow-sm ring-1 ring-slate-200 hover:bg-rose-50"
                  >
                    <FaUndo className="text-[10px]" aria-hidden="true" />
                    Borrar
                  </button>
                )}
              </div>
              {errors.signature ? (
                <p id="signature-error" className="text-[13px] font-medium text-rose-600 dark:text-rose-400">
                  {errors.signature}
                </p>
              ) : (
                <p className="text-[13px] text-muted">Tu firma se estampa en el documento que generas.</p>
              )}
            </fieldset>

            {/* Consent */}
            <div>
              <div
                className={`flex items-start gap-3.5 rounded-2xl bg-canvas p-4 ring-1 sm:p-5 ${
                  errors.accepted ? "ring-rose-500/70" : "ring-line"
                }`}
              >
                <input
                  type="checkbox"
                  id="check-terms-formal"
                  checked={acceptedCheckbox}
                  onChange={(e) => setAcceptedCheckbox(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-primary"
                  {...(errors.accepted ? { "aria-invalid": true, "aria-describedby": "accepted-error" } : {})}
                />
                <label htmlFor="check-terms-formal" className="cursor-pointer text-sm leading-relaxed text-ink/90">
                  Declaro que los datos son verídicos, que mi mascota tiene su{" "}
                  <strong>vacunación y desparasitación vigentes</strong>, y que{" "}
                  <strong>acepto en su totalidad</strong> el contrato de hospedaje, la carta de consentimiento y la
                  autorización médica veterinaria de Lugo Vid.
                </label>
              </div>
              {errors.accepted && (
                <p id="accepted-error" className="mt-1.5 text-[13px] font-medium text-rose-600 dark:text-rose-400">
                  {errors.accepted}
                </p>
              )}
            </div>

            {errorCount > 0 && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
              >
                <FaExclamationTriangle className="mt-0.5 shrink-0" aria-hidden="true" />
                {errorCount === 1 ? "Falta 1 dato por completar." : `Faltan ${errorCount} datos por completar.`}
              </p>
            )}

            <button type="submit" className="btn btn-primary h-14 w-full text-base font-bold">
              <FaCheckCircle className="text-lg" aria-hidden="true" />
              Generar documento
            </button>
          </form>
        </div>
      </div>

      {/* ===================================================================
          3. RESULT: actions + live preview of the exact document
          =================================================================== */}
      {hasSubmitted && (
        <div ref={resultRef} className="mx-auto mt-12 max-w-4xl scroll-mt-24 space-y-6 md:mt-16">
          <div className="rounded-3xl bg-panel p-5 shadow-e2 ring-1 ring-line sm:p-8">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary/15 text-2xl text-secondary-ink">
                <FaCheckCircle aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-xl font-extrabold tracking-tight text-balance text-ink sm:text-2xl">
                  Tu documento está listo
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Folio <strong className="font-mono text-ink">{folio}</strong>
                  <span className="mx-1.5 text-line">|</span>
                  {timestamp}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button type="button" onClick={handlePrint} className="btn btn-primary h-12 w-full">
                <FaFilePdf aria-hidden="true" />
                Descargar PDF
              </button>
              <button
                type="button"
                onClick={handleWhatsAppSend}
                className="btn h-12 w-full bg-[#25D366] text-[#06361b] hover:bg-[#2ee072]"
              >
                <FaWhatsapp className="text-lg" aria-hidden="true" />
                Enviar por WhatsApp
              </button>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              Al descargar se abre el diálogo de impresión: elige <strong className="text-ink">Guardar como PDF</strong>.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-5">
              <button
                type="button"
                onClick={handleCopy}
                className="press inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[13px] font-semibold text-ink ring-1 ring-line hover:bg-panel-alt"
                aria-live="polite"
              >
                {copied ? <FaCheck className="text-secondary-ink" aria-hidden="true" /> : <FaCopy aria-hidden="true" />}
                {copied ? "Texto copiado" : "Copiar texto"}
              </button>
              <button
                type="button"
                onClick={editData}
                className="press inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[13px] font-semibold text-ink ring-1 ring-line hover:bg-panel-alt"
              >
                <FaPen className="text-[11px]" aria-hidden="true" />
                Editar datos
              </button>
            </div>
          </div>

          {/* Paper preview: the same component that prints. */}
          <div>
            <p className="mb-3 px-1 text-[13px] font-semibold text-muted">Vista previa del documento</p>
            <div className="overflow-hidden rounded-2xl bg-white p-5 shadow-e3 ring-1 ring-line sm:p-10">
              <ServiceDocument {...docData} />
            </div>
          </div>
        </div>
      )}

      {printRoot && hasSubmitted && createPortal(<ServiceDocument {...docData} />, printRoot)}

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .terms-fade { animation: terms-fade 0.35s cubic-bezier(0.16, 1, 0.3, 1) both; }
        }
        @keyframes terms-fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
      `}</style>
    </div>
  );
}
