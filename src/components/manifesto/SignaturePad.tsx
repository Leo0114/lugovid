import { useCallback, useEffect, useRef } from "react";
import { FaUndo } from "react-icons/fa";

interface Props {
  id: string;
  /** PNG data URL of the current signature, or null when empty. */
  value: string | null;
  onChange: (value: string | null) => void;
  invalid?: boolean;
  describedBy?: string;
}

const INK = "#14212a";

/**
 * Finger/mouse signature box. Draws on a HiDPI canvas, keeps the stroke when
 * the box resizes, and reports a PNG data URL after every stroke.
 */
export default function SignaturePad({ id, value, onChange, invalid, describedBy }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const width = useRef(0);
  const saved = useRef<string | null>(value);
  saved.current = value;

  const setup = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || Math.round(rect.width) === width.current) return;
    width.current = Math.round(rect.width);

    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;

    // Resizing wipes a canvas; paint the saved signature back.
    if (saved.current) {
      const img = new window.Image();
      img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
      img.src = saved.current;
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setup();
    const ro = new ResizeObserver(setup);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [setup]);

  const point = (e: { clientX: number; clientY: number }) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = point(e);
    last.current = p;
    ctx.beginPath();
    ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !last.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    for (const ev of events.length ? events : [e.nativeEvent]) {
      const p = point(ev);
      ctx.lineTo(p.x, p.y);
      last.current = p;
    }
    ctx.stroke();
  };

  const onPointerUp = () => {
    if (!drawing.current) return;
    drawing.current = false;
    last.current = null;
    onChange(canvasRef.current?.toDataURL("image/png") ?? null);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    onChange(null);
  };

  return (
    <div
      id={id}
      className={`relative scroll-mt-40 overflow-hidden rounded-2xl border-2 border-dashed bg-white ${
        invalid ? "border-rose-500/70" : "border-primary/40"
      }`}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="img"
        aria-label={value ? "Firma dibujada" : "Área de firma vacía"}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="block h-44 w-full cursor-crosshair touch-none sm:h-48"
      />
      <div className="pointer-events-none absolute inset-x-6 bottom-10 border-b border-slate-300" aria-hidden="true" />
      {!value && (
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center text-sm font-medium text-slate-500">
          Firma aquí con el dedo o el mouse
        </p>
      )}
      {value && (
        <button
          type="button"
          onClick={clear}
          className="press absolute right-3 top-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-semibold text-rose-700 shadow-sm ring-1 ring-slate-200 hover:bg-rose-50"
        >
          <FaUndo className="text-[10px]" aria-hidden="true" />
          Borrar firma
        </button>
      )}
    </div>
  );
}
