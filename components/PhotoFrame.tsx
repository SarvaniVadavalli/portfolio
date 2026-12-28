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
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg border border-border bg-surface">
        {hasPhoto && src ? (
          <Image
            src={src}
            alt={alt}
            fill
            priority
            sizes="(max-width: 768px) 320px, 320px"
            onError={() => setFailedSrc(src)}
            className="object-cover object-[53%_center]"
          />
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
