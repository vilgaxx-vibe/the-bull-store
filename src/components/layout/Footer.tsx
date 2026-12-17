import { MessageCircle } from "lucide-react";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
import { INSTAGRAM_URL, MANAGER_WHATSAPP } from "@/data/branches";
import { BrandMark } from "./BrandMark";

export function Footer() {
  return (
    <footer className="bg-obsidian pb-28 text-bone/60 md:pb-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 border-t border-white/10 px-4 pt-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <BrandMark size={44} />
          <div>
            <p className="font-display font-bold text-bone">THE BULL</p>
            <p className="text-sm">Мужская одежда · Бишкек</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-bone hover:bg-white/10">
            <InstagramIcon className="size-4" /> Instagram
          </a>
          <a href={`https://wa.me/${MANAGER_WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-bone hover:bg-white/10">
            <MessageCircle className="size-4" aria-hidden /> WhatsApp
          </a>
        </div>
        <p className="text-xs">© {new Date().getFullYear()} The Bull. Цены указаны в сомах (KGS).</p>
      </div>
    </footer>
  );
}
