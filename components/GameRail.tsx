"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { useTheme } from "next-themes";

type GamePhase = "idle" | "playing" | "gameover";

const MIN_DESKTOP_QUERY = "(min-width: 1280px)";
const BEST_STORAGE_KEY = "rail-best";

// Rail starts 24px from viewport left; line sits at 32px from viewport left -> 8px inside rail.
const RAIL_LEFT_OFFSET = 24;
const WALL_X = 8;
const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 88;
const BALL_RADIUS = 9;
const BASE_SPEED = 240; // px/sec
const MAX_SPEED = 460; // px/sec
const KEY_SPEED = 380; // px/sec

function subscribeMinDesktop(callback: () => void): () => void {
  const mq = window.matchMedia(MIN_DESKTOP_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getMinDesktopSnapshot(): boolean {
  return window.matchMedia(MIN_DESKTOP_QUERY).matches;
}

interface PaletteColors {
  accent: string;
  border: string;
  muted: string;
}

function readThemeColors(): PaletteColors {
  const styles = getComputedStyle(document.documentElement);
  return {
    accent: styles.getPropertyValue("--accent").trim() || "#2dd4bf",
    border: styles.getPropertyValue("--border").trim() || "#262626",
    muted: styles.getPropertyValue("--muted").trim() || "#8f8f8f",
  };
}

function readSavedBest(): number {
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBest(value: number): void {
  try {
    window.localStorage.setItem(BEST_STORAGE_KEY, String(value));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

function drawRoundedPaddle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const r = width / 2;
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, width, height, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
  }
  ctx.fill();
}

export function GameRail() {
  const isWide = useSyncExternalStore(
    subscribeMinDesktop,
    getMinDesktopSnapshot,
    () => false
  );
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { resolvedTheme } = useTheme();

  const [phase, setPhase] = useState<GamePhase>("idle");
  const [countdown, setCountdown] = useState<number>(0);
  const [paused, setPaused] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  const railRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorsRef = useRef<PaletteColors>({
    accent: "#2dd4bf",
    border: "#262626",
    muted: "#8f8f8f",
  });
  const bestRef = useRef(0);
  const hasShownHintRef = useRef(false);
  const pausedRef = useRef(false);

  // Sync saved best score on client mount
  useEffect(() => {
    if (!isWide) return;
    const stored = readSavedBest();
    bestRef.current = stored;
    const id = window.requestAnimationFrame(() => {
      setBest(stored);
    });
    return () => window.cancelAnimationFrame(id);
  }, [isWide]);

  // Refresh CSS token colors when game starts or theme changes
  useEffect(() => {
    if (!isWide || phase === "idle") {
      return;
    }
    colorsRef.current = readThemeColors();
  }, [isWide, phase, resolvedTheme]);

  const startGame = useCallback(() => {
    colorsRef.current = readThemeColors();
    const stored = readSavedBest();
    if (stored > bestRef.current) {
      bestRef.current = stored;
      setBest(stored);
    }
    if (!hasShownHintRef.current) {
      hasShownHintRef.current = true;
      setShowHint(true);
    } else {
      setShowHint(false);
    }
    pausedRef.current = false;
    setPaused(false);
    setScore(0);
    setCountdown(3);
    setPhase("playing");
  }, []);

  const exitGame = useCallback(() => {
    pausedRef.current = false;
    setPaused(false);
    setCountdown(0);
    setShowHint(false);
    setPhase("idle");
  }, []);

  // 3-2-1 countdown timer before launching ball
  useEffect(() => {
    if (!isWide || phase !== "playing" || countdown <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 650);

    return () => window.clearTimeout(timer);
  }, [countdown, isWide, phase]);

  // Esc exits to idle at any time while active (playing or gameover)
  useEffect(() => {
    if (!isWide || phase === "idle") {
      return;
    }

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        exitGame();
      }
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [exitGame, isWide, phase]);

  // Main Pong rAF loop — runs ONLY while phase === "playing" and countdown === 0
  useEffect(() => {
    if (!isWide || phase !== "playing" || countdown > 0) {
      return;
    }

    const canvas = canvasRef.current;
    const rail = railRef.current;
    if (!canvas || !rail) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    let width = rail.clientWidth;
    let height = rail.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      width = rail.clientWidth;
      height = rail.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const state = {
      paddleY: Math.max(PADDLE_HEIGHT / 2 + 4, height / 2),
      ballX: Math.max(WALL_X + PADDLE_WIDTH + BALL_RADIUS + 20, width * 0.72),
      ballY: height * 0.45,
      vx: -BASE_SPEED * 0.88,
      vy: BASE_SPEED * 0.47,
      hits: 0,
      upPressed: false,
      downPressed: false,
      lastTime: 0,
      rafId: 0,
    };

    const clampPaddle = (y: number) => {
      const half = PADDLE_HEIGHT / 2;
      return Math.min(
        Math.max(y, half + 4),
        Math.max(half + 4, height - half - 4)
      );
    };

    const draw = () => {
      const { accent, border } = colorsRef.current;
      ctx.clearRect(0, 0, width, height);

      // Left wall (1px --border line at 32px from viewport left)
      ctx.fillStyle = border;
      ctx.fillRect(WALL_X, 0, 1, height);

      // Rounded paddle sitting on the line (--accent)
      ctx.fillStyle = accent;
      drawRoundedPaddle(
        ctx,
        WALL_X,
        state.paddleY - PADDLE_HEIGHT / 2,
        PADDLE_WIDTH,
        PADDLE_HEIGHT
      );

      // Ball (9px radius = 18px wide, solid --accent, no shadow/glow/trail)
      ctx.beginPath();
      ctx.arc(state.ballX, state.ballY, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    };

    const setPauseState = (nextPaused: boolean) => {
      if (pausedRef.current === nextPaused) return;
      pausedRef.current = nextPaused;
      setPaused(nextPaused);

      if (nextPaused) {
        state.lastTime = 0;
        if (state.rafId !== 0) {
          window.cancelAnimationFrame(state.rafId);
          state.rafId = 0;
        }
        draw();
      } else {
        state.lastTime = 0;
        if (state.rafId === 0) {
          state.rafId = window.requestAnimationFrame(tick);
        }
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || pausedRef.current) return;
      const rect = rail.getBoundingClientRect();
      state.paddleY = clampPaddle(event.clientY - rect.top);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowUp") {
        event.preventDefault();
        state.upPressed = true;
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        state.downPressed = true;
      } else if (
        (event.key === "p" || event.key === "P") &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        setPauseState(!pausedRef.current);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === "ArrowUp") {
        state.upPressed = false;
      } else if (event.key === "ArrowDown") {
        state.downPressed = false;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        setPauseState(true);
      }
    };

    const handleMouseLeaveWindow = () => {
      setPauseState(true);
    };

    const handleRailClick = () => {
      if (pausedRef.current) {
        setPauseState(false);
      }
    };

    const tick = (now: number) => {
      state.rafId = 0;
      if (pausedRef.current) {
        return;
      }

      const dt = state.lastTime
        ? Math.min(0.05, (now - state.lastTime) / 1000)
        : 1 / 60;
      state.lastTime = now;

      if (state.upPressed) {
        state.paddleY = clampPaddle(state.paddleY - KEY_SPEED * dt);
      }
      if (state.downPressed) {
        state.paddleY = clampPaddle(state.paddleY + KEY_SPEED * dt);
      }

      state.ballX += state.vx * dt;
      state.ballY += state.vy * dt;

      // Top & bottom wall bounce
      if (state.ballY - BALL_RADIUS <= 0) {
        state.ballY = BALL_RADIUS;
        state.vy = Math.abs(state.vy);
      } else if (state.ballY + BALL_RADIUS >= height) {
        state.ballY = height - BALL_RADIUS;
        state.vy = -Math.abs(state.vy);
      }

      // Right wall bounce
      if (state.ballX + BALL_RADIUS >= width - 2) {
        state.ballX = width - 2 - BALL_RADIUS;
        state.vx = -Math.abs(state.vx);
      }

      // Paddle collision
      const paddleRight = WALL_X + PADDLE_WIDTH;
      const paddleTop = state.paddleY - PADDLE_HEIGHT / 2;
      const paddleBottom = state.paddleY + PADDLE_HEIGHT / 2;

      if (
        state.vx < 0 &&
        state.ballX - BALL_RADIUS <= paddleRight &&
        state.ballX + BALL_RADIUS >= WALL_X &&
        state.ballY + BALL_RADIUS >= paddleTop &&
        state.ballY - BALL_RADIUS <= paddleBottom
      ) {
        state.ballX = paddleRight + BALL_RADIUS;
        state.hits += 1;
        setScore(state.hits);

        if (state.hits > bestRef.current) {
          bestRef.current = state.hits;
          setBest(state.hits);
          saveBest(state.hits);
        }

        // Speed increases slightly every 5 hits, capped at MAX_SPEED
        const tier = Math.floor(state.hits / 5);
        const speed = Math.min(MAX_SPEED, BASE_SPEED * (1 + tier * 0.12));

        // Bounce angle proportional to hit offset: edges = steeper (~52deg), middle = flatter
        const relativeOffset =
          (state.ballY - state.paddleY) / (PADDLE_HEIGHT / 2);
        const clampedOffset = Math.max(-1, Math.min(1, relativeOffset));
        const maxAngle = (52 * Math.PI) / 180;
        const angle = clampedOffset * maxAngle;

        state.vx = Math.cos(angle) * speed;
        state.vy = Math.sin(angle) * speed;
      }

      // Missed paddle -> game over
      if (state.ballX + BALL_RADIUS < WALL_X) {
        draw();
        setPhase("gameover");
        return;
      }

      draw();
      state.rafId = window.requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
      state.paddleY = clampPaddle(state.paddleY);
      draw();
    });
    resizeObserver.observe(rail);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.documentElement.addEventListener(
      "mouseleave",
      handleMouseLeaveWindow
    );
    rail.addEventListener("click", handleRailClick);

    if (document.visibilityState === "hidden") {
      setPauseState(true);
    } else if (!pausedRef.current) {
      draw();
      state.rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (state.rafId !== 0) {
        window.cancelAnimationFrame(state.rafId);
      }
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.documentElement.removeEventListener(
        "mouseleave",
        handleMouseLeaveWindow
      );
      rail.removeEventListener("click", handleRailClick);
    };
  }, [countdown, isWide, phase]);

  if (!isWide) {
    return null;
  }

  return (
    <aside
      ref={railRef}
      aria-label="Sidebar mini game"
      style={{
        left: `${RAIL_LEFT_OFFSET}px`,
        width: "calc((100vw - 960px) / 2 - 48px)",
      }}
      className="fixed bottom-0 top-16 z-30 select-none font-mono"
    >
      {phase === "idle" && (
        <div className="relative h-full w-full">
          {/* 1px --border vertical line at 32px from viewport left */}
          <span
            aria-hidden="true"
            style={{ left: `${WALL_X}px` }}
            className="absolute bottom-0 top-0 w-px bg-border"
          />

          <m.button
            type="button"
            onClick={startGame}
            aria-label="Play mini game"
            initial={{ opacity: shouldReduceMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.35, delay: 0.6 }
            }
            style={{ left: `${WALL_X + 12}px` }}
            className="absolute top-1/2 -translate-y-1/2 cursor-pointer whitespace-nowrap rounded-full border border-accent bg-bg px-[14px] py-[8px] text-[13px] font-medium leading-none text-accent transition-colors duration-200 hover:bg-accent-soft focus-visible:bg-accent-soft"
          >
            ▶ play
          </m.button>
        </div>
      )}

      {phase === "playing" && (
        <div className="relative h-full w-full">
          {countdown > 0 ? (
            <>
              <span
                aria-hidden="true"
                style={{ left: `${WALL_X}px` }}
                className="absolute bottom-0 top-0 w-px bg-border"
              />
              <div className="flex h-full flex-col items-center justify-center pl-5 pr-2 text-center">
                <span className="text-[28px] font-semibold leading-none text-accent">
                  {countdown}
                </span>
                {showHint && (
                  <div className="mt-4 space-y-1 text-[11px] text-muted">
                    <p>move your mouse</p>
                    <p>↑ ↓ work too</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="block h-full w-full"
              />
              {paused && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pl-5 pr-2 text-center">
                  <p className="text-[13px] font-medium text-accent">paused</p>
                  <p className="mt-1 text-[11px] text-muted">
                    click or p to resume
                  </p>
                </div>
              )}
            </>
          )}

          <div
            style={{ left: `${WALL_X + 14}px` }}
            className="pointer-events-none absolute right-2 top-3 flex items-center justify-between gap-2 text-[12px] text-muted"
          >
            <span>
              hits <span className="text-text">{score}</span> · best{" "}
              <span className="text-accent">{best}</span>
            </span>
          </div>
        </div>
      )}

      {phase === "gameover" && (
        <div className="relative flex h-full w-full flex-col justify-center pl-6 pr-2">
          <span
            aria-hidden="true"
            style={{ left: `${WALL_X}px` }}
            className="absolute bottom-0 top-0 w-px bg-border"
          />

          <div
            style={{ left: `${WALL_X + 14}px` }}
            className="pointer-events-none absolute right-2 top-3 text-[12px] text-muted"
          >
            hits <span className="text-text">{score}</span> · best{" "}
            <span className="text-accent">{best}</span>
          </div>

          <p className="text-[12px] leading-relaxed text-muted">
            game over · <span className="text-text">{score}</span>{" "}
            {score === 1 ? "hit" : "hits"}
          </p>

          <p className="mt-2.5 text-[12px] leading-relaxed text-muted">
            <button
              type="button"
              onClick={startGame}
              className="cursor-pointer rounded-sm text-accent transition-colors hover:text-text focus-visible:text-text"
            >
              click to retry
            </button>{" "}
            ·{" "}
            <button
              type="button"
              onClick={exitGame}
              className="cursor-pointer rounded-sm text-muted transition-colors hover:text-text focus-visible:text-text"
            >
              esc to exit
            </button>
          </p>
        </div>
      )}
    </aside>
  );
}
