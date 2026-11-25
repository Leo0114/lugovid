/**
 * Single source for every contact channel the site links to.
 * Phone and WhatsApp come from src/constants/lugoVID.ts (source of truth).
 */
import { LUGOVID_DATA } from "@/constants/lugoVID";

const { contacto } = LUGOVID_DATA;

/** "https://wa.me/523125938264" → "523125938264" (country code + number). */
const WA_NUMBER = contacto.citasWhatsappUrl.replace(/\D/g, "");

/** 10-digit local number. */
export const PHONE = WA_NUMBER.slice(-10);
export const PHONE_DISPLAY = contacto.citasTelefonoDisplay;
export const TEL_HREF = `tel:+${WA_NUMBER}`;

/** LugoVID promotions WhatsApp group. */
export const PROMOS_GROUP_URL = contacto.grupoPromocionesUrl;

export const ADDRESS = "Av. Niños Héroes 1275, La Oriental, Colima, México, 28046";
export const MAP_URL =
  "https://www.bing.com/maps/default.aspx?v=2&where1=Av.+Ni%C3%B1os+h%C3%A9roes+1275+la+oriental%2C+Colima%2C+Mexico%2C+28046";

/** WhatsApp deep link with a prefilled message. */
export const waLink = (message = "Hola LugoVID, me gustaría información para mi perrito") =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
