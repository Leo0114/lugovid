import React, { useState, useRef, useEffect } from "react";
import {
  FaCheckCircle,
  FaFilePdf,
  FaWhatsapp,
  FaShieldAlt,
  FaSignature,
  FaPrint,
  FaCopy,
  FaExclamationTriangle,
  FaClock,
  FaDog,
  FaUserCheck,
  FaUndo,
} from "react-icons/fa";
import { lugoTermsData } from "../../constants/terminos";

export default function TermsAcceptanceApp() {
  const [activeTab, setActiveTab] = useState<string>("requisitos");
  const [tutorName, setTutorName] = useState("");
  const [tutorPhone, setTutorPhone] = useState("");
  const [dogName, setDogName] = useState("");
  const [dogBreed, setDogBreed] = useState("");
  const [serviceType, setServiceType] = useState("Pensión canina (Sin jaulas)");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");
  const [acceptedCheckbox, setAcceptedCheckbox] = useState(false);
  const [isSigned, setIsSigned] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [folio, setFolio] = useState("");
  const [timestamp, setTimestamp] = useState("");
  const [copied, setCopied] = useState(false);

  // Signature canvas refs and state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);

  // Initialize unique folio & timestamp on client
  useEffect(() => {
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    setFolio(`LV-RESP-${now.getFullYear()}-${randomHex}`);
    setTimestamp(
      now.toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  }, []);

  // Setup canvas with correct DPI scale
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ratio = window.devicePixelRatio || 1;
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;

    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#0c2230"; // dark ink
  }, []);

  // Signature Drawing Handlers (Touch & Mouse)
  const getCoordinates = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    if ("touches" in e) {
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if ("touches" in e) {
      e.stopPropagation();
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing) return;
    if ("touches" in e) {
      e.stopPropagation();
      e.preventDefault(); // Prevents page scroll while signing
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setIsSigned(true);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      setSignatureDataUrl(canvas.toDataURL("image/png"));
    }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setIsSigned(false);
    setSignatureDataUrl(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorName.trim() || !tutorPhone.trim() || !dogName.trim()) {
      alert("Por favor completa los datos obligatorios del tutor y de tu perrito.");
      return;
    }
    if (!acceptedCheckbox) {
      alert("Debes marcar la casilla aceptando los términos y la responsiva médica.");
      return;
    }
    if (!isSigned) {
      alert("Por favor dibuja tu firma digital en el recuadro correspondiente.");
      return;
    }

    setHasSubmitted(true);
    // Smooth scroll to confirmation summary
    const confirmationEl = document.getElementById("confirmacion-responsiva");
    if (confirmationEl) {
      confirmationEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getWhatsAppMessage = () => {
    return (
      `🐾 *ACEPTACIÓN DE TÉRMINOS & RESPONSIVA LUGO VID*\n\n` +
      `📄 *Folio:* ${folio}\n` +
      `📅 *Fecha:* ${timestamp}\n` +
      `👤 *Tutor:* ${tutorName}\n` +
      `📱 *Teléfono:* ${tutorPhone}\n` +
      `🐶 *Perrito:* ${dogName} ${dogBreed ? `(${dogBreed})` : ""}\n` +
      `🏷️ *Servicio:* ${serviceType}\n` +
      `🚨 *Contacto Emergencia:* ${emergencyContact || "No especificado"}\n` +
      `${specialNotes ? `📝 *Observaciones:* ${specialNotes}\n` : ""}\n` +
      `✅ *Estado:* Términos y responsiva de cuidado aceptados y firmados digitalmente conforme a los protocolos oficiales de Lugo Vid en Colima.`
    );
  };

  const handleWhatsAppSend = () => {
    const text = encodeURIComponent(getWhatsAppMessage());
    window.open(`https://wa.me/523125938264?text=${text}`, "_blank");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getWhatsAppMessage()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <div className="w-full">
      {/* =========================================================================
          SCREEN INTERFACE (HIDDEN ON PRINT)
          ========================================================================= */}
      <div className="print:hidden space-y-10">
        {/* Navigation Tabs for Terms Sections */}
        <div className="rounded-2xl bg-panel p-2 shadow-e1 ring-1 ring-line">
          <div className="flex flex-wrap gap-1.5 md:gap-2">
            {lugoTermsData.secciones.map((sec) => {
              const isActive = activeTab === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveTab(sec.id)}
                  className={`flex-1 min-w-[140px] px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all duration-200 text-center flex items-center justify-center gap-2 ${
                    isActive
                      ? "bg-primary text-white shadow-md scale-[1.01]"
                      : "text-muted hover:text-ink hover:bg-canvas"
                  }`}
                >
                  <span className="truncate">{sec.title}</span>
                  {sec.badge && (
                    <span
                      className={`text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded-md hidden sm:inline-block ${
                        isActive ? "bg-white/20 text-white" : "bg-primary/10 text-primary-ink"
                      }`}
                    >
                      {sec.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Section Clauses Display */}
        <div className="rounded-3xl bg-panel p-6 md:p-8 shadow-e2 ring-1 ring-line">
          {lugoTermsData.secciones
            .filter((s) => s.id === activeTab)
            .map((section) => (
              <div key={section.id} className="space-y-6">
                <div className="border-b border-line pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-ink">
                      {section.title}
                    </h2>
                    <p className="text-xs md:text-sm text-muted mt-0.5">
                      {section.subtitle}
                    </p>
                  </div>
                  {section.badge && (
                    <span className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-secondary/10 text-secondary-ink border border-secondary/30">
                      <FaShieldAlt className="text-xs" />
                      {section.badge}
                    </span>
                  )}
                </div>

                <div className="space-y-4">
                  {section.clauses.map((clause) => (
                    <div
                      key={clause.number}
                      className={`p-4 md:p-5 rounded-2xl transition-all ${
                        clause.important
                          ? "bg-accent/10 border-l-4 border-accent text-ink"
                          : "bg-canvas/60 border border-line/70"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="shrink-0 text-xs font-bold px-2 py-0.5 rounded-md bg-panel ring-1 ring-line text-muted">
                          {clause.number}
                        </span>
                        <div className="space-y-1">
                          <h3 className="text-sm md:text-base font-bold text-ink flex items-center gap-2">
                            {clause.heading}
                            {clause.important && (
                              <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-accent flex items-center gap-1">
                                <FaExclamationTriangle /> Requisito Crítico
                              </span>
                            )}
                          </h3>
                          <p className="text-xs md:text-sm text-ink/85 leading-relaxed">
                            {clause.text}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>

        {/* =========================================================================
            FORM & DIGITAL SIGNATURE ACCORDION / BOX
            ========================================================================= */}
        <div className="rounded-3xl bg-panel p-6 md:p-8 shadow-e2 ring-1 ring-line">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-primary-ink text-xs font-bold uppercase tracking-wider mb-2">
              <FaSignature className="text-sm" />
              <span>Pacto de Cuidado & Consentimiento Informado</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-ink">
              Firma y Envío de Responsiva
            </h2>
            <p className="text-xs md:text-sm text-muted mt-2 leading-relaxed">
              Completa los datos de tu mascota y plasma tu firma digital en pantalla.
              Podrás exportar el documento en PDF con folio oficial y enviarlo directamente
              al WhatsApp de Lugo Vid antes de tu ingreso.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            {/* Grid 1: Tutor Data */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                  Nombre completo del Tutor <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Sofia Martínez Gómez"
                  value={tutorName}
                  onChange={(e) => setTutorName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                  Teléfono / WhatsApp <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ej. 312 123 4567"
                  value={tutorPhone}
                  onChange={(e) => setTutorPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Grid 2: Dog Data & Service */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                  Nombre del Perrito <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Bruno"
                  value={dogName}
                  onChange={(e) => setDogName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                  Raza / Tamaño
                </label>
                <input
                  type="text"
                  placeholder="Ej. Golden / Mediano (18kg)"
                  value={dogBreed}
                  onChange={(e) => setDogBreed(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                  Servicio a Contratar
                </label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                >
                  <option value="Pensión canina (Sin jaulas)">Pensión canina (Sin jaulas)</option>
                  <option value="Guardería de día">Guardería de día (hasta 9h)</option>
                  <option value="Baños y Grooming">Baños & Grooming (Lunes 30% OFF)</option>
                  <option value="Escuela Canina (5 semanas)">Escuela Canina (5 fines de semana)</option>
                  <option value="Paseos y Ejercicio">Paseos y ejercicio supervisado</option>
                  <option value="Pool Day / Recreación">Pool Day / Eventos especiales</option>
                </select>
              </div>
            </div>

            {/* Grid 3: Emergency & Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                  Contacto de Emergencia Alterno
                </label>
                <input
                  type="text"
                  placeholder="Nombre y teléfono de familiar o amigo"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                  Observaciones médicas / Alergias / Medicación
                </label>
                <input
                  type="text"
                  placeholder="Ej. Medicamento a las 2pm, alérgico a pollo..."
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Digital Signature Pad */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-2">
                  <FaSignature className="text-secondary-ink text-sm" />
                  <span>Firma Digital del Tutor (Dibuja con dedo o mouse)</span>
                  <span className="text-red-500">*</span>
                </label>
                {isSigned && (
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors"
                  >
                    <FaUndo className="text-[10px]" />
                    <span>Borrar firma</span>
                  </button>
                )}
              </div>

              <div className="relative rounded-2xl border-2 border-dashed border-primary/40 bg-white dark:bg-canvas overflow-hidden shadow-inner touch-none">
                <canvas
                  ref={canvasRef}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-36 cursor-crosshair block"
                />
                {!isSigned && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-muted/40 text-xs md:text-sm font-medium">
                    Firma aquí usando tu dedo en móvil o tu mouse en computadora
                  </div>
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-muted">
                Tu firma quedará estampada en el comprobante digital y en el PDF exportable.
              </p>
            </div>

            {/* Legal Consent Checkbox */}
            <div className="p-4 rounded-2xl bg-canvas border border-line flex items-start gap-3">
              <input
                type="checkbox"
                id="check-terms"
                required
                checked={acceptedCheckbox}
                onChange={(e) => setAcceptedCheckbox(e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-line text-primary focus:ring-primary cursor-pointer accent-primary shrink-0"
              />
              <label
                htmlFor="check-terms"
                className="text-xs md:text-sm text-ink/90 leading-relaxed cursor-pointer select-none"
              >
                Declaro bajo protesta de decir verdad que los datos proporcionados son
                verídicos, que mi perrito cuenta con su esquema de vacunación y
                desparasitación al día, y que <strong>he leído, comprendo y acepto</strong> en su
                totalidad las cláusulas del <strong>Pacto de Cuidado y la Responsiva Médica</strong> de
                Lugo Vid.
              </label>
            </div>

            {/* Submit Action Button */}
            <div>
              <button
                type="submit"
                className="btn btn-primary w-full py-4 text-base font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <FaCheckCircle className="text-lg" />
                <span>Firmar y Generar Aceptación Oficial</span>
              </button>
            </div>
          </form>
        </div>

        {/* =========================================================================
            CONFIRMATION & EXPORT BAR (SHOWN AFTER SUBMIT)
            ========================================================================= */}
        {hasSubmitted && (
          <div
            id="confirmacion-responsiva"
            className="rounded-3xl bg-linear-to-b from-panel to-canvas p-6 md:p-8 shadow-e3 border-2 border-secondary/40 ring-4 ring-secondary/10 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-3xl shrink-0 shadow-inner">
                  <FaCheckCircle />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-secondary-ink">
                    Documento Válido & Aceptado
                  </span>
                  <h3 className="text-2xl font-extrabold text-ink">
                    ¡Responsiva Registrada Exitosamente!
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    Folio: <strong className="text-ink font-mono">{folio}</strong> • {timestamp}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                <FaUserCheck className="text-xs" /> Aceptación Vigente
              </span>
            </div>

            {/* Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-panel border border-line">
                <span className="text-muted block text-[11px]">Tutor</span>
                <span className="font-bold text-ink truncate block mt-0.5">{tutorName}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-panel border border-line">
                <span className="text-muted block text-[11px]">Perrito</span>
                <span className="font-bold text-ink truncate block mt-0.5">
                  {dogName} {dogBreed ? `(${dogBreed})` : ""}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-panel border border-line">
                <span className="text-muted block text-[11px]">Servicio</span>
                <span className="font-bold text-ink truncate block mt-0.5">{serviceType}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-panel border border-line">
                <span className="text-muted block text-[11px]">Teléfono</span>
                <span className="font-bold text-ink truncate block mt-0.5">{tutorPhone}</span>
              </div>
            </div>

            {/* Action Buttons: Print PDF & Send WhatsApp */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={handlePrint}
                className="w-full sm:flex-1 py-3.5 px-5 rounded-2xl bg-deep text-white hover:bg-primary font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <FaFilePdf className="text-base text-secondary-ink" />
                <span>Descargar / Imprimir en PDF</span>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppSend}
                className="w-full sm:flex-1 py-3.5 px-5 rounded-2xl bg-[#25D366] text-[#06361b] hover:bg-[#20ba5a] hover:text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <FaWhatsapp className="text-lg" />
                <span>Enviar Comprobante por WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="w-full sm:w-auto py-3.5 px-5 rounded-2xl bg-panel border border-line hover:border-primary text-ink text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <FaCopy className="text-xs text-muted" />
                <span>{copied ? "¡Copiado!" : "Copiar texto"}</span>
              </button>
            </div>

            <div className="rounded-2xl bg-primary/10 p-4 border border-primary/20 text-xs text-primary-ink flex items-start gap-3">
              <FaShieldAlt className="text-base shrink-0 mt-0.5" />
              <p>
                Al hacer clic en <strong>Descargar / Imprimir en PDF</strong> se abrirá el diálogo
                oficial del navegador para guardar el documento con diseño de membrete formal y tu
                firma incrustada. Presenta este folio al momento de la entrega de tu perrito.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          PRINT ONLY OFFICIAL DOCUMENT LAYOUT (RENDERED ONLY ON PRINT / PDF)
          ========================================================================= */}
      <div className="hidden print:block p-8 bg-white text-black font-sans leading-relaxed text-xs">
        {/* Header with Official Branding */}
        <div className="border-b-2 border-black pb-4 mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight uppercase">
              Lugo Vid Guardería & Pensión Canina
            </h1>
            <p className="text-[11px] text-gray-700 mt-0.5">
              Av. Niños Héroes 1275, Col. Oriental Sur, Colima, Colima • Tel: 312 593 8264
            </p>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">
              Pacto de Cuidado & Responsiva Oficial de Ingreso
            </p>
          </div>
          <div className="text-right">
            <span className="block text-[10px] uppercase font-bold text-gray-500">Folio Oficial</span>
            <span className="text-sm font-mono font-bold text-black">{folio || "LV-RESP-OFICIAL"}</span>
            <span className="block text-[10px] text-gray-600 mt-1">{timestamp}</span>
          </div>
        </div>

        {/* Client & Dog Identification Data Box */}
        <div className="mb-6 p-4 border border-gray-300 rounded-lg bg-gray-50">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2 border-b border-gray-200 pb-1">
            Datos del Tutor y Mascota Huésped
          </h2>
          <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-[11px]">
            <div>
              <strong className="text-gray-600">Nombre del Tutor:</strong>{" "}
              <span className="font-semibold text-black">{tutorName || "No especificado"}</span>
            </div>
            <div>
              <strong className="text-gray-600">Teléfono / WhatsApp:</strong>{" "}
              <span className="font-semibold text-black">{tutorPhone || "No especificado"}</span>
            </div>
            <div>
              <strong className="text-gray-600">Nombre del Perrito:</strong>{" "}
              <span className="font-semibold text-black">{dogName || "No especificado"}</span>{" "}
              {dogBreed && <span className="text-gray-500">({dogBreed})</span>}
            </div>
            <div>
              <strong className="text-gray-600">Servicio Contratado:</strong>{" "}
              <span className="font-semibold text-black">{serviceType}</span>
            </div>
            <div>
              <strong className="text-gray-600">Contacto de Emergencia:</strong>{" "}
              <span>{emergencyContact || "No especificado"}</span>
            </div>
            <div>
              <strong className="text-gray-600">Observaciones / Alergias:</strong>{" "}
              <span>{specialNotes || "Ninguna especificada"}</span>
            </div>
          </div>
        </div>

        {/* Executive Summary of Accepted Responsiva Points */}
        <div className="mb-6 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-black pb-1">
            Resumen de Términos, Condiciones y Responsiva Aceptados
          </h2>
          <ol className="list-decimal pl-4 space-y-1.5 text-[10px] text-gray-800 text-justify">
            <li>
              <strong>Estancia 100% Libre de Jaulas:</strong> El tutor comprende y acepta que la
              mascota convivirá en ambiente hogareño dentro de casa y en áreas de juego bajo
              supervisión continua y videovigilancia.
            </li>
            <li>
              <strong>Requisitos Sanitarios:</strong> El tutor declara bajo protesta de decir verdad
              que el perrito cuenta con esquema completo de vacunación y desparasitación vigente
              (NexGard, Bravecto o Simparica), está limpio y no se encuentra en periodo de celo.
            </li>
            <li>
              <strong>Alimento Propio:</strong> El tutor provee la alimentación habitual en
              porciones exactas para evitar desórdenes gastrointestinales o estrés en el huésped.
            </li>
            <li>
              <strong>Horarios y Check-out:</strong> La hora límite de salida en pensión es a las
              12:00 pm. Horarios de atención: L-V 8:00 a 19:00, Sáb 8:00 a 17:00, Dom 10:00 a 13:00.
              Fuera de este horario no se reciben ni entregan mascotas.
            </li>
            <li>
              <strong>Anticipo no reembolsable:</strong> El 50% de anticipo aparta la fecha y no es
              reembolsable; el restante 50% se liquida en el ingreso.
            </li>
            <li>
              <strong>Autorización Médica y Gastos:</strong> Ante contingencias médicas no
              previstas, Lugo Vid intentará comunicarse de inmediato. En caso de emergencia, se
              autoriza el traslado al médico veterinario, cuyos gastos correrán íntegramente por cuenta
              del tutor.
            </li>
          </ol>
        </div>

        {/* Signatures & Certification Area */}
        <div className="mt-8 pt-4 border-t-2 border-black grid grid-cols-2 gap-8 items-end">
          <div className="text-center">
            {signatureDataUrl ? (
              <img
                src={signatureDataUrl}
                alt="Firma del Tutor"
                className="max-h-16 mx-auto mb-1 object-contain"
              />
            ) : (
              <div className="h-16 border-b border-dashed border-gray-400 mb-1 flex items-end justify-center text-[10px] text-gray-400">
                Firma Electrónica Registrada
              </div>
            )}
            <div className="border-t border-black pt-1">
              <span className="font-bold block text-[11px] text-black">{tutorName || "Firma del Tutor"}</span>
              <span className="text-[9px] text-gray-600 block">Tutor Responsable • Huésped: {dogName}</span>
            </div>
          </div>

          <div className="text-center">
            <div className="h-16 flex items-center justify-center">
              <div className="text-center">
                <span className="text-lg">🐾</span>
                <span className="block text-[10px] font-bold text-gray-700">LUGO VID</span>
              </div>
            </div>
            <div className="border-t border-black pt-1">
              <span className="font-bold block text-[11px] text-black">Lugo Vid Guardería Canina</span>
              <span className="text-[9px] text-gray-600 block">Colima, Colima • Verificación Digital</span>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-[9px] text-gray-500 border-t border-gray-200 pt-3">
          Documento generado digitalmente por Lugo Vid Guardería & Pensión Canina • Folio: {folio} • Fecha: {timestamp}
        </div>
      </div>
    </div>
  );
}

