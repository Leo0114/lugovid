import React, { useEffect, useState } from "react";
import {
  FaShieldAlt,
  FaCheck,
  FaTimes,
  FaExternalLinkAlt,
  FaSignature,
  FaClock,
  FaFilePdf,
} from "react-icons/fa";

interface Props {
  variant?: "card" | "banner" | "compact";
  title?: string;
  className?: string;
}

export default function TermsConsentModal({
  variant = "card",
  title = "Pacto de cuidado y términos del servicio",
  className = "",
}: Props) {
  const [isOpen, setIsOpen] = useState(false);

  // Lock page scroll and close on Escape while the dialog is open.
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const keyPoints = [
    {
      title: "100% Libre de Jaulas",
      desc: "Estancia hogareña dentro de casa, sin encierros, con áreas de convivencia y asoleadero.",
    },
    {
      title: "Día Previo de Valoración",
      desc: "Evaluamos temperamento y sociabilidad en 1 día de guardería previa antes de su primera pensión.",
    },
    {
      title: "Cartilla y Desparasitación",
      desc: "Vacunas completas y desparasitación vigente (NexGard, Bravecto o Simparica). Sin pulgas ni garrapatas.",
    },
    {
      title: "Alimento Propio",
      desc: "Traer la comida habitual en porciones marcadas para evitar estrés gástrico o desórdenes estomacales.",
    },
    {
      title: "Check-out 12:00 PM y Anticipo",
      desc: "50% de anticipo para apartar fecha. Salida en pensión hasta las 12:00 pm (después aplica guardería).",
    },
    {
      title: "Autorización Médica",
      desc: "Autorización de traslado y atención veterinaria ante emergencias con aviso inmediato al tutor.",
    },
  ];

  return (
    <>
      {variant === "card" && (
        <div
          className={`rounded-3xl bg-panel p-6 md:p-8 shadow-e2 ring-1 ring-line border-l-4 border-secondary ${className}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-secondary-ink">
                <FaShieldAlt className="text-sm" />
                Seguridad & Confianza Mutua
              </span>
              <h3 className="text-xl md:text-2xl font-bold text-ink">
                {title}
              </h3>
              <p className="text-xs md:text-sm text-muted leading-relaxed">
                Para el bienestar de tu perrito y de toda la manada, operamos con
                protocolos claros de admisión, estancia sin jaulas y autorización médica para emergencias.
              </p>
            </div>

            <div className="flex flex-col min-[420px]:flex-row sm:flex-col items-stretch gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="btn btn-secondary text-xs uppercase tracking-wider py-2.5 px-4 cursor-pointer"
              >
                <span>Ver requisitos clave</span>
              </button>
              <a
                href="/terminos"
                className="btn btn-primary text-xs uppercase tracking-wider py-2.5 px-4 flex items-center justify-center gap-1.5"
              >
                <FaSignature className="text-xs" />
                <span>Leer y firmar</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {variant === "banner" && (
        <div
          className={`p-4 md:p-5 rounded-2xl bg-primary/10 border border-primary/20 flex flex-col md:flex-row md:items-center justify-between gap-4 ${className}`}
        >
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/20 text-primary-ink flex items-center justify-center shrink-0 mt-0.5">
              <FaShieldAlt className="text-base" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-ink">
                Protocolo de ingreso Lugo Vid
              </h4>
              <p className="text-xs text-muted mt-0.5">
                Requerimos valoración previa de guardería, cartilla al día y aceptación de los términos del servicio.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="text-xs font-semibold text-primary-ink hover:underline py-1.5 px-3 rounded-lg hover:bg-panel transition-colors cursor-pointer"
            >
              Requisitos
            </button>
            <a
              href="/terminos"
              className="btn btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
            >
              <span>Ver y Firmar</span>
              <FaExternalLinkAlt className="text-[10px]" />
            </a>
          </div>
        </div>
      )}

      {variant === "compact" && (
        <div
          className={`p-3 rounded-xl bg-panel ring-1 ring-line text-xs flex items-center justify-between gap-3 ${className}`}
        >
          <span className="text-muted flex items-center gap-2">
            <FaShieldAlt className="text-secondary-ink" />
            <span>Aceptación de términos obligatoria al ingresar</span>
          </span>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="font-semibold text-primary-ink hover:underline shrink-0 cursor-pointer"
          >
            Ver detalles
          </button>
        </div>
      )}

      {/* Accessible Interactive Modal Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-baseBlack/70 backdrop-blur-xs"
          onClick={() => setIsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="terms-modal-title"
            className="relative w-full max-w-2xl rounded-t-3xl sm:rounded-3xl bg-panel p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 md:p-8 shadow-e3 border border-line space-y-6 max-h-[92dvh] overflow-y-auto overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-secondary-ink flex items-center gap-1.5">
                  <FaShieldAlt /> Protocolo Oficial
                </span>
                <h3 id="terms-modal-title" className="text-xl md:text-2xl font-bold text-ink mt-1 text-balance">
                  Pacto de Cuidado & Requisitos de Admisión
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="h-10 w-10 shrink-0 rounded-full bg-canvas hover:bg-line text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Cerrar modal"
              >
                <FaTimes />
              </button>
            </div>

            {/* Content Points Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              {keyPoints.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-canvas border border-line space-y-1"
                >
                  <h4 className="font-bold text-ink flex items-center gap-2">
                    <span className="h-5 w-5 rounded-full bg-secondary/15 text-secondary-ink flex items-center justify-center text-[9px] shrink-0">
                      <FaCheck aria-hidden="true" />
                    </span>
                    {item.title}
                  </h4>
                  <p className="text-muted text-[11px] leading-relaxed pl-7">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Note & Actions Footer */}
            <div className="p-4 rounded-2xl bg-canvas-alt border border-line text-xs text-muted space-y-2">
              <p>
                <strong>Importante:</strong> Al contratar cualquier servicio en Lugo Vid, el tutor
                acepta la autorización médica para emergencias y los horarios de atención (lunes a viernes
                de 8:00 a 19:00, sábado de 8:00 a 17:00 y domingo de 10:00 a 13:00).
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full sm:w-auto py-2.5 px-4 rounded-xl border border-line hover:bg-canvas text-xs font-bold text-muted transition-colors cursor-pointer"
              >
                Cerrar
              </button>
              <a
                href="/terminos"
                className="w-full sm:w-auto btn btn-primary py-2.5 px-5 text-xs font-bold flex items-center justify-center gap-2"
              >
                <FaSignature className="text-xs" />
                <span>Leer términos y firmar</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

