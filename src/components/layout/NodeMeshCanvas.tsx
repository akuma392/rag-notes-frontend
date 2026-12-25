"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";

export function NodeMeshCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameId = 0;
    const pointer = { x: -9999, y: -9999 };
    const nodes = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 197) % 1000) / 1000,
      y: ((i * 313) % 1000) / 1000,
      vx: ((i % 5) - 2) * 0.00018 || 0.00012,
      vy: ((i % 7) - 3) * 0.00016 || -0.0001,
      r: i % 4 === 0 ? 2.4 : 1.5,
    }));

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const onMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const isDark = theme === "dark";
      const nodeFill = isDark
        ? "rgba(99, 102, 241, 0.45)"
        : "rgba(79, 70, 229, 0.28)";
      const lineStroke = isDark
        ? "rgba(6, 182, 212, 0.16)"
        : "rgba(8, 145, 178, 0.14)";

      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > 1) n.vx *= -1;
        if (n.y < 0 || n.y > 1) n.vy *= -1;
      }

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ax = a.x * width;
        const ay = a.y * height;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const bx = b.x * width;
          const by = b.y * height;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < 150) {
            ctx.strokeStyle = lineStroke;
            ctx.lineWidth = 1 - dist / 150;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }

        const pDist = Math.hypot(ax - pointer.x, ay - pointer.y);
        if (pDist < 170) {
          ctx.strokeStyle = isDark
            ? "rgba(99, 102, 241, 0.45)"
            : "rgba(79, 70, 229, 0.35)";
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }

        ctx.fillStyle = nodeFill;
        ctx.beginPath();
        ctx.arc(ax, ay, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      frameId = window.requestAnimationFrame(draw);
    };

    frameId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-80"
    />
  );
}
