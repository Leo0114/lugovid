/**
 * What LugoVID sells and offers for a dog's everyday care and health.
 * Read by the home "tienda y salud" section; edit here to update the copy.
 */
export interface CareGroup {
  title: string;
  description: string;
  items: string[];
}

export const TIENDA_TITULO = "Todo lo que tu perro necesita para su cuidado";

export const TIENDA_INTRO =
  "Además de cuidarlo, en LugoVID encuentras lo necesario para su día a día y su salud, con la asesoría de quienes lo conocen.";

export const CARE_GROUPS: CareGroup[] = [
  {
    title: "En nuestra tienda",
    description: "Para su rutina diaria y su protección.",
    items: ["Accesorios", "Alimento", "Medicamentos", "Antipulgas y garrapatas"],
  },
  {
    title: "Salud con veterinario",
    description: "Prevenir es la mejor forma de cuidarlo.",
    items: ["Vacunas", "Desparasitantes", "Medicina preventiva"],
  },
];
