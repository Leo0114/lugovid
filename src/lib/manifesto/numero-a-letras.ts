/**
 * Integer → Spanish words, as written on Mexican legal amounts:
 * 1500 → "mil quinientos". Supports 0 – 999,999,999.
 */
const UNIDADES = [
  "", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve",
  "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve",
  "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete",
  "veintiocho", "veintinueve",
];
const DECENAS = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const CENTENAS = [
  "", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos",
  "seiscientos", "setecientos", "ochocientos", "novecientos",
];

/** 0 – 999. */
function hastaMil(n: number): string {
  if (n === 0) return "";
  if (n === 100) return "cien";
  const c = Math.floor(n / 100);
  const resto = n % 100;
  let decenas = "";
  if (resto < 30) decenas = UNIDADES[resto];
  else {
    const d = Math.floor(resto / 10);
    const u = resto % 10;
    decenas = u ? `${DECENAS[d]} y ${UNIDADES[u]}` : DECENAS[d];
  }
  return [CENTENAS[c], decenas].filter(Boolean).join(" ");
}

/** "uno" becomes "un" before a noun: "un mil", "veintiún mil", "un millón". */
const apocope = (words: string) => words.replace(/veintiuno$/, "veintiún").replace(/uno$/, "un");

export function numeroALetras(value: number): string {
  if (!Number.isInteger(value) || value < 0 || value > 999_999_999) {
    throw new RangeError(`numeroALetras: fuera de rango (${value})`);
  }
  if (value === 0) return "cero";

  const millones = Math.floor(value / 1_000_000);
  const miles = Math.floor((value % 1_000_000) / 1000);
  const unidades = value % 1000;

  const parts: string[] = [];
  if (millones) parts.push(millones === 1 ? "un millón" : `${apocope(hastaMil(millones))} millones`);
  if (miles) parts.push(miles === 1 ? "mil" : `${apocope(hastaMil(miles))} mil`);
  if (unidades) parts.push(hastaMil(unidades));
  return parts.join(" ");
}

/** "MIL QUINIENTOS PESOS", ready for "(… 00/100)". */
export const pesosEnLetras = (value: number) => {
  const words = numeroALetras(value);
  // "un millón" / "dos millones" take "de pesos" when nothing follows.
  const de = value % 1_000_000 === 0 && value >= 1_000_000 ? " de" : "";
  return `${words}${de} ${value === 1 ? "peso" : "pesos"}`.toUpperCase();
};
