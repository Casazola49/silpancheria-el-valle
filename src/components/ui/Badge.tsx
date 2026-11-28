import type { HTMLAttributes, ReactNode } from "react";

export type BadgeVariant =
  | "terracotta"
  | "maize"
  | "barra"
  | "ok"
  | "warn"
  | "danger"
  | "neutral";

export type BadgeSize = "sm" | "md";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Optional small indicator dot matching the badge accent. */
  dot?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  terracotta: "bg-terracotta-soft text-terracotta-dark border-[#E8BBA9]",
  maize: "bg-maize-soft text-[#8A520B] border-[#EBD09B]",
  barra: "bg-barra-soft text-[#125365] border-[#B2D8E3]",
  ok: "bg-valley-soft text-[#17613B] border-[#B2DEC5]",
  warn: "bg-warn-soft text-[#92550A] border-[#EDD097]",
  danger: "bg-locoto-soft text-[#A12323] border-[#F2BCBC]",
  neutral: "bg-surface-warm text-ink-muted border-border-warm",
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  terracotta: "bg-terracotta",
  maize: "bg-maize",
  barra: "bg-barra",
  ok: "bg-valley",
  warn: "bg-warn",
  danger: "bg-locoto",
  neutral: "bg-ink-muted",
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-[11px] leading-4 gap-1",
  md: "px-2.5 py-1 text-xs leading-4 gap-1.5",
};

export function Badge({
  variant = "neutral",
  size = "sm",
  dot = false,
  className = "",
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_CLASSES[variant]}`}
        />
      )}
      {children}
    </span>
  );
}
