/**
 * How a signed manifesto leaves the browser.
 *
 * Controlled by MANIFESTO_SENDING_ENABLED (src/config/manifesto.ts). While it
 * is false this is `null`: the form only validates locally and never calls
 * the server, so nothing is sent anywhere.
 */
import { actions } from "astro:actions";
import { MANIFESTO_SENDING_ENABLED } from "@/config/manifesto";
import type { ManifestoInput } from "./schema";

export interface ManifestoReceipt {
  folio: string;
  fileName: string;
  /** The signed PDF, base64, so the tutor can download the same file. */
  pdfBase64: string;
  /** Whether a copy reached the tutor's email. */
  copySent: boolean;
}

export type SubmitManifesto = (values: ManifestoInput) => Promise<ManifestoReceipt>;

const sendThroughAction: SubmitManifesto = async (values) => {
  const { data, error } = await actions.signManifesto(values);
  if (error) throw new Error(error.message || "No pudimos enviar tu documento. Intenta de nuevo.");
  return data;
};

export const submitManifesto: SubmitManifesto | null = MANIFESTO_SENDING_ENABLED ? sendThroughAction : null;
