"use client";

import { useId } from "react";
import { COLORS } from "@/data/catalog";
import type { ArtKind, ColorId } from "@/types";

export type ArtView = "front" | "detail" | "model";

interface Props {
  art: ArtKind;
  color: ColorId;
  view?: ArtView;
  className?: string;
  title?: string;
}

function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((n >> 16) & 255) * (1 + amount));
  const g = clamp(((n >> 8) & 255) * (1 + amount));
  const b = clamp((n & 255) * (1 + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

const TOP_LONG =
  "M62 42 L86 32 Q100 44 114 32 L138 42 Q160 52 167 82 L181 182 L160 186 L146 104 L146 206 L54 206 L54 104 L40 186 L19 182 L33 82 Q40 52 62 42 Z";
const PARKA =
  "M60 42 L86 30 Q100 44 114 30 L140 42 Q162 54 168 84 L182 190 L160 194 L148 110 L150 224 L50 224 L52 110 L40 194 L18 190 L32 84 Q38 54 60 42 Z";
const PANTS = "M60 22 L140 22 L150 224 L108 224 L100 84 L92 224 L50 224 Z";

function Garment({ art, fill, dark, light }: { art: ArtKind; fill: string; dark: string; light: string }) {
  const line = { stroke: dark, strokeWidth: 1.6, fill: "none", strokeLinecap: "round" as const };
  switch (art) {
    case "bomber":
      return (
        <g>
          <path d={TOP_LONG} fill={fill} />
          <path d="M84 33 Q100 50 116 33 L114 40 Q100 56 86 40 Z" fill={dark} />
          <rect x="54" y="192" width="92" height="14" rx="3" fill={dark} />
          <path d="M160 176 L181 180 L180 188 L160 186 Z M40 176 L19 180 L20 188 L40 186 Z" fill={dark} />
          <path d="M100 48 L100 192" stroke={light} strokeWidth="2" />
          <path d="M70 120 L82 150 M130 120 L118 150" {...line} />
          <rect x="150" y="70" width="12" height="16" rx="2" fill={dark} transform="rotate(14 156 78)" />
        </g>
      );
    case "parka":
      return (
        <g>
          <path d="M76 40 Q100 -2 124 40 Q100 56 76 40 Z" fill={dark} />
          <path d={PARKA} fill={fill} />
          <path d="M100 44 L100 224" stroke={dark} strokeWidth="5" />
          <path d="M100 44 L100 224" stroke={light} strokeWidth="1.2" strokeDasharray="3 3" />
          <rect x="60" y="150" width="30" height="34" rx="3" fill={shade(fill, -0.12)} />
          <rect x="110" y="150" width="30" height="34" rx="3" fill={shade(fill, -0.12)} />
          <rect x="60" y="150" width="30" height="10" rx="2" fill={dark} />
          <rect x="110" y="150" width="30" height="10" rx="2" fill={dark} />
          <rect x="64" y="96" width="22" height="24" rx="2" {...line} />
          <rect x="114" y="96" width="22" height="24" rx="2" {...line} />
          <path d="M60 134 Q100 140 140 134" {...line} strokeDasharray="4 3" />
        </g>
      );
    case "overshirt":
      return (
        <g>
          <path d={TOP_LONG} fill={fill} />
          <path d="M86 32 L100 56 L114 32 L120 40 L100 66 L80 40 Z" fill={dark} opacity="0.55" />
          <path d="M100 56 L100 206" stroke={dark} strokeWidth="1.6" />
          {[78, 102, 126, 150, 174].map((y) => (
            <circle key={y} cx="104" cy={y} r="2.6" fill={light} stroke={dark} strokeWidth="0.8" />
          ))}
          <path d="M64 80 h26 v28 l-13 4 l-13 -4 Z M110 80 h26 v28 l-13 4 l-13 -4 Z" fill="none" stroke={dark} strokeWidth="1.6" />
          <path d="M64 88 h26 M110 88 h26" {...line} />
        </g>
      );
    case "hoodie":
      return (
        <g>
          <path d="M74 44 Q100 0 126 44 Q100 60 74 44 Z" fill={shade(fill, -0.18)} />
          <path d={TOP_LONG} fill={fill} />
          <path d="M82 38 Q100 62 118 38" fill={dark} opacity="0.5" />
          <path d="M94 54 L92 92 M106 54 L108 92" stroke={light} strokeWidth="2" strokeLinecap="round" />
          <path d="M70 150 L130 150 L140 190 L60 190 Z" fill={shade(fill, -0.1)} stroke={dark} strokeWidth="1.4" />
          <rect x="54" y="194" width="92" height="12" rx="3" fill={shade(fill, -0.16)} />
          <path d="M92 104 l8 -10 l8 10 l-3 10 h-10 Z" fill={light} opacity="0.75" />
        </g>
      );
    case "sweatshirt":
      return (
        <g>
          <path d={TOP_LONG} fill={fill} />
          <path d="M84 33 Q100 52 116 33 L114 39 Q100 58 86 39 Z" fill={shade(fill, -0.16)} />
          <rect x="54" y="192" width="92" height="14" rx="3" fill={shade(fill, -0.14)} />
          <path d="M60 196 v8 M66 196 v8 M72 196 v8 M78 196 v8 M84 196 v8 M90 196 v8 M96 196 v8 M102 196 v8 M108 196 v8 M114 196 v8 M120 196 v8 M126 196 v8 M132 196 v8 M138 196 v8" stroke={dark} strokeWidth="0.8" opacity="0.5" />
          <text x="100" y="118" textAnchor="middle" fontSize="13" fontWeight="800" fill={dark} letterSpacing="2" fontFamily="sans-serif">THE BULL</text>
        </g>
      );
    case "cargo":
      return (
        <g>
          <path d={PANTS} fill={fill} />
          <rect x="60" y="22" width="80" height="12" fill={dark} />
          <path d="M60 210 Q71 218 92 210 M108 210 Q129 218 150 210" stroke={dark} strokeWidth="3" fill="none" />
          <rect x="46" y="110" width="24" height="34" rx="3" fill={shade(fill, -0.1)} stroke={dark} strokeWidth="1.4" />
          <rect x="130" y="110" width="24" height="34" rx="3" fill={shade(fill, -0.1)} stroke={dark} strokeWidth="1.4" />
          <path d="M46 118 h24 M130 118 h24" {...line} />
          <path d="M64 36 Q72 56 66 70 M136 36 Q128 56 134 70" {...line} />
        </g>
      );
    case "jeans":
      return (
        <g>
          <path d={PANTS} fill={fill} />
          <rect x="60" y="22" width="80" height="12" fill={shade(fill, -0.2)} />
          <path d="M64 36 Q74 58 66 72 M136 36 Q126 58 134 72 M100 34 L100 80" {...line} stroke={light} strokeDasharray="3 2" opacity="0.6" />
          <path d="M76 92 L70 222 M124 92 L130 222" stroke={light} strokeWidth="1" opacity="0.25" />
          <circle cx="100" cy="28" r="2.5" fill={light} />
        </g>
      );
    case "chino":
      return (
        <g>
          <path d={PANTS} fill={fill} />
          <rect x="60" y="22" width="80" height="12" fill={dark} />
          <path d="M76 40 L72 222 M124 40 L128 222" stroke={dark} strokeWidth="1.2" opacity="0.55" />
          <path d="M64 36 Q72 54 66 66 M136 36 Q128 54 134 66" {...line} />
          {[70, 84, 116, 130].map((x) => (
            <rect key={x} x={x} y="20" width="3" height="16" fill={dark} />
          ))}
        </g>
      );
    case "sneaker":
    case "court":
    case "boot": {
      const isBoot = art === "boot";
      const isCourt = art === "court";
      const upper = isBoot
        ? "M42 70 L104 64 Q112 110 150 122 Q178 128 182 150 L182 162 L30 162 L30 110 Q34 76 42 70 Z"
        : "M30 120 Q36 96 66 94 L96 92 Q118 112 150 116 Q178 120 182 146 L182 160 L28 160 Z";
      return (
        <g transform="translate(0 30)">
          <ellipse cx="104" cy="182" rx="80" ry="6" fill="#000" opacity="0.18" />
          <path d={upper} fill={fill} />
          <path d={isBoot ? "M26 160 L186 160 L186 176 Q186 182 178 182 L32 182 Q26 182 26 176 Z" : "M24 156 L186 156 L186 170 Q186 178 176 178 L34 178 Q24 178 24 170 Z"} fill={isCourt ? "#f1efea" : isBoot ? "#2a2520" : "#e8e4dc"} stroke={dark} strokeWidth="1" />
          {isBoot ? (
            <path d="M26 176 h160" stroke="#000" strokeWidth="4" strokeDasharray="6 4" opacity="0.5" />
          ) : (
            <path d="M24 166 h162" stroke={dark} strokeWidth="1" opacity="0.4" />
          )}
          {(isBoot ? [74, 86, 98, 110] : [100, 110, 120, 130]).map((x, i) => (
            <path key={x} d={isBoot ? `M${x - 22} ${78 + i * 4} l18 ${-4}` : `M${x} ${100 + i * 3} l10 -8`} stroke={light} strokeWidth="2.4" strokeLinecap="round" />
          ))}
          {!isCourt && !isBoot && <path d="M60 140 Q100 118 150 138" stroke={light} strokeWidth="5" fill="none" opacity="0.65" />}
          {isCourt && <path d="M120 128 l26 4" stroke={dark} strokeWidth="2" strokeLinecap="round" opacity="0.5" />}
          <path d={isBoot ? "M30 110 Q36 140 30 160" : "M28 150 Q40 140 60 142"} {...line} />
        </g>
      );
    }
    case "cap":
      return (
        <g transform="translate(0 30)">
          <ellipse cx="100" cy="170" rx="70" ry="6" fill="#000" opacity="0.16" />
          <path d="M40 130 Q40 62 104 60 Q160 62 164 130 Z" fill={fill} />
          <path d="M40 130 Q100 118 164 130 Q186 134 192 146 Q140 150 40 138 Z" fill={shade(fill, -0.22)} />
          <path d="M104 60 L104 128 M72 70 Q80 100 78 128 M136 70 Q128 100 130 128" {...line} opacity="0.6" />
          <circle cx="104" cy="60" r="4" fill={dark} />
          <path d="M92 96 l12 -12 l12 12 l-4 12 h-16 Z" fill={light} />
        </g>
      );
    case "sling":
      return (
        <g transform="translate(0 20)">
          <path d="M44 120 Q60 20 150 34 Q172 38 176 60" stroke={dark} strokeWidth="9" fill="none" strokeLinecap="round" />
          <rect x="40" y="110" width="128" height="74" rx="26" fill={fill} />
          <path d="M52 130 Q104 120 156 130" stroke={dark} strokeWidth="2.4" fill="none" />
          <rect x="88" y="146" width="40" height="22" rx="6" fill={shade(fill, -0.15)} stroke={dark} strokeWidth="1.4" />
          <rect x="150" y="118" width="10" height="6" rx="2" fill={light} />
        </g>
      );
  }
}

/** Фирменная векторная иллюстрация товара — никогда не «бьётся», весит ~2 КБ. */
export function ProductArt({ art, color, view = "front", className, title }: Props) {
  const uid = useId().replace(/:/g, "");
  const hex = COLORS.find((c) => c.id === color)?.hex ?? "#5c634e";
  const isLight = color === "white" || color === "sand";
  const dark = isLight ? shade(hex, -0.45) : shade(hex, -0.45);
  const light = isLight ? "#ffffff" : shade(hex, 0.9);
  const viewBox = view === "detail" ? "50 50 100 125" : view === "model" ? "-30 -40 260 300" : "0 0 200 250";

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={title} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`sheen-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
        <pattern id={`weave-${uid}`} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4 L4 0" stroke="#000" strokeOpacity="0.12" strokeWidth="0.6" />
        </pattern>
        <filter id={`drop-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0d0f0e" floodOpacity="0.28" />
        </filter>
        <mask id={`m-${uid}`}>
          <g fill="#fff" stroke="#fff">
            <Garment art={art} fill="#fff" dark="#fff" light="#fff" />
          </g>
        </mask>
      </defs>

      {view === "model" && (
        <g fill="#2b302c" opacity="0.9">
          <circle cx="100" cy="-2" r="24" />
          <rect x="90" y="18" width="20" height="20" rx="6" />
          {["cargo", "jeans", "chino"].includes(art) ? (
            <path d="M56 -2 Q100 -18 144 -2 L150 30 L50 30 Z" transform="translate(0 0)" />
          ) : (
            <path d="M68 226 L132 226 L136 258 L104 258 L100 236 L96 258 L64 258 Z" />
          )}
        </g>
      )}

      <g filter={`url(#drop-${uid})`}>
        <Garment art={art} fill={hex} dark={dark} light={light} />
      </g>
      <g mask={`url(#m-${uid})`} pointerEvents="none">
        <rect x="-50" y="-50" width="320" height="360" fill={`url(#weave-${uid})`} opacity={view === "detail" ? 1 : 0.5} />
        <rect x="-50" y="-50" width="320" height="360" fill={`url(#sheen-${uid})`} />
      </g>
    </svg>
  );
}
