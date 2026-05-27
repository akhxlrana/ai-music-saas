"use client";

import { useEffect, useRef, useState } from "react";

export function CursorTrail() {
  const dotRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement[]>([]);
  const mouseRef = useRef({ x: -300, y: -300 });
  const orbPos = useRef({ x: -300, y: -300 });
  const rafRef = useRef<number>(0);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    document.body.style.cursor = "none";

    // Detect interactive elements for orb expansion
    const addHoverListeners = () => {
      const interactables = document.querySelectorAll(
        "a, button, [role='button'], input, textarea, select, label, [data-cursor-hover]"
      );
      interactables.forEach((el) => {
        el.addEventListener("mouseenter", () => setHovering(true));
        el.addEventListener("mouseleave", () => setHovering(false));
      });
    };
    addHoverListeners();
    const observer = new MutationObserver(addHoverListeners);
    observer.observe(document.body, { childList: true, subtree: true });

    const onMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
    };
    window.addEventListener("mousemove", onMove);

    const animate = () => {
      // Smooth lag factor: 0.18 = luxurious but responsive drag
      orbPos.current.x += (mouseRef.current.x - orbPos.current.x) * 0.18;
      orbPos.current.y += (mouseRef.current.y - orbPos.current.y) * 0.18;

      if (orbRef.current) {
        orbRef.current.style.transform = `translate3d(${orbPos.current.x}px, ${orbPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafRef.current);
      observer.disconnect();
      document.body.style.cursor = "";
    };
  }, []);

  return (
    <>
      {/* Crisp center dot — snaps instantly */}
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-[6px] w-[6px] rounded-full bg-primary"
        style={{ boxShadow: "0 0 12px 2px var(--ring)" }}
        aria-hidden="true"
      />

      {/* Frosted glass luxury orb — lags behind */}
      <div
        ref={orbRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9998] rounded-full"
        style={{
          width: hovering ? "64px" : "44px",
          height: hovering ? "64px" : "44px",
          background: "rgba(212, 104, 79, 0.06)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          border: "1px solid rgba(212, 104, 79, 0.22)",
          boxShadow: hovering
            ? "0 0 28px 6px rgba(212, 104, 79, 0.18), inset 0 0 8px rgba(212, 104, 79, 0.08)"
            : "0 0 16px 3px rgba(212, 104, 79, 0.10)",
          transition: "width 0.45s cubic-bezier(0.22, 1, 0.36, 1), height 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s ease, background 0.4s ease",
        }}
      />
    </>
  );
}
