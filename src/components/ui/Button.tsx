"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

type Variant = "primary" | "sand" | "ghost" | "dark" | "outline";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-forest-2 to-forest text-bone shadow-[0_1px_0_0_rgb(255_255_255/0.15)_inset,0_8px_20px_-6px_rgb(35_79_60/0.8)] hover:brightness-110",
  sand: "bg-gradient-to-b from-sand to-sand-2 text-obsidian shadow-[0_1px_0_0_rgb(255_255_255/0.5)_inset,0_8px_20px_-8px_rgb(13_15_14/0.5)] hover:brightness-105",
  dark: "bg-obsidian text-bone shadow-[0_1px_0_0_rgb(255_255_255/0.08)_inset,0_8px_20px_-8px_rgb(13_15_14/0.6)] hover:bg-obsidian-2",
  ghost: "bg-white/5 text-current hover:bg-white/10 border border-white/10",
  outline: "border border-current/25 text-current hover:bg-current/5",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm rounded-xl",
  md: "h-11 px-5 text-[15px] rounded-2xl",
  lg: "h-14 px-6 text-base rounded-2xl",
};

export interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading = false, className = "", disabled, children, type = "button", ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={disabled || loading ? undefined : { scale: 0.97, y: 1 }}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`relative inline-flex select-none items-center justify-center gap-2 font-semibold tracking-tight transition-[filter,background-color,opacity] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {loading && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </motion.button>
  );
});
