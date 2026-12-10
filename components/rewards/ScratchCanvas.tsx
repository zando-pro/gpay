"use client";

import { useCallback, useEffect, useRef } from "react";

interface ScratchCanvasProps {
  width: number;
  height: number;
  /** Fraction of the surface (0–1) that must be cleared to auto-reveal. */
  threshold?: number;
  onReveal: () => void;
  disabled?: boolean;
}

/** A real canvas scratch-off layer. Pointer movement erases the foil. */
export function ScratchCanvas({ width, height, threshold = 0.45, onReveal, disabled }: ScratchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const revealed = useRef(false);
  const moves = useRef(0);
  const onRevealRef = useRef(onReveal);
  onRevealRef.current = onReveal;

  // Paint the foil.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, width, height);
    g.addColorStop(0, "#1A73E8");
    g.addColorStop(0.5, "#4C8DF6");
    g.addColorStop(1, "#174EA6");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    // Pattern of little coins / sparkles.
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#fff";
    for (let y = 14; y < height; y += 28) {
      for (let x = (y / 28) % 2 ? 14 : 28; x < width; x += 28) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "600 18px Inter, system-ui, sans-serif";
    ctx.fillText("Scratch here", width / 2, height / 2 - 4);
    ctx.font = "400 13px Inter, system-ui, sans-serif";
    ctx.fillText("to reveal your reward", width / 2, height / 2 + 18);
  }, [width, height]);

  const clearedFraction = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return 0;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * 24) {
      total++;
      if (data[i] === 0) clear++;
    }
    return total ? clear / total : 0;
  }, []);

  const pos = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * width, y: ((e.clientY - rect.top) / rect.height) * height };
  };

  const scratch = (p: { x: number; y: number }) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 42;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    const from = last.current ?? p;
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, p.y, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    last.current = p;
    moves.current++;
    if (!revealed.current && moves.current % 6 === 0 && clearedFraction() >= threshold) {
      revealed.current = true;
      onRevealRef.current();
    }
  };

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Scratch card foil. Drag to scratch, or use the reveal button."
      style={{ width, height, touchAction: "none" }}
      className="absolute inset-0 cursor-grab rounded-3xl active:cursor-grabbing"
      onPointerDown={(e) => {
        if (disabled) return;
        drawing.current = true;
        last.current = null;
        e.currentTarget.setPointerCapture(e.pointerId);
        scratch(pos(e));
      }}
      onPointerMove={(e) => {
        if (drawing.current && !disabled) scratch(pos(e));
      }}
      onPointerUp={() => {
        drawing.current = false;
        last.current = null;
      }}
      onPointerCancel={() => {
        drawing.current = false;
        last.current = null;
      }}
    />
  );
}
