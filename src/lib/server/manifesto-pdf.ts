/**
 * Builds the signed manifesto as a Letter-size PDF: brand header, the tutor's
 * data, the 11 clauses with every blank filled, both signatures, and the
 * LugoVID seal (public/ico.png, pre-blurred) faded behind every page.
 *
 * Server-only. Uses pdf-lib's standard Helvetica (WinAnsi), which covers
 * Spanish; anything outside that set is dropped instead of crashing.
 */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { MANIFESTO_FOOTER, MANIFESTO_HEADER } from "@/constants/manifesto";
import { fillClauses, type Segment } from "@/lib/manifesto/document";
import type { ManifestoFormData } from "@/constants/manifesto";
// Derived from public/ico.png (440px, soft blur). Inlined so the serverless
// bundle carries it; no filesystem or network access at request time.
import watermarkDataUrl from "@/assets/pdf/ico-watermark.png?inline";
import logoDataUrl from "@/assets/pdf/logo.png?inline";

export interface ManifestoPdfInput {
  folio: string;
  data: ManifestoFormData;
  /** Extra rows for the data table that are not part of the legal template. */
  tutorTelefono: string;
  signaturePng: string;
}

const PAGE = { width: 612, height: 792 }; // US Letter, the "carta" size used in México.
const MARGIN = { x: 56, top: 56, bottom: 72 };
const CONTENT_WIDTH = PAGE.width - MARGIN.x * 2;

const COLOR = {
  ink: rgb(0.047, 0.133, 0.188), // #0c2230
  muted: rgb(0.294, 0.392, 0.439), // #4b6470
  brand: rgb(0.086, 0.412, 0.541), // #16698a
  line: rgb(0.812, 0.89, 0.894), // #cfe3e4
  field: rgb(0.945, 0.973, 0.973), // #f1f8f8
};

const BODY = { size: 9.5, leading: 13.5 };

const dataUrlBytes = (url: string) => Uint8Array.from(atob(url.slice(url.indexOf(",") + 1)), (c) => c.charCodeAt(0));

interface Fonts {
  regular: PDFFont;
  bold: PDFFont;
}

interface Run {
  text: string;
  font: PDFFont;
}

/** Keeps only glyphs Helvetica can encode (emoji etc. would throw). */
function makeSanitizer(font: PDFFont) {
  const supported = new Set(font.getCharacterSet());
  return (text: string) =>
    Array.from(text.normalize("NFC"))
      .map((ch) => (ch === "\n" || supported.has(ch.codePointAt(0)!) ? ch : ""))
      .join("");
}

/** Truncates with an ellipsis so a long value never spills out of its cell. */
function fit(text: string, font: PDFFont, size: number, maxWidth: number) {
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && font.widthOfTextAtSize(`${out}…`, size) > maxWidth) out = out.slice(0, -1);
  return `${out.trimEnd()}…`;
}

class Writer {
  private page!: PDFPage;
  private y = 0;
  readonly pages: PDFPage[] = [];

  constructor(
    private readonly doc: PDFDocument,
    private readonly fonts: Fonts,
    private readonly watermark: PDFImage,
    private readonly clean: (s: string) => string,
  ) {
    this.addPage();
  }

  get cursor() {
    return this.y;
  }

  addPage() {
    this.page = this.doc.addPage([PAGE.width, PAGE.height]);
    this.pages.push(this.page);
    const size = 400;
    this.page.drawImage(this.watermark, {
      x: (PAGE.width - size) / 2,
      y: (PAGE.height - size) / 2,
      width: size,
      height: size,
      opacity: 0.09,
    });
    this.y = PAGE.height - MARGIN.top;
  }

  /** Starts a new page when `height` would run into the footer. */
  ensure(height: number) {
    if (this.y - height < MARGIN.bottom) this.addPage();
  }

  space(amount: number) {
    this.y -= amount;
  }

  get current() {
    return this.page;
  }

  text(value: string, opts: { x?: number; size?: number; font?: PDFFont; color?: ReturnType<typeof rgb> } = {}) {
    const { x = MARGIN.x, size = BODY.size, font = this.fonts.regular, color = COLOR.ink } = opts;
    this.page.drawText(this.clean(value), { x, y: this.y, size, font, color });
  }

