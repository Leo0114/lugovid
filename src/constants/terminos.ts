export interface TermSection {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  iconName: "shield" | "home" | "clock" | "medical" | "paw";
  badge?: string;
  clauses: {
    number: string;
    heading: string;
    text: string;
    important?: boolean;
  }[];
}

export const lugoTermsData: {
  negocio: {
    nombre: string;
    titular: string;
    ubicacion: string;
    telefono: string;
    whatsapp: string;
    horarios: string;
  };
  declaracionInicial: string;
  secciones: TermSection[];
} = {
  negocio: {
    nombre: "Lugo Vid Guardería & Pensión Canina",
    titular: "Lugo Vid",
    ubicacion: "Av. Niños Héroes 1275, Colonia Oriental Sur, Colima, Colima, C.P. 28046",
    telefono: "312 593 8264",
    whatsapp: "+52 312 593 8264",
    horarios: "Lunes a Viernes de 8:00 am a 7:00 pm, Sábados de 8:00 am a 5:00 pm y Domingos de 10:00 am a 1:00 pm",
  },
  declaracionInicial:
    "El presente documento establece el Pacto de Cuidado, Términos del Servicio y el Consentimiento Mutuo entre el Tutor responsable y Lugo Vid. Nuestro compromiso es brindar una estancia hogareña, segura, respetuosa y 100% libre de jaulas, priorizando siempre la integridad, salud y felicidad de cada mascota.",
  secciones: [
    {
      id: "requisitos",
      title: "1. Requisitos Obligatorios de Ingreso",
      shortTitle: "Requisitos de Ingreso",
      subtitle: "Filtros de salud, vacunación y valoración para proteger a toda la manada",
      iconName: "shield",
      badge: "Indispensable",
      clauses: [
        {
          number: "1.1",
          heading: "Día Previo de Valoración",
          text: "Para estancias de Pensión u Hotel, es requisito indispensable que la mascota asista a un día previo de guardería de valoración (costo extra). Esto nos permite evaluar su temperamento, sociabilidad con otros perros y respuesta al entorno sin jaulas.",
          important: true,
        },
        {
          number: "1.2",
          heading: "Cartilla de Vacunación Vigente",
          text: "El tutor debe presentar comprobante o fotografía de cartilla de vacunación completa (Múltiple / Séxtuple y Rabia) y esquema de desparasitación interna y externa reciente con productos aprobados (NexGard, Bravecto o Simparica).",
          important: true,
        },
        {
          number: "1.3",
          heading: "Alimento Propio en Porciones",
          text: "Para salvaguardar la flora digestiva y evitar cuadros de estrés gastrointestinal o variaciones anímicas, Lugo Vid NO suministra alimento genérico. El tutor debe traer la ración exacta o alimento empaquetado para el periodo contratado.",
        },
        {
          number: "1.4",
          heading: "Higiene y Salud",
          text: "El perrito debe ingresar limpio, aseado y estrictamente libre de pulgas y garrapatas. Por la seguridad del grupo y la estabilidad de la convivencia, NO se aceptan hembras en periodo de celo.",
          important: true,
        },
        {
          number: "1.5",
          heading: "Accesorios de Seguridad",
          text: "Toda mascota debe ser entregada con collar con placa de identificación visible y correa resistente o transportadora adecuada.",
        },
      ],
    },
    {
      id: "estancia",
      title: "2. Filosofía, Estancia & Convivencia",
      shortTitle: "Estancia Sin Jaulas",
      subtitle: "Cuidado dentro de casa 100% libre de jaulas y en armonía",
      iconName: "home",
      badge: "Sin Jaulas",
      clauses: [
        {
          number: "2.1",
          heading: "Estancia Libre de Jaulas",
          text: "En Lugo Vid los perritos disfrutan de una estancia hogareña dentro de casa, con áreas de convivencia, patio y asoleadero. No se utilizan jaulas como método de confinamiento habitual.",
        },
        {
          number: "2.2",
          heading: "Supervisión y Seguridad Perimetral",
          text: "Contamos con videovigilancia y supervisión humana permanente. Las puertas y ventanas del inmueble permanecen estrictamente cerradas para prevenir cualquier conato de escape.",
        },
        {
          number: "2.3",
          heading: "Rutina de Paseos y Ejercicio",
          text: "La pensión incluye 2 paseos diarios de 15 minutos con correa y agua purificada. La guardería diurna incluye 1 paseo diario. Contamos adicionalmente con opción a paseos extendidos de 1 hora.",
        },
        {
          number: "2.4",
          heading: "Reportes Diarios en WhatsApp",
          text: "Durante la estancia se compartirá material fotográfico y en video al WhatsApp del tutor para que tenga certeza visual del estado físico y emocional de su mascota.",
        },
      ],
    },
    {
      id: "pagos-horarios",
      title: "3. Reservaciones, Tarifas & Horarios",
      shortTitle: "Tarifas & Horarios",
      subtitle: "Condiciones de pago, anticipos y ventanas de entrega y recepción",
      iconName: "clock",
      badge: "Políticas",
      clauses: [
        {
          number: "3.1",
          heading: "Anticipo de Reservación",
          text: "Para apartar fecha de pensión o paquete se requiere un 50% de anticipo. El anticipo NO es reembolsable en caso de cancelación por parte del cliente, pero podrá aplicarse para una fecha futura sujeta a disponibilidad y vigencia establecida.",
          important: true,
        },
        {
          number: "3.2",
          heading: "Liquidación del Servicio",
          text: "El 50% restante del costo total del servicio se liquida obligatoriamente al momento del ingreso de la mascota a las instalaciones.",
        },
        {
          number: "3.3",
          heading: "Horario de Salida en Pensión (Check-out)",
          text: "La hora límite para recoger al perrito en pensión es a las 12:00 pm (mediodía). Las entregas posteriores a las 12:00 pm generarán el cobro por servicio de guardería según el tamaño de la mascota.",
          important: true,
        },
        {
          number: "3.4",
          heading: "Horarios Estrictos de Atención",
          text: "Recepción y entregas: L–V 8:00 am a 7:00 pm, Sábados 8:00 am a 5:00 pm, Domingos 10:00 am a 1:00 pm. Fuera de estos horarios NO se reciben ni entregan mascotas bajo ninguna circunstancia por respeto al descanso y tranquilidad de los huéspedes.",
        },
      ],
    },
    {
      id: "responsiva-medica",
      title: "4. Autorización Médica & Emergencias",
      shortTitle: "Autorización Médica",
      subtitle: "Protocolo de contingencias clínicas y atención veterinaria de urgencia",
      iconName: "medical",
      badge: "Legal",
      clauses: [
        {
          number: "4.1",
          heading: "Autorización de Traslado Veterinario",
          text: "En caso de accidente imprevisto, enfermedad repentina o emergencia médica, Lugo Vid intentará comunicarse de inmediato con el tutor y con su contacto de emergencia. En caso de no obtener respuesta inmediata y si la condición de la mascota lo amerita, el tutor autoriza expresamente a Lugo Vid para trasladar a la mascota al médico veterinario.",
          important: true,
        },
        {
          number: "4.2",
          heading: "Gastos Veterinarios y Medicamentos",
          text: "Todos los gastos médicos, honorarios veterinarios, medicamentos, estudios y transportación especializada derivados de emergencias o padecimientos preexistentes no declarados correrán al 100% por cuenta del tutor responsable.",
          important: true,
        },
        {
          number: "4.3",
          heading: "Suministro de Medicación Recetada",
          text: "Lugo Vid puede administrar medicamentos recetados por su médico veterinario siempre que el tutor entregue la receta médica, dosis exacta, horarios y empaque original debidamente identificado.",
        },
        {
          number: "4.4",
          heading: "Veracidad del Historial Clínico",
          text: "El tutor se compromete a declarar cualquier padecimiento preexistente, alergia, cirugía previa, comportamiento reactivo o fobia que presente el perro. La omisión de dicha información deslinda a Lugo Vid de complicaciones derivadas.",
        },
      ],
    },
    {
      id: "grooming-escuela",
      title: "5. Baños, Grooming & Escuela Canina",
      shortTitle: "Baños & Escuela",
      subtitle: "Especificaciones para estética higiénica y programas educativos",
      iconName: "paw",
      badge: "Especiales",
      clauses: [
        {
          number: "5.1",
          heading: "Inspección Previa en Baños",
          text: "Previo al servicio de baño o spa, se realizará una revisión del estado del manto y piel. En caso de nudos severos o presencia de parásitos externos, se notificará al tutor el costo adicional o procedimiento a seguir antes de continuar.",
        },
        {
          number: "5.2",
          heading: "Límites del Servicio de Baño",
          text: "El servicio de baño incluye shampoo, acondicionador, corte de uñas, limpieza de oídos y secado paciente. No realizamos procedimientos médicos invasivos (como vaciado agresivo de glándulas o sedación).",
        },
        {
          number: "5.3",
          heading: "Compromiso de Escuela Canina",
          text: "El programa de Escuela Canina consta de 10 sesiones en 5 fines de semana consecutivos (costo oficial $3,500 MXN). El avance del alumno requiere la constancia del tutor y la continuidad en la aplicación de las normas en el hogar.",
        },
      ],
    },
  ],
};
