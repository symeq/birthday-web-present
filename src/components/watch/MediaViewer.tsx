import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { MediaFrame } from "@/data/channel";
import { cn } from "@/lib/utils";

type Props = {
  frames: MediaFrame[];
  index: number;
  direction: number;
  onStep: (delta: number) => void;
  onSelect: (i: number) => void;
};

export function MediaViewer({ frames, index, direction, onStep, onSelect }: Props) {
  const frame = frames[index];
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStep]);

  if (!frame) return null;
  const atStart = index === 0;
  const atEnd = index === frames.length - 1;

  return (
    <div
      className="group relative aspect-video w-full overflow-hidden bg-search sm:rounded-xl"
      onTouchStart={(e) => (touchX.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        const start = touchX.current;
        const end = e.changedTouches[0]?.clientX;
        touchX.current = null;
        if (start == null || end == null) return;
        if (end - start > 50) onStep(-1);
        if (start - end > 50) onStep(1);
      }}
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={frame.id}
          custom={direction}
          initial={{ opacity: 0, x: direction * 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -40 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="absolute inset-0"
        >
          {!frame.src ? (
            <div className="grid h-full w-full place-items-center p-6 text-center text-sm text-muted-foreground">This moment is being updated — check back soon.</div>
          ) : frame.type === "video" ? (
            <video key={frame.src} src={frame.src} controls playsInline preload="metadata" className="h-full w-full bg-search object-contain" aria-label={frame.caption} />
          ) : (
            <img src={frame.src} alt={frame.caption} className="h-full w-full object-cover" />
          )}
        </motion.div>
      </AnimatePresence>

      <span className="absolute left-3 top-3 rounded bg-overlay px-2 py-0.5 text-xs font-medium" aria-live="polite">
        {index + 1} / {frames.length}
      </span>

      <NavButton side="left" disabled={atStart} onClick={() => onStep(-1)} />
      <NavButton side="right" disabled={atEnd} onClick={() => onStep(1)} />

      <div className={cn("absolute inset-x-0 flex justify-center gap-1.5", frame.type === "video" ? "top-3" : "bottom-3")}>
        {frames.map((f, i) => (
          <button
            key={f.id}
            type="button"
            aria-label={`Go to frame ${i + 1}`}
            onClick={() => onSelect(i)}
            className={cn("h-1.5 rounded-full transition-all", i === index ? "w-5 bg-foreground" : "w-1.5 bg-foreground/50 hover:bg-foreground/80")}
          />
        ))}
      </div>
    </div>
  );
}

function NavButton({ side, disabled, onClick }: { side: "left" | "right"; disabled: boolean; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={side === "left" ? "Previous frame" : "Next frame"}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "absolute top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-overlay transition-opacity hover:bg-chip disabled:pointer-events-none disabled:opacity-0 sm:h-12 sm:w-12 lg:opacity-0 lg:group-hover:opacity-100",
        side === "left" ? "left-2 sm:left-3" : "right-2 sm:right-3",
      )}
    >
      <Icon className="h-6 w-6" />
    </button>
  );
}
