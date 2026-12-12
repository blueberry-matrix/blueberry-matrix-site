"use client";

import { useEffect, useRef } from "react";

const CHARS =
  "BLUEBERRY01MATRIXALGEBRAfuseWFUSEUSDC>_{}[]</>0123456789ABCDEF";

/**
 * Falling data stream (matrix rain) in Blueberry brand purples.
 * Fixed, pointer-events-none background layer.
 */
export default function MatrixRain({
  className = "",
  opacity = 0.07,
}: {
  className?: string;
  opacity?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const fontSize = 12;
    const colWidth = 22;
    let columns = Math.ceil(width / colWidth);
    let drops: number[] = [];
    let speeds: number[] = [];
    let charIdx: number[] = [];

    const resetColumn = (i: number) => {
      drops[i] = Math.random() * -80;
      speeds[i] = 0.35 + Math.random() * 0.55;
      charIdx[i] = Math.floor(Math.random() * CHARS.length);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      columns = Math.ceil(width / colWidth);
      drops = new Array(columns);
      speeds = new Array(columns);
      charIdx = new Array(columns);
      for (let i = 0; i < columns; i += 1) resetColumn(i);
    };

    resize();
    window.addEventListener("resize", resize);

    let animId = 0;
    const draw = () => {
      // Soft trail fade — ink base so it blends with page background
      ctx.fillStyle = "rgba(9, 9, 11, 0.08)";
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${fontSize}px "JetBrains Mono", ui-monospace, monospace`;

      for (let i = 0; i < columns; i += 1) {
        if (Math.random() > 0.94) {
          charIdx[i] = Math.floor(Math.random() * CHARS.length);
        }
        const char = CHARS[charIdx[i]];
        const x = i * colWidth;
        const y = drops[i] * fontSize;

        // Head of the stream is brighter brand purple
        const head = Math.random() > 0.55;
        if (head) {
          ctx.fillStyle = "rgba(184, 164, 255, 0.85)";
          ctx.shadowBlur = 10;
          ctx.shadowColor = "#875cff";
        } else if (Math.random() > 0.7) {
          ctx.fillStyle = "rgba(135, 92, 255, 0.4)";
          ctx.shadowBlur = 0;
        } else {
          ctx.fillStyle = "rgba(135, 92, 255, 0.12)";
          ctx.shadowBlur = 0;
        }
        ctx.fillText(char, x, y);
        ctx.shadowBlur = 0;

        if (y > height && Math.random() > 0.975) {
          resetColumn(i);
        }
        drops[i] += speeds[i];
      }

      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none fixed inset-0 z-0 ${className}`}
      style={{ opacity }}
    />
  );
}
