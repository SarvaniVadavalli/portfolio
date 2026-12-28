"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const pendingOpenState = { current: false };

const DynamicCommandPalette = dynamic(
  () =>
    import("./CommandPalette").then((mod) => {
      if (pendingOpenState.current) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            if (pendingOpenState.current) {
              pendingOpenState.current = false;
              window.dispatchEvent(new CustomEvent("open-command-palette"));
            }
          });
        });
      }
      return mod.CommandPalette;
    }),
  { ssr: false }
);

const DynamicGameRail = dynamic(
  () => import("./GameRail").then((mod) => mod.GameRail),
  { ssr: false }
);

const DynamicCustomCursor = dynamic(
  () => import("./CustomCursor").then((mod) => mod.CustomCursor),
  { ssr: false }
);

const INTERACTION_EVENTS = [
  "keydown",
  "pointerdown",
  "touchstart",
  "scroll",
  "wheel",
] as const;

export function LazyExtras() {
  const [loadPalette, setLoadPalette] = useState(false);
  const [loadRail, setLoadRail] = useState(false);
  const [loadCursor, setLoadCursor] = useState(false);
  const activatedRef = useRef(false);

  useEffect(() => {
    const railMq = window.matchMedia("(min-width: 1280px)");
    const cursorMq = window.matchMedia("(pointer: fine)");

    const activateExtras = () => {
      if (!activatedRef.current) {
        activatedRef.current = true;
        setLoadPalette(true);
        if (railMq.matches) setLoadRail(true);
        if (cursorMq.matches) setLoadCursor(true);
        for (const ev of INTERACTION_EVENTS) {
          window.removeEventListener(ev, onFirstInteraction);
        }
      }
    };

    const onFirstInteraction = () => {
      activateExtras();
    };

    const handleShortcut = (event: KeyboardEvent) => {
      if (
        !activatedRef.current &&
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        pendingOpenState.current = true;
        activateExtras();
      }
    };

    const handleOpenEvent = () => {
      if (!activatedRef.current) {
        pendingOpenState.current = true;
        activateExtras();
      }
    };

    const handleMediaChange = () => {
      if (!activatedRef.current) return;
      if (railMq.matches) setLoadRail(true);
      if (cursorMq.matches) setLoadCursor(true);
    };

    for (const ev of INTERACTION_EVENTS) {
      window.addEventListener(ev, onFirstInteraction, {
        once: true,
        passive: true,
      });
    }
    window.addEventListener("keydown", handleShortcut);
    window.addEventListener("open-command-palette", handleOpenEvent);
    railMq.addEventListener("change", handleMediaChange);
    cursorMq.addEventListener("change", handleMediaChange);

    return () => {
      for (const ev of INTERACTION_EVENTS) {
        window.removeEventListener(ev, onFirstInteraction);
      }
      window.removeEventListener("keydown", handleShortcut);
      window.removeEventListener("open-command-palette", handleOpenEvent);
      railMq.removeEventListener("change", handleMediaChange);
      cursorMq.removeEventListener("change", handleMediaChange);
    };
  }, []);

  return (
    <>
      {loadCursor && <DynamicCustomCursor />}
      {loadPalette && <DynamicCommandPalette />}
      {loadRail && <DynamicGameRail />}
    </>
  );
}
