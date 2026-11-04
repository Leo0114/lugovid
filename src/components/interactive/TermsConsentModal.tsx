import React, { useState } from "react";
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
  title = "Pacto de Cuidado & Responsiva de Servicios",
  className = "",
}: Props) {
  const [isOpen, setIsOpen] = useState(false);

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
      title: "Responsiva Médica",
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
                protocolos claros de admisión, estancia sin jaulas y responsiva médica.
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-col items-stretch gap-2.5 shrink-0">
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
                <span>Firmar responsiva</span>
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
                Protocolo de Ingreso & Responsiva Lugo Vid
              </h4>
              <p className="text-xs text-muted mt-0.5">
                Requerimos valoración previa de guardería, cartilla al día y aceptación de responsiva.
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
            <span>Aceptación de responsiva obligatoria al ingresar</span>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-baseBlack/70 backdrop-blur-xs animate-fadeIn"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl rounded-3xl bg-panel p-6 md:p-8 shadow-e3 border border-line space-y-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-secondary-ink flex items-center gap-1.5">
                  <FaShieldAlt /> Protocolo Oficial
                </span>
                <h3 className="text-xl md:text-2xl font-bold text-ink mt-1">
                  Pacto de Cuidado & Requisitos de Admisión
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="h-9 w-9 rounded-full bg-canvas hover:bg-line text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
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
                    <span className="h-5 w-5 rounded-full bg-secondary/15 text-secondary-ink flex items-center justify-center text-[10px] shrink-0 font-mono">
                      ✓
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
                acepta nuestra responsiva médica y los horarios de atención (L–V 8:00 a 19:00, Sáb
                8:00 a 17:00, Dom 10:00 a 13:00).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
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
                <span>Ir a la página de Términos & Firmar</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

