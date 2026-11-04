import React, { useState, useRef, useEffect } from "react";
import {
  FaCheckCircle,
  FaFilePdf,
  FaWhatsapp,
  FaShieldAlt,
  FaSignature,
  FaCopy,
  FaExclamationTriangle,
  FaClock,
  FaDog,
  FaHome,
  FaFileMedical,
  FaPaw,
  FaUndo,
  FaUserShield,
  FaChevronRight,
  FaCheck,
  FaCommentMedical,
  FaPhoneAlt,
  FaUserAlt,
} from "react-icons/fa";
import { lugoTermsData } from "../../constants/terminos";

export default function TermsAcceptanceApp() {
  const [activeTab, setActiveTab] = useState<string>("requisitos");

  // Form Fields
  const [tutorName, setTutorName] = useState("");
  const [tutorPhone, setTutorPhone] = useState("");
  const [dogName, setDogName] = useState("");
  const [dogBreed, setDogBreed] = useState("");
  const [dogSize, setDogSize] = useState("Mediano (10 a 20 kg)");
  const [serviceType, setServiceType] = useState("Pensión canina (Sin jaulas)");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [comments, setComments] = useState("");
  const [acceptedCheckbox, setAcceptedCheckbox] = useState(false);

  // States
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
      `*ACEPTACIÓN DE TÉRMINOS & RESPONSIVA LUGO VID*\n\n` +
      `*Folio Oficial:* ${folio}\n` +
      `*Fecha:* ${timestamp}\n\n` +
      `*DATOS DEL TUTOR:*\n` +
      `• Nombre: ${tutorName}\n` +
      `• Teléfono / WhatsApp: ${tutorPhone}\n\n` +
      `*DATOS DE LA MASCOTA:*\n` +
      `• Nombre: ${dogName}\n` +
      `• Raza: ${dogBreed || "No especificada"}\n` +
      `• Tamaño: ${dogSize}\n` +
      `• Servicio: ${serviceType}\n\n` +
      `*CONTACTO DE EMERGENCIA:*\n` +
      `• Nombre: ${emergencyName || "No especificado"}\n` +
      `• Teléfono: ${emergencyPhone || "No especificado"}\n\n` +
      `${comments ? `*COMENTARIOS Y OBSERVACIONES:*\n${comments}\n\n` : ""}` +
      `*ESTADO:* Aceptado y firmado digitalmente de conformidad con el protocolo oficial de Lugo Vid (Estancia libre de jaulas, esquema de vacunación vigente, check-out a las 12:00 pm y responsiva médica autorizada).`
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

  // Helper for section icons
  const renderSectionIcon = (iconName: string) => {
    switch (iconName) {
      case "shield":
        return <FaShieldAlt className="text-base shrink-0" />;
      case "home":
        return <FaHome className="text-base shrink-0" />;
      case "clock":
        return <FaClock className="text-base shrink-0" />;
      case "medical":
        return <FaFileMedical className="text-base shrink-0" />;
      case "paw":
      default:
        return <FaPaw className="text-base shrink-0" />;
    }
  };

  return (
    <div className="w-full">
      {/* =========================================================================
          SCREEN INTERFACE (FULL WIDTH, RESPONSIVE SPLIT LAYOUT)
          ========================================================================= */}
      <div className="print:hidden space-y-12">
        {/* =======================================================================
            TERMS READER: SPLIT VIEW ON DESKTOP, FLUID CHIPS ON MOBILE
            No text truncation, high craft, responsive
            ======================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Navigation Column (Sidebar on desktop, horizontal scroll on mobile) */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-3">
            <div className="hidden lg:block mb-2 px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-muted">
                Índice de Cláusulas
              </span>
            </div>

            {/* Mobile Horizontal Pill Bar */}
            <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
              {lugoTermsData.secciones.map((sec) => {
                const isActive = activeTab === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveTab(sec.id)}
                    className={`whitespace-nowrap px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
                      isActive
                        ? "bg-primary text-white shadow-md"
                        : "bg-panel text-ink hover:bg-canvas border border-line"
                    }`}
                  >
                    {renderSectionIcon(sec.iconName)}
                    <span>{sec.shortTitle}</span>
                    {sec.badge && (
                      <span
                        className={`text-[9px] uppercase px-1.5 py-0.5 rounded-md font-bold ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-secondary/15 text-secondary-ink"
                        }`}
                      >
                        {sec.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Desktop Vertical Sidebar Cards */}
            <div className="hidden lg:flex flex-col space-y-2">
              {lugoTermsData.secciones.map((sec) => {
                const isActive = activeTab === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveTab(sec.id)}
                    className={`w-full p-4 rounded-2xl text-left transition-all duration-200 flex items-center justify-between group cursor-pointer ${
                      isActive
                        ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02] ring-2 ring-primary/40"
                        : "bg-panel hover:bg-canvas-alt text-ink border border-line hover:border-primary/40 shadow-xs"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-primary/10 text-primary-ink group-hover:bg-primary group-hover:text-white transition-colors"
                        }`}
                      >
                        {renderSectionIcon(sec.iconName)}
                      </div>
                      <div className="min-w-0">
                        <span className="block text-sm font-bold truncate">
                          {sec.shortTitle}
                        </span>
                        <span
                          className={`block text-[11px] truncate ${
                            isActive ? "text-white/80" : "text-muted"
                          }`}
                        >
                          {sec.clauses.length} cláusulas oficiales
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 pl-2">
                      {sec.badge && (
                        <span
                          className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-secondary/15 text-secondary-ink border border-secondary/30"
                          }`}
                        >
                          {sec.badge}
                        </span>
                      )}
                      <FaChevronRight
                        className={`text-xs transition-transform ${
                          isActive
                            ? "translate-x-0.5 text-white"
                            : "text-muted group-hover:text-ink"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick Guarantees Reminder */}
            <div className="hidden lg:block p-4 rounded-2xl bg-panel border border-line text-xs space-y-2 mt-4">
              <span className="font-bold text-ink block flex items-center gap-1.5">
                <FaUserShield className="text-secondary-ink" />
                <span>Garantía de Confianza</span>
              </span>
              <p className="text-muted leading-relaxed">
                Todas las cláusulas están diseñadas para proteger la salud, descanso y
                tranquilidad de cada huésped sin utilizar jaulas ni métodos de confinamiento.
              </p>
            </div>
          </div>

          {/* Clauses Content Display Area */}
          <div className="lg:col-span-8 xl:col-span-9 rounded-3xl bg-panel p-6 sm:p-8 md:p-10 shadow-e2 ring-1 ring-line">
            {lugoTermsData.secciones
              .filter((s) => s.id === activeTab)
              .map((section) => (
                <div key={section.id} className="space-y-6">
                  {/* Section Title Header */}
                  <div className="border-b border-line pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-secondary-ink">
                        Sección Oficial
                      </span>
                      <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-ink mt-0.5">
                        {section.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-muted mt-1 leading-relaxed">
                        {section.subtitle}
                      </p>
                    </div>
                    {section.badge && (
                      <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-secondary/10 text-secondary-ink border border-secondary/30">
                        <FaShieldAlt className="text-xs" />
                        {section.badge}
                      </span>
                    )}
                  </div>

                  {/* Clauses Cards List */}
                  <div className="space-y-4">
                    {section.clauses.map((clause) => (
                      <div
                        key={clause.number}
                        className={`p-5 rounded-2xl transition-all ${
                          clause.important
                            ? "bg-accent/10 border-l-4 border-accent text-ink"
                            : "bg-canvas/70 border border-line/80 hover:border-line"
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <span className="shrink-0 text-xs font-bold px-2.5 py-1 rounded-lg bg-panel ring-1 ring-line text-primary-ink font-mono mt-0.5">
                            {clause.number}
                          </span>
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <h3 className="text-sm sm:text-base font-bold text-ink flex flex-wrap items-center gap-2">
                              <span>{clause.heading}</span>
                              {clause.important && (
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-accent flex items-center gap-1">
                                  <FaExclamationTriangle /> Requisito Crítico
                                </span>
                              )}
                            </h3>
                            <p className="text-xs sm:text-sm text-ink/85 leading-relaxed">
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
        </div>

        {/* =======================================================================
            FORM & DIGITAL SIGNATURE SECTION (ORGANIZED, SEPARATED FIELDS)
            ======================================================================= */}
        <div className="rounded-3xl bg-panel p-6 sm:p-8 md:p-10 shadow-e2 ring-1 ring-line">
          <div className="max-w-3xl border-b border-line pb-6">
            <div className="flex items-center gap-2 text-primary-ink text-xs font-bold uppercase tracking-wider mb-2">
              <FaSignature className="text-sm" />
              <span>Pacto de Cuidado & Consentimiento Informado</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink">
              Firma Digital & Formalización del Servicio
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-2 leading-relaxed">
              Ingresa los datos solicitados a continuación para generar tu comprobante formal.
              Podrás <strong>descargar tu contrato oficial en PDF</strong> o <strong>enviarlo directamente a nuestro WhatsApp</strong> para
              su validación antes de ingresar a las instalaciones.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-8">
            {/* 1. Datos del Tutor */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-ink flex items-center gap-2 border-l-2 border-primary pl-2">
                <FaUserAlt className="text-primary text-xs" />
                <span>1. Datos del Tutor Responsable</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                    Nombre completo del Tutor <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Sofía Martínez Gómez"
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
            </div>

            {/* 2. Datos de la Mascota (Raza y Tamaño separados) */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-ink flex items-center gap-2 border-l-2 border-secondary pl-2">
                <FaDog className="text-secondary text-xs" />
                <span>2. Datos de la Mascota & Servicio</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

                {/* Campo Raza Separado */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                    Raza de la Mascota <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Golden Retriever, Mestizo, Pug..."
                    value={dogBreed}
                    onChange={(e) => setDogBreed(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>

                {/* Campo Tamaño Separado (Select con los tamaños que maneja Lugo Vid) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                    Tamaño de la Mascota <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={dogSize}
                    onChange={(e) => setDogSize(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all cursor-pointer"
                  >
                    <option value="Chico (Menos de 10 kg)">Chico (Menos de 10 kg)</option>
                    <option value="Mediano (10 a 20 kg)">Mediano (10 a 20 kg)</option>
                    <option value="Grande (20 a 30 kg)">Grande (20 a 30 kg)</option>
                    <option value="Extra Grande (Más de 30 kg)">Extra Grande (Más de 30 kg)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                    Servicio a Contratar <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all cursor-pointer"
                  >
                    <option value="Pensión canina (Sin jaulas)">Pensión canina (Sin jaulas)</option>
                    <option value="Guardería de día (hasta 9h)">Guardería de día (hasta 9h)</option>
                    <option value="Baños y Grooming">Baños & Grooming (Lunes 30% OFF)</option>
                    <option value="Escuela Canina (5 semanas)">Escuela Canina (5 semanas)</option>
                    <option value="Paseos y Ejercicio">Paseos y ejercicio supervisado</option>
                    <option value="Pool Day / Recreación">Pool Day / Eventos recreativos</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 3. Contacto de Emergencia (Separado en 2 campos: Nombre y Teléfono) */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-ink flex items-center gap-2 border-l-2 border-amber-500 pl-2">
                <FaPhoneAlt className="text-amber-500 text-xs" />
                <span>3. Contacto de Emergencia Alterno</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                    Nombre del Contacto de Emergencia <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Carlos Mendoza (Familiar o amigo)"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                    Teléfono del Contacto de Emergencia <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Ej. 312 987 6543"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>
              </div>
            </div>

            {/* 4. Sección de Comentarios Adicionales */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-ink flex items-center gap-2 border-l-2 border-purple-500 pl-2">
                <FaCommentMedical className="text-purple-500 text-xs" />
                <span>4. Comentarios Adicionales & Cuidados Especiales</span>
              </h3>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                  Observaciones médicas, alergias, medicación con dosis y horarios, hábitos de alimentación o conducta
                </label>
                <textarea
                  rows={3}
                  placeholder="Ej. Es alérgico al pollo. Toma medicamento a las 2:00 pm (se entrega receta y dosis). Le dan miedo los truenos..."
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-y"
                />
              </div>
            </div>

            {/* 5. Firma Digital Táctil */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-2">
                  <FaSignature className="text-secondary-ink text-sm" />
                  <span>Firma Digital del Tutor (Dibuja con dedo o mouse)</span>
                  <span className="text-red-500">*</span>
                </label>
                {isSigned && (
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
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
                  className="w-full h-40 cursor-crosshair block"
                />
                {!isSigned && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-muted/50 text-xs sm:text-sm font-medium">
                    Firma aquí usando tu dedo en el teléfono o el mouse en computadora
                  </div>
                )}
              </div>
              <p className="text-[11px] text-muted">
                Tu trazo digital se estampará con validez en el contrato final exportable.
              </p>
            </div>

            {/* Checkbox Legal Formal */}
            <div className="p-4 sm:p-5 rounded-2xl bg-canvas border border-line flex items-start gap-3.5">
              <input
                type="checkbox"
                id="check-terms-formal"
                required
                checked={acceptedCheckbox}
                onChange={(e) => setAcceptedCheckbox(e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-line text-primary focus:ring-primary cursor-pointer accent-primary shrink-0"
              />
              <label
                htmlFor="check-terms-formal"
                className="text-xs sm:text-sm text-ink/90 leading-relaxed cursor-pointer select-none"
              >
                Declaro bajo protesta de decir verdad que los datos proporcionados son verídicos,
                que mi mascota cuenta con su <strong>esquema de vacunación y desparasitación vigente</strong>,
                y que <strong>acepto de conformidad y en su totalidad</strong> las cláusulas del{" "}
                <strong>Contrato de Hospedaje, Carta Responsiva y Autorización Médica Veterinaria</strong> de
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
                <span>Generar Contrato & Responsiva Oficial</span>
              </button>
            </div>
          </form>
        </div>

        {/* =======================================================================
            DECISION HUB / CONFIRMATION (SHOWN AFTER GENERATION)
            The user can choose between downloading PDF or sending to WhatsApp
            ======================================================================= */}
        {hasSubmitted && (
          <div
            id="confirmacion-responsiva"
            className="rounded-3xl bg-linear-to-b from-panel via-panel to-canvas p-6 sm:p-8 md:p-10 shadow-e3 border-2 border-secondary/40 ring-4 ring-secondary/10 space-y-8"
          >
            {/* Header with Verification Status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-3xl shrink-0 shadow-inner">
                  <FaCheckCircle />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-secondary-ink">
                    Registro Formal Verificado
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-ink">
                    ¡Responsiva y Contrato Generados!
                  </h3>
                  <p className="text-xs sm:text-sm text-muted mt-0.5">
                    Folio Oficial: <strong className="text-ink font-mono">{folio}</strong> • {timestamp}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 self-start sm:self-center px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                <FaCheck className="text-xs" /> Aceptación Vigente
              </span>
            </div>

            {/* Summary Data Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-panel border border-line">
                <span className="text-muted block text-[11px]">Tutor</span>
                <span className="font-bold text-ink truncate block mt-0.5">{tutorName}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-panel border border-line">
                <span className="text-muted block text-[11px]">Perrito</span>
                <span className="font-bold text-ink truncate block mt-0.5">{dogName}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-panel border border-line">
                <span className="text-muted block text-[11px]">Raza</span>
                <span className="font-bold text-ink truncate block mt-0.5">{dogBreed}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-panel border border-line">
                <span className="text-muted block text-[11px]">Tamaño</span>
                <span className="font-bold text-ink truncate block mt-0.5">{dogSize}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-panel border border-line">
                <span className="text-muted block text-[11px]">Servicio</span>
                <span className="font-bold text-ink truncate block mt-0.5">{serviceType}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-panel border border-line">
                <span className="text-muted block text-[11px]">Tel. Emergencia</span>
                <span className="font-bold text-ink truncate block mt-0.5">{emergencyPhone}</span>
              </div>
            </div>

            {/* Distinct Decision Options for User */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted">
                ¿Qué deseas hacer ahora? Elige una de las siguientes opciones:
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Option 1: Descargar PDF */}
                <div className="p-5 rounded-2xl bg-panel border-2 border-primary/30 hover:border-primary flex flex-col justify-between transition-all group shadow-sm">
                  <div className="space-y-2 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-lg">
                      <FaFilePdf />
                    </div>
                    <h5 className="text-base font-bold text-ink">
                      Descargar Contrato Oficial en PDF
                    </h5>
                    <p className="text-xs text-muted leading-relaxed">
                      Genera el contrato legal completo con membrete notarial, datos de las partes,
                      cláusulas jurídicas y tu firma digital plasmada, listo para imprimir o guardar.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="w-full py-3.5 px-4 rounded-xl bg-deep text-white hover:bg-primary font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <FaFilePdf className="text-secondary-ink text-sm" />
                    <span>Descargar / Imprimir PDF</span>
                  </button>
                </div>

                {/* Option 2: Enviar a WhatsApp de Lugo Vid */}
                <div className="p-5 rounded-2xl bg-panel border-2 border-emerald-500/30 hover:border-emerald-500 flex flex-col justify-between transition-all group shadow-sm">
                  <div className="space-y-2 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center text-lg">
                      <FaWhatsapp />
                    </div>
                    <h5 className="text-base font-bold text-ink">
                      Enviar Comprobante a nuestro WhatsApp
                    </h5>
                    <p className="text-xs text-muted leading-relaxed">
                      Envía directamente la confirmación de responsiva con folio y datos al WhatsApp oficial de Lugo Vid para que la encargada verifique tu reservación de inmediato.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleWhatsAppSend}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#25D366] text-[#06361b] hover:bg-[#20ba5a] hover:text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <FaWhatsapp className="text-base" />
                    <span>Enviar a WhatsApp Lugo Vid</span>
                  </button>
                </div>
              </div>

              {/* Secondary Option: Copy */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="py-2.5 px-4 rounded-xl bg-panel border border-line hover:border-primary text-xs font-semibold text-muted hover:text-ink transition-all flex items-center gap-2 cursor-pointer"
                >
                  <FaCopy className="text-xs" />
                  <span>{copied ? "¡Texto del comprobante copiado!" : "Copiar texto del comprobante"}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          PRINT ONLY OFFICIAL LEGAL CONTRACT LAYOUT
          Strict, formal, serious Mexican legal responsiva layout
          ========================================================================= */}
      <div className="hidden print:block p-8 bg-white text-black font-serif text-[11px] leading-relaxed">
        {/* Formal Institutional Header */}
        <div className="border-b-2 border-black pb-4 mb-4 flex items-start justify-between">
          <div>
            <h1 className="text-base font-bold tracking-wide uppercase font-sans">
              LUGO VID • ESTANCIA & CUIDADO CANINO INTEGRAL
            </h1>
            <p className="text-[10px] text-gray-700 font-sans mt-0.5">
              Av. Niños Héroes 1275, Colonia Oriental Sur, Colima, Colima, C.P. 28046
            </p>
            <p className="text-[9px] text-gray-600 font-sans">
              Atención y WhatsApp: (312) 593-8264 • Correo: contacto@lugovid.com
            </p>
          </div>
          <div className="text-right border-2 border-black p-2 rounded bg-gray-50 min-w-[170px]">
            <span className="block text-[9px] uppercase font-bold text-gray-600 font-sans">
              Folio de Responsiva
            </span>
            <span className="text-sm font-mono font-bold text-black block">{folio}</span>
            <span className="block text-[8px] text-gray-600 font-sans mt-0.5">{timestamp}</span>
          </div>
        </div>

        {/* Solemn Title */}
        <div className="text-center my-4 pb-2 border-b border-gray-300">
          <h2 className="text-xs font-bold uppercase tracking-wider font-sans">
            CONTRATO DE HOSPEDAJE CANINO, CARTA RESPONSIVA Y CONSENTIMIENTO INFORMADO
          </h2>
          <p className="text-[9px] text-gray-600 italic mt-0.5">
            Régimen de Estancia Libre de Jaulas y Asistencia Médica Veterinaria
          </p>
        </div>

        <p className="text-justify mb-3 text-[10px]">
          Conste por el presente instrumento privado que celebran, por una parte, <strong>LUGO VID</strong>, representada
          por su personal acreditado, y por la otra parte, el <strong>TUTOR O PROPIETARIO RESPONSABLE</strong>, cuyos datos
          de identificación y datos del ejemplar canino se hacen constar a continuación bajo protesta de decir verdad:
        </p>

        {/* Formal Data Table */}
        <div className="mb-4 border border-black">
          <div className="bg-gray-100 border-b border-black px-2 py-1 font-bold text-[9px] font-sans uppercase">
            I. Cédula de Identificación del Tutor y Mascota Huésped
          </div>
          <table className="w-full text-[9px] border-collapse">
            <tbody>
              <tr className="border-b border-gray-300">
                <td className="p-1.5 w-1/4 font-bold bg-gray-50 border-r border-gray-300">Tutor Responsable:</td>
                <td className="p-1.5 w-1/4 border-r border-gray-300">{tutorName || "—"}</td>
                <td className="p-1.5 w-1/4 font-bold bg-gray-50 border-r border-gray-300">Teléfono / WhatsApp:</td>
                <td className="p-1.5 w-1/4">{tutorPhone || "—"}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="p-1.5 font-bold bg-gray-50 border-r border-gray-300">Nombre de la Mascota:</td>
                <td className="p-1.5 border-r border-gray-300">{dogName || "—"}</td>
                <td className="p-1.5 font-bold bg-gray-50 border-r border-gray-300">Raza del Ejemplar:</td>
                <td className="p-1.5">{dogBreed || "Mestizo"}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="p-1.5 font-bold bg-gray-50 border-r border-gray-300">Tamaño / Rango Peso:</td>
                <td className="p-1.5 border-r border-gray-300">{dogSize}</td>
                <td className="p-1.5 font-bold bg-gray-50 border-r border-gray-300">Servicio Contratado:</td>
                <td className="p-1.5">{serviceType}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="p-1.5 font-bold bg-gray-50 border-r border-gray-300">Contacto de Emergencia:</td>
                <td className="p-1.5 border-r border-gray-300">{emergencyName || "—"}</td>
                <td className="p-1.5 font-bold bg-gray-50 border-r border-gray-300">Teléfono Emergencia:</td>
                <td className="p-1.5">{emergencyPhone || "—"}</td>
              </tr>
              <tr>
                <td className="p-1.5 font-bold bg-gray-50 border-r border-gray-300 align-top">Observaciones / Alergias:</td>
                <td colSpan={3} className="p-1.5 italic text-gray-800">
                  {comments || "Sin observaciones médicas, alergias ni antecedentes clínicos especiales declarados."}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Formal Legal Clauses */}
        <div className="space-y-2 mb-4 text-[9px] text-justify">
          <div className="bg-gray-100 border-y border-black px-2 py-0.5 font-bold font-sans uppercase text-[9px]">
            II. Cláusulas y Condiciones del Servicio
          </div>

          <p>
            <strong>PRIMERA. OBJETO Y MODALIDAD LIBRE DE JAULAS:</strong> Lugo Vid se obliga a proporcionar alojamiento,
            convivencia y recreación a la mascota dentro de casa en grupos controlados, sin encierro en jaulas ni corrales punitivos,
            con supervisión continua y videovigilancia perimetral activa.
          </p>

          <p>
            <strong>SEGUNDA. DECLARACIÓN SANITARIA Y REQUISITOS OBLIGATORIOS:</strong> El Tutor declara bajo protesta de decir
            verdad que la mascota cuenta con esquema de vacunación completo (múltiple, rabia, bordetella) y desparasitación
            vigente comprobable (NexGard, Bravecto o Simparica). Se hace constar que no presenta pulgas ni garrapatas y no se
            encuentra en periodo de celo. Asimismo, el Tutor reconoce la obligatoriedad de haber cursado la guardería previa de valoración.
          </p>

          <p>
            <strong>TERCERA. ALIMENTACIÓN Y PERTENENCIAS:</strong> El Tutor provee la porción exacta de alimento habitual de la
            mascota para prevenir cuadros de estrés gástrico. Lugo Vid no se responsabiliza por daños o desgaste natural de juguetes,
            correas o pertenencias traídas a la estancia.
          </p>

          <p>
            <strong>CUARTA. HORARIOS DE ENTREGA Y CHECK-OUT:</strong> La hora límite de entrega en pensión es a las 12:00 horas
            (mediodía). Posterior a dicho horario, se devengará el costo de guardería según el tamaño de la mascota. Los horarios
            de atención son estrictos (L-V 8:00 a 19:00 hrs, Sáb 8:00 a 17:00 hrs, Dom 10:00 a 13:00 hrs). Fuera de horario
            no se reciben ni entregan ejemplares por respeto al descanso del grupo.
          </p>

          <p>
            <strong>QUINTA. POLÍTICA DE ANTICIPO Y LIQUIDACIÓN:</strong> El anticipo del 50% garantiza la fecha y no es
            reembolsable bajo ninguna circunstancia. El 50% restante se liquida obligatoriamente al ingresar.
          </p>

          <p>
            <strong>SEXTA. RESPONSIVA MÉDICA Y AUTORIZACIÓN VETERINARIA EXPRESA:</strong> En caso de contingencia médica, accidente
            o síntoma atípico, Lugo Vid procurará contactar de inmediato al Tutor y a su Contacto de Emergencia. En caso de no ser
            localizables o de suscitarse una urgencia que comprometa la salud o vida del canino, <strong>EL TUTOR CONCEDE PODER Y AUTORIZACIÓN
            EXPRESA E IRREVOCABLE A LUGO VID</strong> para trasladar al animal a la clínica veterinaria designada. <strong>TODOS LOS GASTOS
            MÉDICOS, HONORARIOS, ESTUDIOS, MEDICAMENTOS Y TRASLADOS SERÁN CUBIERTOS EN SU TOTALIDAD POR EL TUTOR</strong> al momento de la entrega.
          </p>

          <p>
            <strong>SÉPTIMA. EXCLUSIÓN DE RESPONSABILIDAD:</strong> Lugo Vid queda deslindado de responsabilidad jurídica derivada
            de padecimientos preexistentes no declarados, condiciones congénitas o episodios fortuitos de fuerza mayor no imputables
            a negligencia comprobada.
          </p>
        </div>

        {/* Solemn Signature Block */}
        <div className="mt-4 pt-2 border-t border-black">
          <p className="text-center italic text-[9px] mb-4">
            Enteradas las partes del contenido y fuerza legal de este instrumento, lo ratifican y firman de mutuo acuerdo
            en la Ciudad de Colima, Colima, a {timestamp}.
          </p>

          <div className="grid grid-cols-2 gap-8 items-end text-center">
            {/* Tutor Signature */}
            <div className="border border-gray-400 p-2 rounded">
              <div className="h-16 flex items-center justify-center">
                {signatureDataUrl ? (
                  <img
                    src={signatureDataUrl}
                    alt="Firma del Tutor"
                    className="max-h-14 mx-auto object-contain"
                  />
                ) : (
                  <span className="text-[9px] text-gray-400 italic">Firma Digital Registrada</span>
                )}
              </div>
              <div className="border-t border-black pt-1">
                <span className="font-bold text-[10px] block uppercase">{tutorName || "EL TUTOR RESPONSABLE"}</span>
                <span className="text-[8px] text-gray-600 block">Propietario / Representante Legal</span>
              </div>
            </div>

            {/* Lugo Vid Signature & Seal */}
            <div className="border border-gray-400 p-2 rounded bg-gray-50">
              <div className="h-16 flex flex-col items-center justify-center">
                <span className="font-bold font-sans text-[10px] tracking-widest text-black">LUGO VID</span>
                <span className="text-[8px] font-mono text-gray-600">CERTIFICACIÓN DIGITAL</span>
                <span className="text-[7px] text-gray-500 font-mono mt-0.5">FOLIO: {folio}</span>
              </div>
              <div className="border-t border-black pt-1">
                <span className="font-bold text-[10px] block uppercase">POR LUGO VID CUIDADO CANINO</span>
                <span className="text-[8px] text-gray-600 block">Recepción y Registro de Ingreso</span>
              </div>
            </div>
          </div>
        </div>

        {/* Legal Micro Footer */}
        <div className="mt-4 text-center text-[7.5px] text-gray-500 border-t border-gray-200 pt-1 font-sans">
          Documento digital oficial de control y responsiva médica • Lugo Vid Guardería & Pensión Canina • Folio: {folio}
        </div>
      </div>
    </div>
  );
}
