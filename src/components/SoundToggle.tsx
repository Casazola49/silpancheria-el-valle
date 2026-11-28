"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/i18n/I18n";
import { playSound, useSoundPreferences } from "@/lib/sound";

export interface SoundToggleProps {
  /** Optional language override; defaults to app i18n context ("es" | "en"). */
  lang?: "es" | "en";
  /** Show the expandable volume & sound preview popover (default: true). */
  showPopover?: boolean;
  /** Compact icon-only button for tight headers (default: false). */
  compact?: boolean;
  /** Optional extra classes for the wrapper element. */
  className?: string;
}

const COPY = {
  es: {
    mute: "Silenciar sonidos",
    unmute: "Activar sonidos",
    soundOn: "Sonido",
    soundOff: "Mudo",
    options: "Ajustes de sonido",
    panelTitle: "Audio táctil",
    statusOn: "Activo",
    statusOff: "Silenciado",
    volume: "Volumen",
    soft: "Suave",
    normal: "Normal",
    loud: "Alto",
    testSound: "Probar sonido",
    previewLabel: "Escuchar contraste",
    previewDish: "Plato",
    previewDrink: "Bebida",
    previewBell: "Campana",
  },
  en: {
    mute: "Mute sounds",
    unmute: "Enable sounds",
    soundOn: "Sound",
    soundOff: "Muted",
    options: "Sound settings",
    panelTitle: "Tactile audio",
    statusOn: "On",
    statusOff: "Muted",
    volume: "Volume",
    soft: "Soft",
    normal: "Normal",
    loud: "Loud",
    testSound: "Test sound",
    previewLabel: "Hear contrast",
    previewDish: "Dish",
    previewDrink: "Drink",
    previewBell: "Bell",
  },
} as const;

