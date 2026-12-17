"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useUi } from "@/store/useUi";

export function Toaster() {
  const toasts = useUi((s) => s.toasts);
  const dismiss = useUi((s) => s.dismissToast);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border border-white/10 bg-obsidian/90 px-4 py-3 text-sm text-bone shadow-[var(--shadow-lift)] backdrop-blur-md"
          >
            <span className="min-w-0 [overflow-wrap:anywhere]">{t.text}</span>
            {t.action && (
              <button
                type="button"
                className="shrink-0 rounded-lg px-2 py-1 font-semibold text-sand underline-offset-4 hover:underline"
                onClick={() => {
                  t.action?.run();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
