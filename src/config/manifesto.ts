/**
 * Manifesto sending: one switch for the whole flow.
 *
 * OFF on purpose until LugoVID has its real inbox. While off:
 * - the form validates locally and never calls the server;
 * - the server action refuses before building a PDF or touching Resend.
 *
 * No environment variables are read anywhere. When the real inbox exists,
 * fill MAIL_CONFIG (ideally from server-only secrets) and flip the switch.
 */
export const MANIFESTO_SENDING_ENABLED: boolean = false;

export interface MailConfig {
  /** Resend API key. Secret: never ship it to the browser. */
  apiKey: string;
  /** "LugoVID <hola@dominio.mx>"; the domain must be verified in Resend. */
  from: string;
  /** LugoVID inbox(es) that receive each signed manifesto. */
  to: string[];
}

/** Not configured yet: nothing can be sent. */
export const MAIL_CONFIG: MailConfig | null = null;
