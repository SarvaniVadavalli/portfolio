"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import * as m from "framer-motion/m";

interface HeroSpotlightProps {
  containerRef: RefObject<HTMLElement | null>;
}

const SPOTLIGHT_SIZE = 480;
const HALF_SIZE = SPOTLIGHT_SIZE / 2;
const IDLE_FADE_MS = 1500;

export function HeroSpotlight({ containerRef }: HeroSpotlightProps) {
  const shouldReduceMotion = useReducedMotion();
  const [hoverSupported, setHoverSupported] = useState(false);
  const [visible, setVisible] = useState(false);
  const idleTimerRef = useRef<number | null>(null);

  const rawX = useMotionValue(-HALF_SIZE);
  const rawY = useMotionValue(-HALF_SIZE);
  const x = useSpring(rawX, { stiffness: 180, damping: 28, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 180, damping: 28, mass: 0.5 });

  useEffect(() => {
    const mq = window.matchMedia("(hover: none)");
    const update = () => setHoverSupported(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (shouldReduceMotion || !hoverSupported) {
      return;
    }

    const el = containerRef.current;
    if (!el) {
      return;
    }

    const clearIdleTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        return;
      }
      const rect = el.getBoundingClientRect();
      rawX.set(event.clientX - rect.left - HALF_SIZE);
      rawY.set(event.clientY - rect.top - HALF_SIZE);
      setVisible(true);

      clearIdleTimer();
      idleTimerRef.current = window.setTimeout(() => {
        setVisible(false);
      }, IDLE_FADE_MS);
    };

    const handlePointerLeave = () => {
      clearIdleTimer();
      setVisible(false);
    };

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      clearIdleTimer();
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [containerRef, hoverSupported, rawX, rawY, shouldReduceMotion]);

  if (shouldReduceMotion || !hoverSupported) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <m.div
        style={{
          x,
          y,
          width: SPOTLIGHT_SIZE,
          height: SPOTLIGHT_SIZE,
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent) 11%, transparent) 0%, transparent 70%)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
        className="rounded-full will-change-transform"
      />
    </div>
  );
}
