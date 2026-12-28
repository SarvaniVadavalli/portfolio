"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const FINE_POINTER_QUERY = "(pointer: fine) and (hover: hover)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const TEXT_INPUT_SELECTOR = [
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"])',
  "textarea",
  '[contenteditable="true"]',
  '[contenteditable=""]',
].join(", ");

const HOVER_SELECTOR = [
  "a",
  "button",
  '[role="button"]',
  '[role="link"]',
  '[role="option"]',
  "[cmdk-item]",
  "summary",
  "label[for]",
  '[data-cursor="hover"]',
  'article[id^="project-"]',
].join(", ");

function subscribeFinePointer(callback: () => void): () => void {
  const mq = window.matchMedia(FINE_POINTER_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getFinePointerSnapshot(): boolean {
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

function subscribeReducedMotion(callback: () => void): () => void {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function CustomCursor() {
  const enabled = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    () => false
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const wrapperRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const root = document.documentElement;
    root.classList.add("custom-cursor-ready");

    const state = {
      hasMoved: false,
      visible: false,
      overInput: false,
      hovering: false,
      pressed: false,
      mouseX: -100,
      mouseY: -100,
      ringX: -100,
      ringY: -100,
      ringScale: 0.25,
      dotScale: 1,
      rafId: 0 as number,
      lastTime: 0,
    };

    const applyOpacityState = () => {
      const wrapper = wrapperRef.current;
      const ring = ringRef.current;
      if (wrapper) {
        const show = state.hasMoved && state.visible && !state.overInput;
        wrapper.style.opacity = show ? "1" : "0";
      }
      if (ring) {
        ring.style.opacity = state.hovering ? "1" : "0";
      }
    };

    const writeTransforms = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (dot) {
        dot.style.transform = `translate3d(${(state.mouseX - 4).toFixed(2)}px, ${(state.mouseY - 4).toFixed(2)}px, 0) scale(${state.dotScale.toFixed(3)})`;
      }
      if (ring) {
        ring.style.transform = `translate3d(${(state.ringX - 22).toFixed(2)}px, ${(state.ringY - 22).toFixed(2)}px, 0) scale(${state.ringScale.toFixed(3)})`;
      }
    };

    const tick = (now: number) => {
      state.rafId = 0;
      const dt = state.lastTime ? Math.min(64, now - state.lastTime) : 16.667;
      state.lastTime = now;

      const targetRingScale = state.hovering
        ? state.pressed
          ? 0.9
          : 1
        : 0.25;
      const targetDotScale = state.hovering
        ? 0.5
        : state.pressed
          ? 0.8
          : 1;

      if (reducedMotion) {
        state.ringX = state.mouseX;
        state.ringY = state.mouseY;
        state.ringScale = state.hovering ? (state.pressed ? 0.9 : 1) : 1;
        state.dotScale = targetDotScale;
        writeTransforms();
        return;
      }

      const posAlpha = 1 - Math.pow(1 - 0.22, dt / 16.667);
      const scaleAlpha = 1 - Math.pow(1 - 0.26, dt / 16.667);

      state.ringX += (state.mouseX - state.ringX) * posAlpha;
      state.ringY += (state.mouseY - state.ringY) * posAlpha;
      state.ringScale += (targetRingScale - state.ringScale) * scaleAlpha;
      state.dotScale += (targetDotScale - state.dotScale) * scaleAlpha;

      writeTransforms();

      const settled =
        Math.abs(state.mouseX - state.ringX) < 0.05 &&
        Math.abs(state.mouseY - state.ringY) < 0.05 &&
        Math.abs(targetRingScale - state.ringScale) < 0.004 &&
        Math.abs(targetDotScale - state.dotScale) < 0.004;

      if (!settled) {
        state.rafId = window.requestAnimationFrame(tick);
      } else {
        state.ringX = state.mouseX;
        state.ringY = state.mouseY;
        state.ringScale = targetRingScale;
        state.dotScale = targetDotScale;
        state.lastTime = 0;
        writeTransforms();
      }
    };

    const scheduleFrame = () => {
      if (state.rafId === 0) {
        state.rafId = window.requestAnimationFrame(tick);
      }
    };

    const evaluateTarget = (el: Element | null) => {
      const isInput = Boolean(el?.closest(TEXT_INPUT_SELECTOR));
      const isHover = !isInput && Boolean(el?.closest(HOVER_SELECTOR));
      const changed =
        state.overInput !== isInput || state.hovering !== isHover;

      state.overInput = isInput;
      state.hovering = isHover;

      if (changed) {
        applyOpacityState();
        scheduleFrame();
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") {
        return;
      }

      state.mouseX = event.clientX;
      state.mouseY = event.clientY;

      if (!state.hasMoved) {
        state.hasMoved = true;
        state.ringX = event.clientX;
        state.ringY = event.clientY;
      }

      if (!state.visible) {
        state.visible = true;
        applyOpacityState();
      }

      scheduleFrame();
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") {
        return;
      }
      const target = event.target instanceof Element ? event.target : null;
      evaluateTarget(target);
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") {
        return;
      }
      const related =
        event.relatedTarget instanceof Element ? event.relatedTarget : null;
      if (!related) {
        state.visible = false;
        state.hovering = false;
        state.overInput = false;
        applyOpacityState();
        return;
      }
      evaluateTarget(related);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") {
        return;
      }
      state.pressed = true;
      scheduleFrame();
    };

    const handlePointerUp = () => {
      if (!state.pressed) return;
      state.pressed = false;
      scheduleFrame();
    };

    const handleMouseLeaveWindow = () => {
      state.visible = false;
      applyOpacityState();
    };

    const handleMouseEnterWindow = () => {
      if (state.hasMoved) {
        state.visible = true;
        applyOpacityState();
      }
    };

    const handleWindowBlur = () => {
      state.pressed = false;
      state.visible = false;
      applyOpacityState();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerover", handlePointerOver, {
      passive: true,
    });
    document.addEventListener("pointerout", handlePointerOut, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", handlePointerUp, {
      passive: true,
    });
    root.addEventListener("mouseleave", handleMouseLeaveWindow);
    root.addEventListener("mouseenter", handleMouseEnterWindow);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      root.classList.remove("custom-cursor-ready");
      if (state.rafId !== 0) {
        window.cancelAnimationFrame(state.rafId);
      }
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      root.removeEventListener("mouseleave", handleMouseLeaveWindow);
      root.removeEventListener("mouseenter", handleMouseEnterWindow);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [enabled, reducedMotion]);

  if (!enabled) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-150 motion-reduce:transition-none"
    >
      {/* Hover ring: hidden by default, expands to 44px with --accent fill only over clickable elements */}
      <div
        ref={ringRef}
        style={{
          opacity: 0,
          transform: "translate3d(-100px, -100px, 0) scale(0.25)",
          backgroundColor: "color-mix(in srgb, var(--accent) 15%, transparent)",
        }}
        className="fixed left-0 top-0 h-11 w-11 rounded-full border border-accent transition-opacity duration-150 will-change-transform motion-reduce:transition-none"
      />

      {/* Normal solid 8px dot by default */}
      <div
        ref={dotRef}
        style={{ transform: "translate3d(-100px, -100px, 0) scale(1)" }}
        className="fixed left-0 top-0 h-2 w-2 rounded-full bg-accent will-change-transform"
      />
    </div>
  );
}
