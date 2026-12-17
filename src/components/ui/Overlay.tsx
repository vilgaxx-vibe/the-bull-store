"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

interface OverlayProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** visually hide title (still announced) */
  hideTitle?: boolean;
  variant?: "modal" | "drawer-right" | "sheet";
  tone?: "dark" | "sand";
  className?: string;
  children: React.ReactNode;
}

/** Стек открытых оверлеев: клавиши обрабатывает только верхний. */
const stack: string[] = [];

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Модалка / drawer / bottom-sheet с фокус-ловушкой, Esc и блокировкой скролла. */
export function Overlay({ open, onClose, title, hideTitle, variant = "modal", tone = "dark", className = "", children }: OverlayProps) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const restore = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    restore.current = document.activeElement as HTMLElement | null;
    stack.push(titleId);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => panel.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== titleId) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
      if (e.key === "Tab" && panel.current) {
        const nodes = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      const i = stack.lastIndexOf(titleId);
      if (i >= 0) stack.splice(i, 1);
      if (stack.length === 0) document.body.style.overflow = "";
      else document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      restore.current?.focus?.();
    };
  }, [open, onClose, titleId]);

  const position =
    variant === "drawer-right"
      ? "inset-y-0 right-0 w-full max-w-md"
      : variant === "sheet"
        ? "inset-x-0 bottom-0 max-h-[88dvh] rounded-t-[28px] sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[min(92vw,480px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px]"
        : "inset-x-0 bottom-0 top-[4dvh] rounded-t-[28px] md:inset-auto md:left-1/2 md:top-1/2 md:h-[min(88dvh,820px)] md:w-[min(94vw,1080px)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[32px]";

  const initial = variant === "drawer-right" ? { x: "100%" } : { y: "100%", opacity: 0.6 };
  const toneCls = tone === "sand" ? "bg-sand text-obsidian border-black/10" : "bg-obsidian-2 text-bone border-white/10";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-obsidian/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={initial}
            animate={{ x: 0, y: 0, opacity: 1 }}
            exit={initial}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className={`absolute flex flex-col overflow-hidden border shadow-[0_40px_120px_-20px_rgb(0_0_0/0.7)] outline-none ${position} ${toneCls} ${className}`}
          >
            <div className={`flex items-center justify-between gap-3 px-5 pt-4 pb-2 ${hideTitle ? "absolute inset-x-0 top-0 z-10" : ""}`}>
              <h2 id={titleId} className={hideTitle ? "sr-only" : "font-display text-lg font-semibold tracking-tight"}>
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Закрыть: ${title}`}
                className={`ml-auto grid size-10 place-items-center rounded-full backdrop-blur-md transition-colors ${tone === "sand" ? "bg-black/5 hover:bg-black/10" : hideTitle ? "bg-obsidian/70 text-bone shadow-[var(--shadow-soft)] hover:bg-obsidian" : "bg-white/10 hover:bg-white/20"}`}
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {variant !== "drawer-right" && (
              <span aria-hidden className={`absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full md:hidden ${tone === "sand" ? "bg-black/20" : "bg-white/20"}`} />
            )}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
