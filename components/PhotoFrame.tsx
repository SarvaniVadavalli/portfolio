"use client";

import { useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";

interface PhotoFrameProps {
  src: string | null;
  alt: string;
}

const ease = [0.2, 0.7, 0.2, 1] as const;

export function PhotoFrame({ src, alt }: PhotoFrameProps) {
  const shouldReduceMotion = useReducedMotion();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const hasPhoto = Boolean(src) && failedSrc !== src;

  return (
    <m.div
      initial={shouldReduceMotion ? { y: 0, scale: 1 } : { y: 8, scale: 0.98 }}
      animate={{ y: 0, scale: 1 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.45, ease }}
      className="w-full max-w-[320px] md:ml-auto"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-bg">
        {hasPhoto && src ? (
          <>
            <Image
              src={src}
              alt={alt}
              fill
              priority
              quality={95}
              sizes="(max-width: 768px) 480px, 480px"
              onError={() => setFailedSrc(src)}
              className="object-cover object-center"
            />
            <span
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(ellipse 92% 92% at 50% 48%, transparent 66%, var(--bg) 100%)",
              }}
              className="pointer-events-none absolute inset-0 rounded-2xl"
            />
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center p-6 text-center">
            <span className="font-mono text-[12px] font-medium text-muted">
              {"// photo pending"}
            </span>
          </div>
        )}
      </div>
    </m.div>
  );
}
