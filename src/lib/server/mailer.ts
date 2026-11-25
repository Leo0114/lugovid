/**
 * Thin wrapper around Resend. Owns delivery only; it receives its config
 * (src/config/manifesto.ts) instead of reading the environment. Server-only.
 */
import { ActionError } from "astro:actions";
import { Resend } from "resend";
import type { MailConfig } from "@/config/manifesto";

export interface Attachment {
  filename: string;
  content: Buffer;
  contentType?: string;
}

export interface Mail {
  to: string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  attachments?: Attachment[];
}

export interface Mailer {
  /** The business inbox(es). */
  readonly businessRecipients: string[];
  send(mail: Mail): Promise<string | undefined>;
}

export function createMailer(config: MailConfig): Mailer {
  const client = new Resend(config.apiKey);

  return {
    businessRecipients: config.to,
    async send(mail) {
      const { data, error } = await client.emails.send({
        from: config.from,
        to: mail.to,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        replyTo: mail.replyTo,
        attachments: mail.attachments,
      });

      if (error) {
        console.error("[mailer] Resend rechazó el envío:", error);
        throw new ActionError({
          code: "INTERNAL_SERVER_ERROR",
          message: "No pudimos enviar tu documento. Intenta de nuevo en un momento o escríbenos por WhatsApp.",
        });
      }
      return data?.id;
    },
  };
}
