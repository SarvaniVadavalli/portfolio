export function BackgroundBlobs() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Top-right soft blob */}
      <div
        style={{
          background:
            "radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)",
        }}
        className="blob-drift-1 absolute -right-32 -top-40 h-[520px] w-[520px] rounded-full opacity-[0.25] will-change-transform dark:opacity-[0.12] sm:h-[680px] sm:w-[680px]"
      />

      {/* Middle-left soft blob */}
      <div
        style={{
          background:
            "radial-gradient(circle, var(--accent-fill) 0%, transparent 70%)",
        }}
        className="blob-drift-2 absolute -left-40 top-[36%] h-[460px] w-[460px] rounded-full opacity-[0.25] will-change-transform dark:opacity-[0.12] sm:h-[620px] sm:w-[620px]"
      />

      {/* Bottom-right soft blob */}
      <div
        style={{
          background:
            "radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)",
        }}
        className="blob-drift-3 absolute -bottom-44 -right-24 h-[500px] w-[500px] rounded-full opacity-[0.25] will-change-transform dark:opacity-[0.12] sm:h-[640px] sm:w-[640px]"
      />
    </div>
  );
}