function SpeakerIcon({ enabled, volume }: { enabled: boolean; volume: number }) {
  const isMuted = !enabled || volume <= 0;
  const isLow = !isMuted && volume <= 0.45;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="w-4 h-4 shrink-0"
    >
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      {isMuted ? (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      ) : isLow ? (
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      ) : (
        <>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </>
      )}
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`w-3.5 h-3.5 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

export function SoundToggle({
  lang,
  showPopover = true,
  compact = false,
  className = "",
}: SoundToggleProps) {
  const { idioma } = useI18n();
  const resolvedLang = lang ?? idioma;
  const labels = COPY[resolvedLang] ?? COPY.es;

  const { enabled, volume, setEnabled, setVolume, setPreferences } = useSoundPreferences();
  const [open, setOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const volumeSliderId = useId();

  const isAudible = enabled && volume > 0;
  const volumePercent = Math.round(volume * 100);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleQuickToggle() {
    if (!enabled) {
      const nextVolume = volume <= 0 ? 0.65 : volume;
      setPreferences({ enabled: true, volume: nextVolume });
      playSound("filterSwitch");
    } else if (volume <= 0) {
      setPreferences({ enabled: true, volume: 0.65 });
      playSound("filterSwitch");
    } else {
      setEnabled(false);
    }
  }

  function handleVolumeChange(nextPercent: number) {
    const clamped = Math.min(1, Math.max(0, nextPercent / 100));
    setPreferences({ enabled: clamped > 0, volume: clamped });
  }

  function ensureAudibleAndPlay(
    cue: "orderConfirm" | "dishAdd" | "drinkAdd" | "kitchenNewOrder",
  ) {
    if (!enabled || volume <= 0) {
      setPreferences({ enabled: true, volume: volume > 0 ? volume : 0.65 });
    }
    playSound(cue);
  }

  const presets = [
    { label: labels.soft, value: 0.3 },
    { label: labels.normal, value: 0.65 },
    { label: labels.loud, value: 1.0 },
  ] as const;

  return (
    <div ref={rootRef} className={`relative inline-flex items-center ${className}`}>
      <div
        className={`inline-flex items-stretch rounded-lg border text-xs font-semibold transition-colors ${
          isAudible
            ? "border-amber-300 bg-amber-50/90 text-amber-900"
            : "border-stone-300 bg-white text-stone-500"
        }`}
      >
        <button
          type="button"
          onClick={handleQuickToggle}
          aria-pressed={isAudible}
          aria-label={isAudible ? labels.mute : labels.unmute}
          title={isAudible ? labels.mute : labels.unmute}
          className={`inline-flex items-center justify-center gap-1.5 min-h-9 min-w-9 px-2.5 transition-colors rounded-l-lg ${
            showPopover ? "" : "rounded-r-lg"
          } hover:bg-amber-100/70 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1`}
        >
          <SpeakerIcon enabled={enabled} volume={volume} />
          {!compact && (
            <span className="hidden sm:inline whitespace-nowrap">
              {isAudible ? labels.soundOn : labels.soundOff}
            </span>
          )}
        </button>

        {showPopover && (
          <button
            type="button"
            onClick={() => {
              const next = !open;
              setOpen(next);
              if (next && isAudible) playSound("ingredientFocus");
            }}
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-controls={popoverId}
            aria-label={labels.options}
            title={labels.options}
            className={`inline-flex items-center justify-center min-h-9 px-1.5 border-l transition-colors rounded-r-lg ${
              isAudible
                ? "border-amber-200 hover:bg-amber-100/70"
                : "border-stone-200 hover:bg-stone-100"
            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1`}
          >
            <ChevronIcon open={open} />
          </button>
        )}
      </div>

      {showPopover && open && (
        <div
          id={popoverId}
          role="dialog"
          aria-label={labels.panelTitle}
          className="absolute right-0 top-full mt-2 z-50 w-64 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-lg shadow-stone-900/10 text-stone-900"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-stone-800">{labels.panelTitle}</span>
            <button
              type="button"
              onClick={handleQuickToggle}
              aria-pressed={isAudible}
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                isAudible
                  ? "bg-amber-100 text-amber-900 hover:bg-amber-200/80"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              {isAudible ? labels.statusOn : labels.statusOff}
            </button>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-stone-600">
              <label htmlFor={volumeSliderId} className="font-medium">
                {labels.volume}
              </label>
              <span className="tabular-nums font-semibold text-stone-800">
                {isAudible ? `${volumePercent}%` : "0%"}
              </span>
            </div>
            <input
              id={volumeSliderId}
              type="range"
              min={0}
              max={100}
              step={5}
              value={isAudible ? volumePercent : 0}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              onPointerUp={() => {
                if (enabled && volume > 0) playSound("ingredientFocus");
              }}
              aria-label={labels.volume}
              aria-valuetext={`${isAudible ? volumePercent : 0}%`}
              className="mt-1.5 w-full h-2 accent-amber-600 cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            />
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {presets.map((preset) => {
                const active = isAudible && Math.abs(volume - preset.value) < 0.06;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setVolume(preset.value);
                      if (!enabled) setEnabled(true);
                      playSound("filterSwitch");
                    }}
                    className={`rounded-lg py-1 text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      active
                        ? "bg-stone-900 text-white border-stone-900"
                        : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-stone-100 space-y-2">
            <button
              type="button"
              onClick={() => ensureAudibleAndPlay("orderConfirm")}
              className="w-full min-h-9 rounded-xl bg-amber-600 text-white text-xs font-bold px-3 py-2 hover:bg-amber-700 active:scale-[0.98] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1"
            >
              {labels.testSound}
            </button>

            <div>
              <div className="text-[11px] font-medium text-stone-500 mb-1.5">
                {labels.previewLabel}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => ensureAudibleAndPlay("dishAdd")}
                  className="min-h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-xs font-medium text-stone-700 hover:border-amber-300 hover:bg-amber-50 active:scale-[0.97] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  {labels.previewDish}
                </button>
                <button
                  type="button"
                  onClick={() => ensureAudibleAndPlay("drinkAdd")}
                  className="min-h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-xs font-medium text-stone-700 hover:border-amber-300 hover:bg-amber-50 active:scale-[0.97] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  {labels.previewDrink}
                </button>
                <button
                  type="button"
                  onClick={() => ensureAudibleAndPlay("kitchenNewOrder")}
                  className="min-h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-xs font-medium text-stone-700 hover:border-amber-300 hover:bg-amber-50 active:scale-[0.97] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  {labels.previewBell}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SoundToggle;
