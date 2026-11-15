import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("size-9", className)}>
      <rect width="40" height="40" rx="12" fill="#0A5A75" />
      <path d="M20 11v18M11 20h18" stroke="#F4B63F" strokeWidth="3.8" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="Pharmafitx home">
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6" />
      <span
        className={cn(
          "font-display text-[1.3rem] font-semibold tracking-tight",
          tone === "dark" ? "text-ink" : "text-white",
        )}
      >
        Pharma<span className="text-brand">fitx</span>
      </span>
    </Link>
  );
}
