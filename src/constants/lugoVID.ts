export interface PromoItem {
  id: string;
  titulo: string;
  subtitulo?: string;
  descripcion: string;
  condiciones?: string[];
  badge?: string;
}

export interface DailyPromo {
  dia: string;
  titulo: string;
  descripcion: string;
  notas?: string[];
  copySugerido?: string;
}

export interface SurpriseFriday {
  numero: number;
  dia: string;
  promocion: string;
  mecanica: string;
}

export interface FlashPromoIdea {
  titulo: string;
  temporalidad: string[];
  formatoSugerido: string;
}

export interface LugovidContactInfo {
  citasWhatsappUrl: string;
  citasTelefonoDisplay: string;
  grupoPromocionesUrl: string;
  ctaRedes: string;
}

export interface LugovidPromosData {
  marca: string;
  contacto: LugovidContactInfo;
  promocionesFijas: PromoItem[];
  promocionesPorDia: DailyPromo[];
  promocionesTemporales: PromoItem[];
  ideasPromosFlash: FlashPromoIdea[];
  calendarioViernesSorpresa: SurpriseFriday[];
}

export const LUGOVID_DATA: LugovidPromosData = {
  marca: "LugoVID | Estancia Canina",
  contacto: {
    citasWhatsappUrl: "https://wa.me/523125938264",
    citasTelefonoDisplay: "(312) 593-8264",
    grupoPromocionesUrl: "https://chat.whatsapp.com/KNwNc08HFZxLZh2GyIhXWP?mode=wwt",
    ctaRedes: "Únete a nuestro grupo de WhatsApp",
  },
  promocionesFijas: [
    {
      id: "bano-estancia-larga",
      titulo: "Baño 50% en estancias de +8 noches",
      descripcion: "50% de descuento en baño como beneficio exclusivo para estancias de hotel largas.",
      condiciones: ["Aplica en estancias mayores a 8 noches."],
      badge: "Beneficio Hotel Largo",
    },
    {
      id: "recomienda-y-gana",
      titulo: "Recomienda y gana una noche",
      subtitulo: "¡Recomienda LugoVID y gana una noche de hotel!",
      descripcion:
        "Recomienda a un amigo, familiar o conocido. Si esa persona agenda su primera estancia con nosotros, tú ganas una noche de hotel para un perrito.",
      condiciones: [
        "Sin condiciones de fecha.",
        "Puedes utilizarla cuando quieras.",
        "Puedes utilizarla con el perrito que tú elijas.",
      ],
    },
  ],
  promocionesPorDia: [
    {
      dia: "Lunes",
      titulo: "Lunes de Spa",
      descripcion: "Descuento especial en servicios de baño todos los lunes.",
      notas: [
        'Fase 1: "Último mes del -30% en baños de los lunes"',
        'Fase 2: "ÚLTIMA SEMANA DEL -30% EN BAÑOS"',
        "Fase 3 (permanente posterior): Lunes de Spa con el 20% de descuento.",
      ],
    },
    {
      dia: "Miércoles",
      titulo: "Miércoles de Consentir",
      descripcion: "Cada miércoles se selecciona un producto diferente de tienda con precio especial.",
    },
    {
      dia: "Jueves",
      titulo: "Jueves de Amigos",
      descripcion: "Tráiganlos juntos a LugoVID y ambos reciben un beneficio especial en guardería.",
      copySugerido: "¿Tu lomito tiene un mejor amigo? Tráiganlos juntos a LugoVID y ambos reciben un beneficio especial en guardería.",
    },
    {
      dia: "Viernes",
      titulo: "¡Viernes de Sorpresa en LugoVID!",
      descripcion: "Cada viernes tendremos una promoción diferente.",
      copySugerido: "¡VIERNES DE SORPRESA EN LugoVID! Cada viernes tendremos una promoción diferente. ¿Cuál tocará esta semana? Descúbrelo el viernes.",
    },
  ],
  promocionesTemporales: [
    {
      id: "bravecto-mas-bano",
      titulo: "Bravecto + Baño",
      subtitulo: "Promoción Temporal (Septiembre - Octubre)",
      descripcion: "Paquete especial de Bravecto + servicio de baño.",
      condiciones: ["Válido en septiembre - octubre.", "Hasta agotar existencias."],
    },
  ],
  ideasPromosFlash: [
    {
      titulo: "Guardería Flash a solo $100 pesos",
      temporalidad: [
        "El día de mañana",
        "Esta semana de lunes a jueves",
        "Martes a jueves",
      ],
      formatoSugerido: "Historias de redes sociales y difusión en el grupo de WhatsApp de LugoVID Promociones.",
    },
  ],
  calendarioViernesSorpresa: [
    {
      numero: 1,
      dia: "VIERNES 1",
      promocion: "Guardería Especial",
      mecanica: "Guardería x $150.",
    },
    {
      numero: 2,
      dia: "VIERNES 2",
      promocion: "Viernes de Spa",
      mecanica: "20% de descuento en baño.",
    },
    {
      numero: 3,
      dia: "VIERNES 3",
      promocion: "Día de Amigos",
      mecanica: "Ambos reciben $30 de descuento en su guardería.",
    },
    {
      numero: 4,
      dia: "VIERNES 4",
      promocion: "Producto sorpresa",
      mecanica: "Un juguete/accesorio seleccionado a precio especial.",
    },
    {
      numero: 5,
      dia: "VIERNES 5",
      promocion: "Guardería Flash",
      mecanica: "Guardería 9 h a $100, cupo limitado.",
    },
    {
      numero: 6,
      dia: "VIERNES 6",
      promocion: "Baño + producto",
      mecanica: "Baño + algún producto de tienda a precio paquete (se avisa una semana antes cuál producto aplica).",
    },
    {
      numero: 7,
      dia: "VIERNES 7",
      promocion: "2x1 en producto seleccionado",
      mecanica: "Aplica solo en productos seleccionados de tienda.",
    },
    {
      numero: 8,
      dia: "VIERNES 8",
      promocion: "Segundo día de guardería",
      mecanica: "Beneficio especial al contratar 2 días de guardería.",
    },
    {
      numero: 9,
      dia: "VIERNES 9",
      promocion: "Noche de hotel",
      mecanica: "Precio especial en una noche de hotel pagando ese mismo día.",
    },
    {
      numero: 10,
      dia: "VIERNES 10",
      promocion: "Outlet LugoVID",
      mecanica: "Productos seleccionados de tienda con precios especiales.",
    },
    {
      numero: 11,
      dia: "VIERNES 11",
      promocion: "Guardería + tienda",
      mecanica: "Al contratar guardería, obtén un beneficio en producto seleccionado de tienda.",
    },
    {
      numero: 12,
      dia: "VIERNES 12",
      promocion: "Baño sorpresa",
      mecanica: "Precio especial en servicio de baño.",
    },
    {
      numero: 13,
      dia: "VIERNES 13",
      promocion: "Compra y gana",
      mecanica: "Compra determinada cantidad o producto y recibe un pequeño regalo.",
    },
    {
      numero: 14,
      dia: "VIERNES 14",
      promocion: "Día de consentir",
      mecanica: "Paquete especial de Guardería + baño.",
    },
    {
      numero: 15,
      dia: "VIERNES 15",
      promocion: "Flash de último minuto",
      mecanica: "Promoción especial que se anuncia una semana antes.",
    },
    {
      numero: 16,
      dia: "VIERNES 16",
      promocion: "Promo secreta",
      mecanica: 'Se revela únicamente a quienes pregunten "¿Cuál es la promo del viernes?".',
    },
  ],
};
