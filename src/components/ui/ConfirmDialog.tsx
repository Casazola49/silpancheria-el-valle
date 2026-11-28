"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { useI18n } from "@/i18n/I18n";

export type ConfirmDialogTone = "primary" | "danger";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Visual emphasis for confirm button: "primary" (terracotta) or "danger" (locoto crimson). */
  tone?: ConfirmDialogTone;
  /** Disable actions while an async confirmation is running. */
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** Optional additional body details inside the modal. */
  children?: ReactNode;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = "primary",
  busy = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  const { t } = useI18n();
  const titleId = useId();
  const descId = useId();
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const confirmBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const target = tone === "danger" ? cancelBtnRef.current : confirmBtnRef.current;
    target?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        event.preventDefault();
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocus?.focus?.();
    };
  }, [open, busy, tone, onCancel]);

  if (!open) return null;

  const isDanger = tone === "danger";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="presentation"
    >
      {/* Translucent warm espresso backdrop */}
      <div
        aria-hidden="true"
        onClick={() => {
          if (!busy) onCancel();
        }}
        className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]"
      />

      {/* Accessible modal surface */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-2xl shadow-ink/25 animate-ticket-in"
      >
        <div className={`h-1.5 w-full ${isDanger ? "bg-locoto" : "bg-terracotta"}`} />

        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
                isDanger
                  ? "bg-locoto-soft text-locoto border-[#F2BCBC]"
                  : "bg-terracotta-soft text-terracotta border-[#E8BBA9]"
              }`}
            >
              {isDanger ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5"
                >
                  <path d="M12 3.5L21 19.5H3L12 3.5z" />
                  <path d="M12 9.5v4.2" />
                  <circle cx="12" cy="16.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M9 12.5l2 2 4-4.5" />
                </svg>
              )}
            </span>

            <div className="min-w-0 flex-1">
              <h2
                id={titleId}
                className="font-display text-lg font-semibold leading-snug text-ink"
              >
                {title}
              </h2>
              {description && (
                <p id={descId} className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {description}
                </p>
              )}
            </div>
          </div>

          {children && <div className="mt-4">{children}</div>}

          <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button
              ref={cancelBtnRef}
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="min-h-10 rounded-xl border border-border-warm bg-surface-warm/70 px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-warm active:scale-[0.98] transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1"
            >
              {cancelLabel ?? t("ui.cancelar")}
            </button>
            <button
              ref={confirmBtnRef}
              type="button"
              disabled={busy}
              onClick={onConfirm}
              className={`min-h-10 rounded-xl px-4 py-2 text-sm font-bold text-white shadow-sm active:scale-[0.98] transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                isDanger
                  ? "bg-locoto hover:bg-[#A62424] focus-visible:ring-locoto"
                  : "bg-terracotta hover:bg-terracotta-dark focus-visible:ring-terracotta"
              }`}
            >
              {confirmLabel ?? t("ui.confirmar")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
