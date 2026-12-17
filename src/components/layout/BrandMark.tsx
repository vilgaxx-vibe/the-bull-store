import Image from "next/image";

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <span className="relative inline-block shrink-0 overflow-hidden rounded-full ring-1 ring-white/15 shadow-[0_4px_14px_-4px_rgb(35_79_60/0.8)]" style={{ width: size, height: size }}>
      <Image src="/bull-logo.jpg" alt="" width={size * 2} height={size * 2} className="size-full scale-[1.18] object-cover" priority />
    </span>
  );
}
