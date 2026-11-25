import { ActionError, defineAction } from "astro:actions";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ManifestoEmail, manifestoEmailText, type ManifestoEmailProps } from "@/components/email/ManifestoEmail";
import { MAIL_CONFIG, MANIFESTO_SENDING_ENABLED } from "@/config/manifesto";
import { createFolio, toManifestoData } from "@/lib/manifesto/document";
import { manifestoSchema } from "@/lib/manifesto/schema";
import type { ManifestoReceipt } from "@/lib/manifesto/submit";
import { buildManifestoPdf } from "@/lib/server/manifesto-pdf";
import { createMailer } from "@/lib/server/mailer";

export const server = {
  /**
   * Términos y condiciones: fills the manifesto with the tutor's answers,
   * renders the signed PDF and emails it (with the data) via Resend.
   * Returns the PDF so the tutor can download the exact same file.
   *
   * Disabled while MANIFESTO_SENDING_ENABLED is false or MAIL_CONFIG is null:
   * it refuses before building anything or contacting Resend.
   */
  signManifesto: defineAction({
    accept: "json",
    input: manifestoSchema,
    handler: async (input): Promise<ManifestoReceipt> => {
      if (!MANIFESTO_SENDING_ENABLED || !MAIL_CONFIG) {
        throw new ActionError({
          code: "FORBIDDEN",
          message: "El envío en línea del manifiesto aún no está activo.",
        });
      }

      // Bots fill the hidden field; answer like a success and drop it.
      if (input.empresa) return { folio: "", fileName: "", pdfBase64: "", copySent: false };

      const mailer = createMailer(MAIL_CONFIG);
      const signedAt = new Date();
      const folio = createFolio(signedAt);
      const data = toManifestoData(input, signedAt);
      const tutorEmail = input.tutorEmail || undefined;

      let pdf: Uint8Array;
      try {
        pdf = await buildManifestoPdf({ folio, data, tutorTelefono: input.tutorTelefono, signaturePng: input.firma });
      } catch (err) {
        console.error("[actions.signManifesto] No se pudo generar el PDF:", err);
        throw new ActionError({
          code: "BAD_REQUEST",
          message: "No pudimos generar el documento. Borra tu firma, vuelve a firmar e inténtalo de nuevo.",
        });
      }

      const fileName = `Manifiesto-LugoVID-${folio}.pdf`;
      const attachments = [{ filename: fileName, content: Buffer.from(pdf), contentType: "application/pdf" }];
      const base: Omit<ManifestoEmailProps, "audience"> = { folio, data, tutorTelefono: input.tutorTelefono, tutorEmail };
      const render = (audience: ManifestoEmailProps["audience"]) => ({
        html: renderToStaticMarkup(createElement(ManifestoEmail, { ...base, audience })),
        text: manifestoEmailText({ ...base, audience }),
      });

      // The business copy must arrive; failures surface to the tutor.
      await mailer.send({
        to: mailer.businessRecipients,
        replyTo: tutorEmail,
        subject: `Manifiesto firmado · ${data.nombreMascota} (${data.tutor}) · ${folio}`,
        attachments,
        ...render("business"),
      });

      // The tutor's copy is a courtesy: log and move on if it bounces.
      let copySent = false;
      if (tutorEmail) {
        try {
          await mailer.send({
            to: [tutorEmail],
            subject: `Tu manifiesto LugoVID para ${data.nombreMascota} · ${folio}`,
            attachments,
            ...render("tutor"),
          });
          copySent = true;
        } catch (err) {
          console.warn("[actions.signManifesto] No se pudo enviar la copia al tutor:", err);
        }
      }

      return { folio, fileName, pdfBase64: Buffer.from(pdf).toString("base64"), copySent };
    },
  }),
};
