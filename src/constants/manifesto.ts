export interface ManifestoFormData {
  fecha: string;
  tutor: string;
  nombreMascota: string;
  raza: string;
  veterinarioNombre: string;
  veterinarioTelefono: string;
  veterinarioDireccion: string;
  contactoEmergencia1: string;
  contactoEmergencia2: string;
  presupuestoAutorizado: string;
  presupuestoAutorizadoLetra: string;
  aceptaPaseo: string;
  manifestacionFinal: string;
  firmaTutor: string;
}

export interface ManifestoClause {
  number: number;
  /** Short label for indexes and the PDF; the legal wording lives in `text`. */
  heading: string;
  text: string;
  hasDynamicFields?: boolean;
}

export const MANIFESTO_HEADER = {
  brand: "LugoVID | Estancia Canina",
  fields: [
    { key: "fecha", label: "Fecha", placeholder: "{{fecha}}" },
    { key: "tutor", label: "Tutor", placeholder: "{{tutor}}" },
    { key: "nombreMascota", label: "Nombre de la mascota", placeholder: "{{nombreMascota}}" },
    { key: "raza", label: "Raza", placeholder: "{{raza}}" },
  ],
} as const;

export const MANIFESTO_CLAUSES: ManifestoClause[] = [
  {
    number: 1,
    heading: "Salud y conducta",
    text: "1.- Al inscribir a mi perro en LugoVID, manifiesto que mi mascota se encuentra en buen estado de salud y que no ha presentado ningún tipo de comportamiento agresivo o amenazante en contra de persona y/o perro alguno.",
  },
  {
    number: 2,
    heading: "Responsabilidad por daños",
    text: "2.- Entiendo que soy totalmente responsable de cualquier daño causado por mi perro y estoy de acuerdo en cubrir a LugoVID los gastos que conlleve la reparación de los mismos.",
  },
  {
    number: 3,
    heading: "Deslinde del personal",
    text: "3.- Estoy consciente que los voluntarios y/o personal de LugoVID no son responsables por problemas que puedan suscitarse relacionado con la asistencia y/o estancia de mi perro, por lo tanto eximo o libero de cualquier responsabilidad, culpa o cargo a su personal y/o voluntarios.",
  },
  {
    number: 4,
    heading: "Atención de cualquier asunto",
    text: "4.- Asimismo, entiendo y manifiesto mi conformidad que cualquier problema relacionado con mi perro, será tratado con el director general, la. C. Roxana Guadalupe García Vertenten.",
  },
  {
    number: 5,
    heading: "Emergencias veterinarias",
    hasDynamicFields: true,
    text: "5.- Autorizo que LugoVID lleve a mi mascota con el veterinario {{veterinarioNombre}} con número de teléfono {{veterinarioTelefono}} y dirección {{veterinarioDireccion}} en caso de que se presente alguna situación de emergencia, debiendo primero ponerse en contacto con el/la C. {{contactoEmergencia1}} y en caso de no poder contactarme, favor de localizar a la C. {{contactoEmergencia2}} quien podrá tomar decisiones de cualquier índole relativas a mi mascota. Los gastos derivados de la emergencia serán cubiertos por mi persona, por lo que autorizo un presupuesto de $ {{presupuestoAutorizado}} ({{presupuestoAutorizadoLetra}} 00/100), para efectos de garantizar dicho monto, otorgaré un pagaré en favor de la C. Roxana Guadalupe García Vertenten, el cual me será devuelto al momento de recoger a mi perro, y haber cubierto la cantidad erogada por LugoVID derivada de la emergencia.",
  },
  {
    number: 6,
    heading: "Vacunación",
    text: "6.- Certifico que mi perro está bien protegido inmunológicamente en contra de enfermedades infecciosas, por lo que en caso de que derivado de su estancia en el hotel, contrajera una enfermedad, esto es derivado de un fallo de su cuadro de vacunación.",
  },
  {
    number: 7,
    heading: "Pensión libre de jaulas",
    text: "7.- Manifiesto mi conocimiento y conformidad, con que LugoVID es una pensión libre de jaulas, así como convivencia con más animales, por lo que entiendo que este pueda sufrir alguna lesión derivada de un juego brusco o mordedura de otro animal, por lo que exonero a LugoVID y al propietario de dicha mascota, de toda responsabilidad de cualquier índole, así como no están obligados a cubrir los gastos médicos de la atención requerida por mi perro.",
  },
  {
    number: 8,
    heading: "Paseos colectivos",
    hasDynamicFields: true,
    text: "8.- Manifiesto mi conocimiento, de que en LugoVID llevan a pasear a los perros de manera colectiva junto con los demás perros, con una duración de 15 minutos, por lo que soy consciente que en estos paseos puede ocurrir cualquier tipo de eventualidad, tales como una mordedura en de otro animal, lesión derivada de algún juego brusco con otro perro, alergia, o adquirir alguna enfermedad. Estoy consciente que todo el personal de LugoVID cuidará de mi perro durante estos paseos, tomando las medidas humanamente posibles, preservando siempre su integridad y salud física, por lo que los exonero de toda responsabilidad de cualquier índole, y asumo la responsabilidad de cualquier daño que mi perro ocasione, derivado de lo señalado en este párrafo manifiesto lo siguiente: (deberá poner si acepta o no que lleven a pasear al perro) {{aceptaPaseo}}.",
  },
  {
    number: 9,
    heading: "Recolección puntual",
    text: "9.- Si no es recogida mi mascota el día indicado, y no informé previamente que requiero prolongar la estadía de este, será remitido a la unidad canina del H. Ayuntamiento de la ciudad de Colima.",
  },
  {
    number: 10,
    heading: "Horarios de entrega",
    text: "10.- Conozco los horarios de LugoVID y entiendo que mi mascota solo será entregada sin excepcion alguna en los horarios que se me menciono al pedir información sobre la pensión los cuales son los siguientes:\nLunes a Viernes de 08:00 am a 07:00 pm Sábado de 08:am a 05:00 pm\nDomingo de 10:00 am a 01:00 pm",
  },
  {
    number: 11,
    heading: "Declaración de salud",
    hasDynamicFields: true,
    text: "11.- He de manifestar a LugoVID, que mi mascota no presenta ninguna enfermedad, y en caso de que la presente y yo no lo haga del conocimiento, exonero y deslindo desde estos momentos a LugoVID, por mi omisión, y en caso de que llegara a tener alguna enfermedad mi mascota al momento de que LugoVID me la reciba, debo dejarles tanto indicaciones al respecto asi como dejarles el medicamento necesario si mi mascota, lo necesitare.\nA {{fecha}} lo que {{tutor}} manifiesta: {{manifestacionFinal}}",
  },
];

export const MANIFESTO_FOOTER = {
  tutorSignatureLabel: "Nombre y firma.",
  tutorSignaturePlaceholder: "{{firmaTutor}}",
  directorName: "Roxana G. Garcia V.",
  contact: {
    phone: "(312) 593-8264",
    address: "Av. Niños héroes 1275, la oriental sur.",
    social: "@Lugo.vid",
    facebook: "LugoVID",
  },
} as const;

export function renderManifestoText(data: ManifestoFormData): string {
  const interpolate = (template: string) =>
    template.replace(/\{\{(\w+)\}\}/g, (_, key: keyof ManifestoFormData) => data[key] || "");

  const headerLines = MANIFESTO_HEADER.fields.map(
    (f) => `${f.label}: ${interpolate(f.placeholder)}`
  );

  const bodyLines = MANIFESTO_CLAUSES.map((clause) => interpolate(clause.text));

  return [...headerLines, "", ...bodyLines].join("\n\n");
}
