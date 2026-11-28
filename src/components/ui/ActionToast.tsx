"use client";

import { useI18n } from "@/i18n/I18n";
import type { MenuLookupInput } from "@/lib/assets";
import { ProductThumb } from "./ProductThumb";

export type ActionToastTone = "ok" | "info" | "warn" | "error";

export interface ActionToastItem {
  id: string;
  tone: ActionToastTone;
  message: string;
  detail?: string;
  /** Optional menu item thumbnail rendered via ProductThumb. */
  item?: MenuLookupInput;
  /** Optional undo button label (defaults to "Deshacer" / "Undo"). */
  undoLabel?: string;
  /** Optional undo callback for instant misclick recovery. */
  onUndo?: () => void;
}

export interface ActionToastProps {
  tone?: ActionToastTone;
  message: string;
  detail?: string;
  /** Optional menu item thumbnail rendered via ProductThumb. */
  item?: MenuLookupInput;
  /** Optional undo button label (defaults to "Deshacer" / "Undo"). */
  undoLabel?: string;
  /** Optional undo callback for instant misclick recovery. */
  onUndo?: () => void;
  /** Optional dismiss handler (shows a close button when provided). */
  onDismiss?: () => void;
  /** Render fixed at bottom-right as a floating banner (default: false). */
  floating?: boolean;
  className?: string;
}

export interface ActionToastStackProps {
  toasts: ActionToastItem[];
  onDismiss?: (id: string) => void;
  className?: string;
}

const TONE_STYLES: Record<
  ActionToastTone,
  { shell: string; bar: string; iconWrap: string; undoBtn: string }
> = {
  ok: {
    shell: "bg-surface border-[#B2DEC5] text-ink",
    bar: "bg-valley",
    iconWrap: "bg-valley-soft text-valley",
    undoBtn: "bg-surface-warm text-ink hover:bg-border-warm/80 border-border-warm",
  },
  info: {
    shell: "bg-surface border-[#B2D8E3] text-ink",
    bar: "bg-barra",
    iconWrap: "bg-barra-soft text-barra",
    undoBtn: "bg-surface-warm text-ink hover:bg-border-warm/80 border-border-warm",
  },
  warn: {
    shell: "bg-surface border-[#EDD097] text-ink",
    bar: "bg-warn",
    iconWrap: "bg-warn-soft text-warn",
    undoBtn: "bg-warn-soft text-[#7C4607] hover:bg-[#FCE8C2] border-[#EDD097]",
  },
  error: {
    shell: "bg-surface border-[#F2BCBC] text-ink",
    bar: "bg-locoto",
    iconWrap: "bg-locoto-soft text-locoto",
    undoBtn: "bg-locoto-soft text-[#961F1F] hover:bg-[#FAD6D6] border-[#F2BCBC]",
  },
};

function ToneIcon({ tone }: { tone: ActionToastTone }) {
  if (tone === "ok") {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="w-4 h-4"
      >
        <path d="M4.5 10.5l3.5 3.5 7.5-8" />
      </svg>
    );
  }
  if (tone === "warn") {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="w-4 h-4"
      >
        <path d="M10 3.5l7 12.5H3L10 3.5z" />
        <path d="M10 8v3.2" />
        <circle cx="10" cy="13.8" r="0.6" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (tone === "error") {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="w-4 h-4"
      >
        <circle cx="10" cy="10" r="7" />
        <path d="M12.5 7.5l-5 5M7.5 7.5l5 5" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="w-4 h-4"
    >
      <circle cx="10" cy="10" r="7" />
      <path d="M10 9v4.2" />
      <circle cx="10" cy="6.6" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ActionToast({
  tone = "ok",
  message,
  detail,
  item,
  undoLabel,
  onUndo,
  onDismiss,
  floating = false,
  className = "",
}: ActionToastProps) {
  const { t } = useI18n();
  const styles = TONE_STYLES[tone];
  const isUrgent = tone === "error" || tone === "warn";

  const card = (
    <div
      role={isUrgent ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={`relative overflow-hidden flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 shadow-lg shadow-ink/10 animate-ticket-in ${styles.shell} ${className}`}
    >
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${styles.bar}`} />

      {item !== undefined && item !== null ? (
        <ProductThumb item={item} size="xs" className="ml-1" />
      ) : (
        <span
          className={`ml-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl ${styles.iconWrap}`}
        >
          <ToneIcon tone={tone} />
        </span>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-snug text-ink">{message}</p>
        {detail && <p className="text-xs text-ink-muted leading-snug mt-0.5">{detail}</p>}
      </div>

      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className={`shrink-0 min-h-8 rounded-xl border px-2.5 py-1 text-xs font-bold transition active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${styles.undoBtn}`}
        >
          {undoLabel ?? t("ui.deshacer")}
        </button>
      )}

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t("ui.cerrar")}
          className="shrink-0 grid h-7 w-7 place-items-center rounded-lg text-ink-muted hover:bg-surface-warm hover:text-ink transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            aria-hidden="true"
            className="w-3.5 h-3.5"
          >
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      )}
    </div>
  );

  if (!floating) return card;

  return (
    <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[24rem] z-40 pointer-events-none">
      <div className="pointer-events-auto">{card}</div>
    </div>
  );
}

export function ActionToastStack({
  toasts,
  onDismiss,
  className = "",
}: ActionToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className={`fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[24rem] z-40 flex flex-col gap-2 pointer-events-none ${className}`}
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ActionToast
            tone={toast.tone}
            message={toast.message}
            detail={toast.detail}
            item={toast.item}
            undoLabel={toast.undoLabel}
            onUndo={toast.onUndo}
            onDismiss={onDismiss ? () => onDismiss(toast.id) : undefined}
          />
        </div>
      ))}
    </div>
  );
}