  /** Word-wraps mixed regular/bold runs; `\n` forces a line break. */
  paragraph(runs: Run[], opts: { size?: number; leading?: number; indent?: number; width?: number } = {}) {
    const { size = BODY.size, leading = BODY.leading, indent = 0, width = CONTENT_WIDTH - indent } = opts;
    const words: (Run | "\n")[] = [];
    for (const run of runs) {
      const text = this.clean(run.text);
      for (const part of text.split(/(\n|\s+)/)) {
        if (part === "\n") words.push("\n");
        else if (/^\s+$/.test(part)) {
          const prev = words[words.length - 1];
          if (prev !== "\n" && prev?.text !== " ") words.push({ text: " ", font: run.font });
        } else if (part) words.push({ text: part, font: run.font });
      }
    }

    const lines: Run[][] = [[]];
    let lineWidth = 0;
    for (const word of words) {
      if (word === "\n") {
        lines.push([]);
        lineWidth = 0;
        continue;
      }
      const w = word.font.widthOfTextAtSize(word.text, size);
      const line = lines[lines.length - 1];
      if (word.text === " ") {
        if (line.length === 0) continue; // no leading spaces
      } else if (lineWidth + w > width && line.length > 0) {
        while (line.length && line[line.length - 1].text === " ") line.pop();
        lines.push([]);
        lineWidth = 0;
      }
      lines[lines.length - 1].push(word);
      lineWidth += w;
    }

    for (const line of lines) {
      this.ensure(leading);
      this.y -= leading;
      let x = MARGIN.x + indent;
      for (const run of line) {
        this.page.drawText(run.text, { x, y: this.y, size, font: run.font, color: COLOR.ink });
        x += run.font.widthOfTextAtSize(run.text, size);
      }
    }
  }

  rule(color = COLOR.line, thickness = 0.75) {
    this.page.drawLine({
      start: { x: MARGIN.x, y: this.y },
      end: { x: PAGE.width - MARGIN.x, y: this.y },
      thickness,
      color,
    });
  }
}

