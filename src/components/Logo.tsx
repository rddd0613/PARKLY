import { cn } from "./ui";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <rect x="5" y="4" width="7" height="24" rx="3.5" />
      <path fillRule="evenodd" d="M14 4h4.5a8.5 8.5 0 0 1 0 17H14V4Zm4.5 5.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6Z" />
    </svg>
  );
}

export default function Logo({ className }: { className?: string }) {
  return (
    <span role="img" aria-label="Parkly" dir="ltr" className={cn("relative inline-block h-9 w-[52px] text-forest-700", className)}>
      <LogoMark className="absolute top-0 left-0 size-9" />
      <span
        aria-hidden="true"
        className="absolute top-6 left-[15px] font-wordmark text-[7px] leading-[9px] font-bold tracking-[0.14em] text-forest-500"
      >
        ARKLY
      </span>
    </span>
  );
}
