import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { Link, useNavigate } from "react-router";
import { ChevronLeft } from "lucide-react";
import type { ParkingSpot } from "../types";
import { accuracyLevel } from "../lib/geo";
import { usePreferences } from "../hooks/usePreferences";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const buttonStyles: Record<ButtonVariant, string> = {
  primary: "bg-forest-700 text-ivory-50 hover:bg-forest-900",
  secondary: "bg-mint-100 text-forest-700 hover:bg-mint-200",
  ghost: "bg-transparent text-forest-700 hover:bg-mint-50",
  danger: "bg-danger-100 text-danger-600 hover:brightness-95",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  icon?: ReactNode;
  full?: boolean;
  to?: string;
};

export function buttonClass(variant: ButtonVariant = "primary", full?: boolean, className?: string) {
  return cn(
    "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-500",
    "disabled:pointer-events-none disabled:opacity-50",
    buttonStyles[variant],
    full && "w-full",
    className,
  );
}

export function Button({ variant = "primary", icon, full, to, className, children, ...props }: ButtonProps) {
  const classes = buttonClass(variant, full, className);

  if (to) {
    return (
      <Link to={to} className={classes}>
        {icon}
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...props}>
      {icon}
      {children}
    </button>
  );
}

export function IconButton({ className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "grid size-10 place-items-center rounded-full border border-ivory-200 bg-ivory-50 text-charcoal-700 shadow-card transition hover:bg-mint-50",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-ivory-200 bg-ivory-50 p-4 shadow-card", className)}>{children}</div>
  );
}

type BadgeTone = "green" | "neutral" | "warn";

const badgeStyles: Record<BadgeTone, string> = {
  green: "bg-mint-100 text-forest-700",
  neutral: "bg-ivory-200 text-charcoal-500",
  warn: "bg-amber-100 text-amber-800",
};

export function Badge({ tone = "green", className, children }: { tone?: BadgeTone; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", badgeStyles[tone], className)}>
      {children}
    </span>
  );
}

export function Chip({ active, className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
        active
          ? "border-forest-700 bg-forest-700 text-ivory-50"
          : "border-ivory-200 bg-ivory-50 text-charcoal-700 hover:border-forest-300",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-sm font-semibold text-charcoal-900">{children}</p>;
}

export function Eyebrow({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cn("text-[11px] font-bold uppercase tracking-wider text-forest-500", className)}>{children}</p>;
}

const fieldStyles =
  "w-full rounded-xl border border-ivory-200 bg-ivory-50 px-4 text-sm text-charcoal-900 placeholder:text-charcoal-300 outline-none transition focus:border-forest-500 focus:ring-2 focus:ring-mint-200";

export function TextField({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldStyles, "h-12", className)} {...props} />;
}

export function TextArea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldStyles, "min-h-24 resize-none py-3", className)} {...props} />;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full transition",
        checked ? "bg-forest-700" : "bg-ivory-200",
      )}
    >
      <span
        className={cn(
          "absolute start-1 top-1 size-5 rounded-full bg-white shadow transition-transform",
          checked && "translate-x-5 rtl:-translate-x-5",
        )}
      />
    </button>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-ivory-200 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "rounded-full px-4 py-1.5 text-xs font-semibold transition",
            value === option.value ? "bg-forest-700 text-ivory-50" : "text-charcoal-500",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function PageHeader({ title, back, right }: { title: string; back?: boolean; right?: ReactNode }) {
  const navigate = useNavigate();
  const { s } = usePreferences();

  return (
    <header className="flex items-center gap-3 px-5 pt-6 pb-4">
      {back && (
        <IconButton aria-label={s.common.back} onClick={() => navigate(-1)}>
          <ChevronLeft className="size-5 rtl:rotate-180" />
        </IconButton>
      )}
      <h1 className={cn("flex-1 text-xl font-semibold", back && "text-center")}>{title}</h1>
      {back && !right ? <span className="size-10" /> : right}
    </header>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent", className)}
    />
  );
}

const noticeStyles = {
  info: "border-mint-200 bg-mint-50 text-forest-900",
  warn: "border-amber-200 bg-amber-50 text-amber-800",
  error: "border-danger-100 bg-danger-50 text-danger-700",
};

export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: keyof typeof noticeStyles;
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-xl border p-3 text-xs leading-relaxed", noticeStyles[tone], className)}>
      {title && <p className="mb-0.5 text-sm font-semibold">{title}</p>}
      {children}
    </div>
  );
}

export function WalkIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4", className)}
      aria-hidden="true"
    >
      <path d="M12 4a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
      <path d="M7 21l3 -4" />
      <path d="M16 21l-2 -4l-3 -3l1 -6" />
      <path d="M6 12l2 -3l4 -1l3 3l3 1" />
    </svg>
  );
}

export function SpotSourceBadge({ spot }: { spot: ParkingSpot }) {
  const { s } = usePreferences();
  if (spot.source === "demo") return <Badge tone="warn">{s.common.demoLocation}</Badge>;
  if (spot.source === "manual" || spot.accuracy === null) return <Badge tone="neutral">{s.common.adjustedBadge}</Badge>;
  const level = accuracyLevel(spot.accuracy);
  return <Badge tone={level === "poor" ? "warn" : "green"}>{s.common.gpsBadge(spot.accuracy)}</Badge>;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  busy,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { s } = usePreferences();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1200] grid place-items-end bg-charcoal-900/40 p-4 sm:place-items-center" onClick={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.key === "Escape" && onCancel()}
        className="w-full max-w-sm rounded-3xl bg-ivory-50 p-5 shadow-xl"
      >
        <h2 id="confirm-title" className="text-lg font-semibold">
          {title}
        </h2>
        <p id="confirm-message" className="mt-1.5 text-sm leading-relaxed text-charcoal-500">
          {message}
        </p>
        <div className="mt-5 grid gap-2">
          <Button variant="danger" full onClick={onConfirm} disabled={busy}>
            {busy ? <Spinner /> : confirmLabel}
          </Button>
          <Button variant="ghost" full onClick={onCancel} autoFocus>
            {s.common.cancel}
          </Button>
        </div>
      </div>
    </div>
  );
}