export async function buildManifestoPdf({ folio, data, tutorTelefono, signaturePng }: ManifestoPdfInput) {
  const doc = await PDFDocument.create();
  doc.setTitle(`Manifiesto ${folio} · ${MANIFESTO_HEADER.brand}`);
  doc.setAuthor(MANIFESTO_HEADER.brand);
  doc.setSubject(`Manifiesto de responsabilidad de ${data.tutor} para ${data.nombreMascota}`);
  doc.setCreationDate(new Date());

  const fonts: Fonts = {
    regular: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
  };
  const clean = makeSanitizer(fonts.regular);
  const [watermark, logo, signature] = await Promise.all([
    doc.embedPng(dataUrlBytes(watermarkDataUrl)),
    doc.embedPng(dataUrlBytes(logoDataUrl)),
    doc.embedPng(dataUrlBytes(signaturePng)),
  ]);

  const w = new Writer(doc, fonts, watermark, clean);

  /* ---- Header ---- */
  const logoW = 78;
  const logoH = (logo.height / logo.width) * logoW;
  w.current.drawImage(logo, { x: MARGIN.x, y: w.cursor - logoH + 10, width: logoW, height: logoH });
  const right = (text: string, y: number, font: PDFFont, size: number, color = COLOR.muted) =>
    w.current.drawText(clean(text), {
      x: PAGE.width - MARGIN.x - font.widthOfTextAtSize(clean(text), size),
      y,
      size,
      font,
      color,
    });
  right("FOLIO", w.cursor, fonts.bold, 7.5);
  right(folio, w.cursor - 13, fonts.bold, 11, COLOR.ink);
  right(data.fecha, w.cursor - 26, fonts.regular, 8.5);
  w.space(Math.max(logoH, 34) + 4);

  w.space(18);
  w.text("Manifiesto de responsabilidad", { size: 17, font: fonts.bold });
  w.space(15);
  w.text(`Términos y condiciones del servicio · ${MANIFESTO_HEADER.brand}`, { size: 9.5, color: COLOR.muted });
  w.space(14);
  w.rule(COLOR.brand, 1.25);

  /* ---- Data table ---- */
  const rows: [string, string][] = [
    ...MANIFESTO_HEADER.fields.map((f) => [f.label, data[f.key]] as [string, string]),
    ["Teléfono del tutor", tutorTelefono],
  ];
  w.space(10);
  const colW = CONTENT_WIDTH / 2;
  const rowH = 30;
  rows.forEach(([label, value], i) => {
    const col = i % 2;
    if (col === 0) {
      w.ensure(rowH);
      w.space(rowH);
    }
    const x = MARGIN.x + col * colW;
    w.current.drawRectangle({
      x: x + (col ? 4 : 0),
      y: w.cursor,
      width: colW - 4,
      height: rowH - 4,
      color: COLOR.field,
      opacity: 0.9,
    });
    w.current.drawText(clean(label.toUpperCase()), { x: x + 10 + (col ? 4 : 0), y: w.cursor + 15, size: 6.5, font: fonts.bold, color: COLOR.muted });
    w.current.drawText(fit(clean(value), fonts.bold, 9.5, colW - 24), { x: x + 10 + (col ? 4 : 0), y: w.cursor + 5, size: 9.5, font: fonts.bold, color: COLOR.ink });
  });
  w.space(16);

  /* ---- Clauses ---- */
  const toRuns = (segments: Segment[]): Run[] =>
    segments.map((s) => ({ text: s.value, font: s.kind === "field" ? fonts.bold : fonts.regular }));

  for (const clause of fillClauses(data)) {
    w.ensure(BODY.leading * 3);
    w.space(8);
    w.paragraph([{ text: `${clause.number}. ${clause.heading}`, font: fonts.bold }], { size: 10 });
    w.space(1);
    w.paragraph(toRuns(clause.segments));
  }

  /* ---- Signatures ---- */
  const sigBlock = 150;
  w.ensure(sigBlock);
  w.space(24);
  w.paragraph(
    [{ text: `Leído y aceptado por el tutor en la ciudad de Colima, Colima, el ${data.fecha}.`, font: fonts.regular }],
    { size: 9 },
  );
  w.space(64);
  const sigW = 200;
  const leftX = MARGIN.x;
  const rightX = PAGE.width - MARGIN.x - sigW;
  const sigH = Math.min(56, (signature.height / signature.width) * sigW);
  const sigDrawW = (signature.width / signature.height) * sigH;
  w.current.drawImage(signature, { x: leftX + (sigW - sigDrawW) / 2, y: w.cursor + 2, width: sigDrawW, height: sigH });
  for (const x of [leftX, rightX]) {
    w.current.drawLine({ start: { x, y: w.cursor }, end: { x: x + sigW, y: w.cursor }, thickness: 0.75, color: COLOR.ink });
  }
  const centered = (text: string, x: number, y: number, font: PDFFont, size: number, color = COLOR.ink) => {
    const t = clean(text);
    w.current.drawText(t, { x: x + (sigW - font.widthOfTextAtSize(t, size)) / 2, y, size, font, color });
  };
  centered(data.firmaTutor, leftX, w.cursor - 13, fonts.bold, 9.5);
  centered(MANIFESTO_FOOTER.tutorSignatureLabel, leftX, w.cursor - 25, fonts.regular, 8, COLOR.muted);
  centered(MANIFESTO_FOOTER.directorName, rightX, w.cursor - 13, fonts.bold, 9.5);
  centered("Dirección general · LugoVID", rightX, w.cursor - 25, fonts.regular, 8, COLOR.muted);

  /* ---- Footer on every page ---- */
  const { contact } = MANIFESTO_FOOTER;
  const footer = clean(`${contact.address} · Tel. ${contact.phone} · ${contact.social}`);
  w.pages.forEach((page, i) => {
    page.drawLine({
      start: { x: MARGIN.x, y: 48 },
      end: { x: PAGE.width - MARGIN.x, y: 48 },
      thickness: 0.5,
      color: COLOR.line,
    });
    page.drawText(footer, { x: MARGIN.x, y: 34, size: 7.5, font: fonts.regular, color: COLOR.muted });
    const label = clean(`Folio ${folio} · Página ${i + 1} de ${w.pages.length}`);
    page.drawText(label, {
      x: PAGE.width - MARGIN.x - fonts.regular.widthOfTextAtSize(label, 7.5),
      y: 34,
      size: 7.5,
      font: fonts.regular,
      color: COLOR.muted,
    });
  });

  return doc.save();
}
