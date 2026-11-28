"use client";

import { useCallback, useSyncExternalStore } from "react";

export const SOUND_EVENTS = [
  "dishAdd",
  "drinkAdd",
  "itemIncrement",
  "itemDecrement",
  "itemRemove",
  "toggleDineIn",
  "toggleTakeaway",
  "ingredientFocus",
  "filterSwitch",
  "undo",
  "orderConfirm",
  "kitchenNewOrder",
  "kitchenStart",
  "kitchenReady",
  "kitchenDelivered",
  "priceUpdate",
  "aiApprove",
  "warning",
  "error",
  "resetDemo",
] as const;

export type SoundEvent = (typeof SOUND_EVENTS)[number];

export type SoundCategory = "pos" | "kitchen" | "admin" | "feedback";

export interface SoundCatalogEntry {
  event: SoundEvent;
  category: SoundCategory;
  labelEs: string;
  labelEn: string;
  descriptionEs: string;
  descriptionEn: string;
}

export interface SoundPreferences {
  readonly enabled: boolean;
  readonly volume: number;
}

export interface PlaySoundOptions {
  /** Pitch transposition in semitones (clamped to -12..+12). */
  pitchOffset?: number;
  /** Optional relative loudness multiplier (clamped to 0..1.5). */
  volumeScale?: number;
}

export interface UseSoundPreferencesResult {
  enabled: boolean;
  volume: number;
  setEnabled: (enabled: boolean) => void;
  toggle: () => void;
  setVolume: (volume: number) => void;
  setPreferences: (partial: Partial<SoundPreferences>) => void;
  play: (event: SoundEvent, options?: PlaySoundOptions) => boolean;
}

export const SOUND_STORAGE_KEY = "silpancheria:sound-prefs";

export const DEFAULT_SOUND_PREFERENCES: SoundPreferences = Object.freeze({
  enabled: true,
  volume: 0.65,
});

export const SOUND_CATALOG: Readonly<Record<SoundEvent, SoundCatalogEntry>> = Object.freeze({
  dishAdd: {
    event: "dishAdd",
    category: "pos",
    labelEs: "Plato agregado",
    labelEn: "Dish added",
    descriptionEs: "Pop cálido de marimba de madera al añadir un plato de cocina.",
    descriptionEn: "Warm wooden marimba pop when adding a kitchen dish.",
  },
  drinkAdd: {
    event: "drinkAdd",
    category: "pos",
    labelEs: "Bebida agregada",
    labelEn: "Drink added",
    descriptionEs: "Chasquido cristalino agudo para distinguir bebidas de platos al instante.",
    descriptionEn: "Bright crystal glass plink to distinguish drinks from dishes immediately.",
  },
  itemIncrement: {
    event: "itemIncrement",
    category: "pos",
    labelEs: "Sumar cantidad (+1)",
    labelEn: "Increment quantity (+1)",
    descriptionEs: "Paso ascendente breve al aumentar la cantidad de un producto.",
    descriptionEn: "Clean short ascending step when increasing an item quantity.",
  },
  itemDecrement: {
    event: "itemDecrement",
    category: "pos",
    labelEs: "Restar cantidad (−1)",
    labelEn: "Decrement quantity (−1)",
    descriptionEs: "Toque descendente suave al reducir la cantidad de un producto.",
    descriptionEn: "Softer muted descending tap when decreasing an item quantity.",
  },
  itemRemove: {
    event: "itemRemove",
    category: "pos",
    labelEs: "Quitar del pedido",
    labelEn: "Remove item",
    descriptionEs: "Pop hueco descendente al retirar un producto de la orden.",
    descriptionEn: "Gentle downward hollow pop when removing an item from the order.",
  },
  toggleDineIn: {
    event: "toggleDineIn",
    category: "pos",
    labelEs: "En mesa",
    labelEn: "Dine-in",
    descriptionEs: "Toque cálido de madera al seleccionar consumo en mesa.",
    descriptionEn: "Warm wooden tap when selecting dine-in table service.",
  },
  toggleTakeaway: {
    event: "toggleTakeaway",
    category: "pos",
    labelEs: "Para llevar",
    labelEn: "Takeaway",
    descriptionEs: "Doble clic crujiente que recuerda incluir envases desechables.",
    descriptionEn: "Crisp bag-crinkle double-click reminding that takeaway containers are included.",
  },
  ingredientFocus: {
    event: "ingredientFocus",
    category: "feedback",
    labelEs: "Enfoque de ingrediente",
    labelEn: "Ingredient focus",
    descriptionEs: "Tic táctil sutil al seleccionar o revisar un ingrediente.",
    descriptionEn: "Subtle soft UI tick when inspecting or focusing an ingredient.",
  },
  filterSwitch: {
    event: "filterSwitch",
    category: "feedback",
    labelEs: "Cambio de filtro",
    labelEn: "Filter switch",
    descriptionEs: "Clic suave al cambiar de categoría o estación Cocina/Barra.",
    descriptionEn: "Soft UI tick when switching categories or Kitchen/Bar stations.",
  },
  undo: {
    event: "undo",
    category: "pos",
    labelEs: "Deshacer",
    labelEn: "Undo",
    descriptionEs: "Doble nota rápida ascendente al revertir el último cambio.",
    descriptionEn: "Crisp quick upward-rewind double-note when undoing an action.",
  },
  orderConfirm: {
    event: "orderConfirm",
    category: "pos",
    labelEs: "Pedido confirmado",
    labelEn: "Order confirmed",
    descriptionEs: "Acorde cálido de marimba cochabambina con campanilla suave de servicio.",
    descriptionEn: "Warm triumphant Cochabambino marimba chord with a soft service chime.",
  },
  kitchenNewOrder: {
    event: "kitchenNewOrder",
    category: "kitchen",
    labelEs: "Nueva comanda",
    labelEn: "New kitchen order",
    descriptionEs: "Doble campanilla clásica de bronce para pedidos entrantes en vivo.",
    descriptionEn: "Friendly classic brass service bell double-ding for incoming realtime orders.",
  },
  kitchenStart: {
    event: "kitchenStart",
    category: "kitchen",
    labelEs: "En preparación",
    labelEn: "Start preparing",
    descriptionEs: "Doble golpe percusivo nítido al iniciar la preparación.",
    descriptionEn: "Crisp percussive double-tap when starting ticket preparation.",
  },
  kitchenReady: {
    event: "kitchenReady",
    category: "kitchen",
    labelEs: "Listo para entregar",
    labelEn: "Order ready",
    descriptionEs: "Campanilla brillante única al marcar una comanda lista.",
    descriptionEn: "Bright single service bell ding when marking an order ready.",
  },
  kitchenDelivered: {
    event: "kitchenDelivered",
    category: "kitchen",
    labelEs: "Entregado",
    labelEn: "Order delivered",
    descriptionEs: "Acorde cálido suave de cierre al completar la entrega.",
    descriptionEn: "Soft warm completion chord when an order is delivered.",
  },
  priceUpdate: {
    event: "priceUpdate",
    category: "admin",
    labelEs: "Precio actualizado",
    labelEn: "Price updated",
    descriptionEs: "Timbre limpio de caja al registrar un nuevo precio de proveedor.",
    descriptionEn: "Crisp register confirmation chime when updating a supplier price.",
  },
  aiApprove: {
    event: "aiApprove",
    category: "admin",
    labelEs: "Sugerencia IA aprobada",
    labelEn: "AI suggestion approved",
    descriptionEs: "Timbre armónico cálido al aprobar una recomendación de compra.",
    descriptionEn: "Warm harmonic confirmation chime when approving an AI purchase suggestion.",
  },
  warning: {
    event: "warning",
    category: "feedback",
    labelEs: "Advertencia",
    labelEn: "Warning",
    descriptionEs: "Doble tono grave suave ante stock bajo o alerta operativa.",
    descriptionEn: "Gentle unmistakable low double-tone for low stock or operational warnings.",
  },
  error: {
    event: "error",
    category: "feedback",
    labelEs: "Error",
    labelEn: "Error",
    descriptionEs: "Doble pulso grave contenido cuando falla una validación o acción.",
    descriptionEn: "Gentle low double-thud for validation errors or failed actions.",
  },
  resetDemo: {
    event: "resetDemo",
    category: "admin",
    labelEs: "Reiniciar demo",
    labelEn: "Reset demo",
    descriptionEs: "Tono descendente limpio al restablecer los datos de demostración.",
    descriptionEn: "Clean descending reset tone when restoring initial demo state.",
  },
});

// ---------------------------------------------------------------------------
// Preference Store (localStorage + cross-tab + hydration-safe subscription)
// ---------------------------------------------------------------------------

const listeners = new Set<() => void>();
let cachedPrefs: SoundPreferences | null = null;
let storageListenerAttached = false;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeVolume(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.round(clamp(value, 0, 1) * 100) / 100;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readStoredPreferences(): SoundPreferences {
  if (!isBrowser()) return DEFAULT_SOUND_PREFERENCES;
  try {
    const raw = window.localStorage?.getItem(SOUND_STORAGE_KEY);
    if (!raw) return DEFAULT_SOUND_PREFERENCES;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return DEFAULT_SOUND_PREFERENCES;
    const record = parsed as Record<string, unknown>;
    const enabled =
      typeof record.enabled === "boolean"
        ? record.enabled
        : DEFAULT_SOUND_PREFERENCES.enabled;
    const volume = normalizeVolume(record.volume, DEFAULT_SOUND_PREFERENCES.volume);
    return Object.freeze({ enabled, volume });
  } catch {
    return DEFAULT_SOUND_PREFERENCES;
  }
}

function writeStoredPreferences(prefs: SoundPreferences): void {
  if (!isBrowser()) return;
  try {
    window.localStorage?.setItem(
      SOUND_STORAGE_KEY,
      JSON.stringify({ enabled: prefs.enabled, volume: prefs.volume }),
    );
  } catch {
    // Ignore storage quota or private-mode security errors.
  }
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function handleStorageEvent(event: StorageEvent): void {
  if (event.key !== null && event.key !== SOUND_STORAGE_KEY) return;
  const next = readStoredPreferences();
  const prev = cachedPrefs;
  if (prev && prev.enabled === next.enabled && prev.volume === next.volume) return;
  cachedPrefs = next;
  notifyListeners();
}

function ensureStorageListener(): void {
  if (storageListenerAttached || !isBrowser()) return;
  if (typeof window.addEventListener === "function") {
    window.addEventListener("storage", handleStorageEvent);
    storageListenerAttached = true;
  }
}

function getServerSnapshot(): SoundPreferences {
  return DEFAULT_SOUND_PREFERENCES;
}

export function getSoundPreferences(): SoundPreferences {
  if (!isBrowser()) return DEFAULT_SOUND_PREFERENCES;
  if (cachedPrefs === null) {
    cachedPrefs = readStoredPreferences();
  }
  return cachedPrefs;
}

export function setSoundPreferences(partial: Partial<SoundPreferences>): SoundPreferences {
  const current = getSoundPreferences();
  const enabled = typeof partial.enabled === "boolean" ? partial.enabled : current.enabled;
  const volume =
    partial.volume !== undefined
      ? normalizeVolume(partial.volume, current.volume)
      : current.volume;

  if (enabled === current.enabled && volume === current.volume && cachedPrefs !== null) {
    return current;
  }

  const next: SoundPreferences = Object.freeze({ enabled, volume });
  cachedPrefs = next;
  writeStoredPreferences(next);
  notifyListeners();
  return next;
}

export function setSoundEnabled(enabled: boolean): SoundPreferences {
  return setSoundPreferences({ enabled });
}

export function toggleSoundEnabled(): SoundPreferences {
  const current = getSoundPreferences();
  return setSoundPreferences({ enabled: !current.enabled });
}

export function setSoundVolume(volume: number): SoundPreferences {
  return setSoundPreferences({ volume });
}

export function subscribeSoundPreferences(listener: () => void): () => void {
  ensureStorageListener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSoundPreferences(): UseSoundPreferencesResult {
  const prefs = useSyncExternalStore(
    subscribeSoundPreferences,
    getSoundPreferences,
    getServerSnapshot,
  );

  const setEnabled = useCallback((enabled: boolean) => {
    setSoundEnabled(enabled);
  }, []);

  const toggle = useCallback(() => {
    toggleSoundEnabled();
  }, []);

  const setVolume = useCallback((volume: number) => {
    setSoundVolume(volume);
  }, []);

  const setPreferences = useCallback((partial: Partial<SoundPreferences>) => {
    setSoundPreferences(partial);
  }, []);

  const play = useCallback((event: SoundEvent, options?: PlaySoundOptions) => {
    return playSound(event, options);
  }, []);

  return {
    enabled: prefs.enabled,
    volume: prefs.volume,
    setEnabled,
    toggle,
    setVolume,
    setPreferences,
    play,
  };
}

// ---------------------------------------------------------------------------
// Singleton Web Audio API Context Management
// ---------------------------------------------------------------------------

type AudioContextCtor = new () => AudioContext;

let audioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;
let cachedNoiseBufferCtx: AudioContext | null = null;

function resolveAudioContextCtor(): AudioContextCtor | null {
  if (!isBrowser()) return null;
  const win = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function getOrCreateAudioContext(): AudioContext | null {
  const Ctor = resolveAudioContextCtor();
  if (!Ctor) return null;

  if (audioCtx && audioCtx.state !== "closed") {
    return audioCtx;
  }

  try {
    audioCtx = new Ctor();
    cachedNoiseBuffer = null;
    cachedNoiseBufferCtx = null;
    return audioCtx;
  } catch {
    return null;
  }
}

/**
 * Lazily initializes and resumes the singleton AudioContext (safe to call on user gesture).
 */
export function unlockAudio(): boolean {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return false;
  if (ctx.state === "suspended" && typeof ctx.resume === "function") {
    try {
      void Promise.resolve(ctx.resume()).catch(() => {});
    } catch {
      // Ignore autoplay errors until next user gesture.
    }
  }
  return true;
}

/**
 * Resets cached AudioContext and preference cache (intended for tests or teardown).
 */
export function resetSoundEngine(): void {
  if (audioCtx && audioCtx.state !== "closed" && typeof audioCtx.close === "function") {
    try {
      void Promise.resolve(audioCtx.close()).catch(() => {});
    } catch {
      // Ignore close errors.
    }
  }
  audioCtx = null;
  cachedNoiseBuffer = null;
  cachedNoiseBufferCtx = null;
  cachedPrefs = null;
  if (storageListenerAttached && isBrowser() && typeof window.removeEventListener === "function") {
    window.removeEventListener("storage", handleStorageEvent);
    storageListenerAttached = false;
  }
}

// ---------------------------------------------------------------------------
// Pure Web Audio Synthesis Primitives
// ---------------------------------------------------------------------------

const MASTER_HEADROOM = 0.52;
const GAIN_FLOOR = 0.0001;

interface ToneSpec {
  type?: OscillatorType;
  freq: number;
  endFreq?: number;
  start?: number;
  attack?: number;
  duration: number;
  gain: number;
  filterFreq?: number;
  filterType?: BiquadFilterType;
  filterQ?: number;
}

function pitchMultiplier(pitchOffset?: number): number {
  if (typeof pitchOffset !== "number" || !Number.isFinite(pitchOffset) || pitchOffset === 0) {
    return 1;
  }
  return Math.pow(2, clamp(pitchOffset, -12, 12) / 12);
}

function scheduleTone(
  ctx: AudioContext,
  destination: AudioNode,
  now: number,
  pitchMult: number,
  spec: ToneSpec,
): void {
  const startTime = now + (spec.start ?? 0);
  const attack = Math.max(0.002, spec.attack ?? 0.005);
  const duration = Math.max(0.015, spec.duration);
  const endTime = startTime + duration;
  const peakGain = Math.max(GAIN_FLOOR * 2, spec.gain);

  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = spec.type ?? "sine";
  const startFreq = Math.max(20, spec.freq * pitchMult);
  osc.frequency.setValueAtTime(startFreq, startTime);

  if (spec.endFreq !== undefined) {
    const targetFreq = Math.max(20, spec.endFreq * pitchMult);
    if (typeof osc.frequency.exponentialRampToValueAtTime === "function") {
      osc.frequency.exponentialRampToValueAtTime(targetFreq, endTime);
    } else {
      osc.frequency.linearRampToValueAtTime(targetFreq, endTime);
    }
  }

  gainNode.gain.setValueAtTime(GAIN_FLOOR, startTime);
  gainNode.gain.linearRampToValueAtTime(peakGain, startTime + attack);
  if (typeof gainNode.gain.exponentialRampToValueAtTime === "function") {
    gainNode.gain.exponentialRampToValueAtTime(GAIN_FLOOR, endTime);
  } else {
    gainNode.gain.linearRampToValueAtTime(0, endTime);
  }

  if (spec.filterFreq !== undefined && typeof ctx.createBiquadFilter === "function") {
    const filter = ctx.createBiquadFilter();
    filter.type = spec.filterType ?? "lowpass";
    filter.frequency.setValueAtTime(
      clamp(spec.filterFreq * pitchMult, 80, 18000),
      startTime,
    );
    if (spec.filterQ !== undefined) {
      filter.Q.setValueAtTime(spec.filterQ, startTime);
    }
    osc.connect(filter);
    filter.connect(gainNode);
  } else {
    osc.connect(gainNode);
  }

  gainNode.connect(destination);
  osc.start(startTime);
  osc.stop(endTime + 0.015);
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  if (typeof ctx.createBuffer !== "function") return null;
  if (cachedNoiseBuffer && cachedNoiseBufferCtx === ctx) {
    return cachedNoiseBuffer;
  }
  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * 0.09));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const channel = buffer.getChannelData(0);
  // Deterministic crisp noise sequence (xorshift32) for consistent tactile acoustics.
  let seed = 0x51a7c0de;
  for (let i = 0; i < length; i++) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    channel[i] = ((seed >>> 0) / 0xffffffff) * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  cachedNoiseBufferCtx = ctx;
  return buffer;
}

function scheduleNoiseBurst(
  ctx: AudioContext,
  destination: AudioNode,
  now: number,
  options: {
    start?: number;
    duration: number;
    gain: number;
    filterFreq: number;
    filterQ?: number;
  },
): void {
  if (typeof ctx.createBufferSource !== "function") return;
  const buffer = getNoiseBuffer(ctx);
  if (!buffer) return;

  const startTime = now + (options.start ?? 0);
  const duration = clamp(options.duration, 0.01, 0.085);
  const endTime = startTime + duration;
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(GAIN_FLOOR, startTime);
  gainNode.gain.linearRampToValueAtTime(Math.max(GAIN_FLOOR * 2, options.gain), startTime + 0.004);
  if (typeof gainNode.gain.exponentialRampToValueAtTime === "function") {
    gainNode.gain.exponentialRampToValueAtTime(GAIN_FLOOR, endTime);
  } else {
    gainNode.gain.linearRampToValueAtTime(0, endTime);
  }

  if (typeof ctx.createBiquadFilter === "function") {
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(options.filterFreq, startTime);
    filter.Q.setValueAtTime(options.filterQ ?? 1.8, startTime);
    source.connect(filter);
    filter.connect(gainNode);
  } else {
    source.connect(gainNode);
  }

  gainNode.connect(destination);
  source.start(startTime);
  source.stop(endTime + 0.01);
}

/** Warm Cochabambino rosewood marimba bar hit (1:4 woody harmonic ratio). */
function scheduleMarimbaHit(
  ctx: AudioContext,
  destination: AudioNode,
  now: number,
  pitchMult: number,
  freq: number,
  start: number,
  gain: number,
  duration = 0.17,
): void {
  scheduleTone(ctx, destination, now, pitchMult, {
    type: "sine",
    freq,
    start,
    attack: 0.004,
    duration,
    gain,
  });
  scheduleTone(ctx, destination, now, pitchMult, {
    type: "sine",
    freq: freq * 3.98,
    start,
    attack: 0.002,
    duration: Math.min(0.042, duration * 0.28),
    gain: gain * 0.22,
  });
  scheduleTone(ctx, destination, now, pitchMult, {
    type: "triangle",
    freq: freq * 1.48,
    endFreq: freq * 0.96,
    start,
    attack: 0.002,
    duration: 0.022,
    gain: gain * 0.18,
    filterFreq: 1600,
  });
}

/** Crisp chilled-glass plink for drinks (high crystalline inharmonic partials). */
function scheduleGlassClink(
  ctx: AudioContext,
  destination: AudioNode,
  now: number,
  pitchMult: number,
  freq: number,
  start: number,
  gain: number,
  duration = 0.18,
): void {
  scheduleTone(ctx, destination, now, pitchMult, {
    type: "sine",
    freq,
    start,
    attack: 0.002,
    duration,
    gain,
  });
  scheduleTone(ctx, destination, now, pitchMult, {
    type: "sine",
    freq: freq * 2.13,
    start,
    attack: 0.002,
    duration: duration * 0.58,
    gain: gain * 0.34,
  });
  scheduleTone(ctx, destination, now, pitchMult, {
    type: "triangle",
    freq: freq * 3.38,
    start,
    attack: 0.002,
    duration: duration * 0.26,
    gain: gain * 0.14,
  });
}

/** Classic brass counter service bell strike with realistic metallic partials. */
function scheduleServiceBell(
  ctx: AudioContext,
  destination: AudioNode,
  now: number,
  pitchMult: number,
  freq: number,
  start: number,
  gain: number,
  duration = 0.48,
): void {
  scheduleTone(ctx, destination, now, pitchMult, {
    type: "sine",
    freq,
    start,
    attack: 0.002,
    duration,
    gain,
  });
  scheduleTone(ctx, destination, now, pitchMult, {
    type: "sine",
    freq: freq * 2.0,
    start,
    attack: 0.002,
    duration: duration * 0.72,
    gain: gain * 0.38,
  });
  scheduleTone(ctx, destination, now, pitchMult, {
    type: "sine",
    freq: freq * 2.756,
    start,
    attack: 0.002,
    duration: duration * 0.46,
    gain: gain * 0.24,
  });
  scheduleTone(ctx, destination, now, pitchMult, {
    type: "sine",
    freq: freq * 4.07,
    start,
    attack: 0.002,
    duration: duration * 0.24,
    gain: gain * 0.1,
  });
  scheduleTone(ctx, destination, now, pitchMult, {
    type: "triangle",
    freq: freq * 5.4,
    start,
    attack: 0.002,
    duration: 0.024,
    gain: gain * 0.12,
  });
}

// ---------------------------------------------------------------------------
// Cue Recipes
// ---------------------------------------------------------------------------

function synthesizeCue(
  ctx: AudioContext,
  master: AudioNode,
  event: SoundEvent,
  pitchMult: number,
): void {
  const now = ctx.currentTime;

  switch (event) {
    case "dishAdd": {
      // Warm woody marimba pop (F4) + subtle cozy fifth bloom (C5)
      scheduleMarimbaHit(ctx, master, now, pitchMult, 349.23, 0, 0.85, 0.16);
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 523.25,
        start: 0.018,
        attack: 0.005,
        duration: 0.095,
        gain: 0.22,
      });
      break;
    }

    case "drinkAdd": {
      // High bright glass plink (E6) + crisp ice-sparkle accent (A6)
      scheduleGlassClink(ctx, master, now, pitchMult, 1318.51, 0, 0.72, 0.17);
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 1760.0,
        start: 0.022,
        attack: 0.002,
        duration: 0.105,
        gain: 0.24,
      });
      break;
    }

    case "itemIncrement": {
      // Clean short ascending step (+1): A4 -> C#5
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 440.0,
        start: 0,
        attack: 0.003,
        duration: 0.06,
        gain: 0.48,
        filterFreq: 2400,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 554.37,
        start: 0.042,
        attack: 0.003,
        duration: 0.085,
        gain: 0.56,
      });
      break;
    }

    case "itemDecrement": {
      // Softer short descending muted tap (-1): F4 -> C#4
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 349.23,
        start: 0,
        attack: 0.004,
        duration: 0.055,
        gain: 0.36,
        filterFreq: 950,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 277.18,
        start: 0.044,
        attack: 0.004,
        duration: 0.08,
        gain: 0.32,
        filterFreq: 850,
      });
      break;
    }

    case "itemRemove": {
      // Gentle downward hollow wooden pop
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 420,
        endFreq: 175,
        start: 0,
        attack: 0.004,
        duration: 0.125,
        gain: 0.62,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 840,
        endFreq: 350,
        start: 0,
        attack: 0.003,
        duration: 0.055,
        gain: 0.18,
        filterFreq: 1400,
      });
      break;
    }

    case "toggleDineIn": {
      // Warm hardwood table knock (En mesa)
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 210,
        endFreq: 165,
        start: 0,
        attack: 0.003,
        duration: 0.085,
        gain: 0.72,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 520,
        endFreq: 380,
        start: 0,
        attack: 0.002,
        duration: 0.032,
        gain: 0.34,
        filterFreq: 1350,
      });
      break;
    }

    case "toggleTakeaway": {
      // Crisp paper-bag crinkle + distinctive upbeat two-tone double-click (Para llevar!)
      scheduleNoiseBurst(ctx, master, now, {
        start: 0,
        duration: 0.032,
        gain: 0.28,
        filterFreq: 2900,
        filterQ: 1.6,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 659.25,
        start: 0,
        attack: 0.002,
        duration: 0.048,
        gain: 0.44,
        filterFreq: 3200,
      });
      scheduleNoiseBurst(ctx, master, now, {
        start: 0.062,
        duration: 0.022,
        gain: 0.2,
        filterFreq: 3600,
        filterQ: 2.0,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 880.0,
        start: 0.062,
        attack: 0.002,
        duration: 0.072,
        gain: 0.56,
      });
      break;
    }

    case "ingredientFocus": {
      // Subtle soft UI micro-tick
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 960,
        endFreq: 840,
        start: 0,
        attack: 0.002,
        duration: 0.024,
        gain: 0.24,
      });
      break;
    }

    case "filterSwitch": {
      // Crisp soft UI toggle tick
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 620,
        endFreq: 780,
        start: 0,
        attack: 0.002,
        duration: 0.032,
        gain: 0.3,
        filterFreq: 2200,
      });
      break;
    }

    case "undo": {
      // Crisp quick upward-rewind double-note
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 392.0,
        endFreq: 493.88,
        start: 0,
        attack: 0.003,
        duration: 0.058,
        gain: 0.48,
        filterFreq: 2400,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 587.33,
        endFreq: 783.99,
        start: 0.052,
        attack: 0.003,
        duration: 0.095,
        gain: 0.54,
      });
      break;
    }

    case "orderConfirm": {
      // Warm triumphant Cochabambino marimba arpeggio (C5-E5-G5-C6) + soft service chime
      scheduleMarimbaHit(ctx, master, now, pitchMult, 523.25, 0.0, 0.68, 0.22);
      scheduleMarimbaHit(ctx, master, now, pitchMult, 659.25, 0.052, 0.68, 0.24);
      scheduleMarimbaHit(ctx, master, now, pitchMult, 783.99, 0.104, 0.72, 0.28);
      scheduleMarimbaHit(ctx, master, now, pitchMult, 1046.5, 0.156, 0.66, 0.34);
      scheduleServiceBell(ctx, master, now, pitchMult, 1567.98, 0.165, 0.24, 0.38);
      break;
    }

    case "kitchenNewOrder": {
      // Friendly classic brass service bell double-ding ("ding-ding!")
      scheduleServiceBell(ctx, master, now, pitchMult, 1046.5, 0.0, 0.68, 0.42);
      scheduleServiceBell(ctx, master, now, pitchMult, 1046.5, 0.175, 0.78, 0.56);
      break;
    }

    case "kitchenStart": {
      // Crisp percussive chef double-tap (En preparación)
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 330,
        endFreq: 225,
        start: 0,
        attack: 0.002,
        duration: 0.048,
        gain: 0.62,
        filterFreq: 1800,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 980,
        start: 0,
        attack: 0.002,
        duration: 0.018,
        gain: 0.24,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 440,
        endFreq: 310,
        start: 0.075,
        attack: 0.002,
        duration: 0.058,
        gain: 0.72,
        filterFreq: 2100,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 1240,
        start: 0.075,
        attack: 0.002,
        duration: 0.02,
        gain: 0.26,
      });
      break;
    }

    case "kitchenReady": {
      // Bright single brass service bell ding (Listo para entregar)
      scheduleServiceBell(ctx, master, now, pitchMult, 1174.66, 0.0, 0.8, 0.6);
      break;
    }

    case "kitchenDelivered": {
      // Soft warm completion chord (F major rolled triad)
      const notes = [349.23, 440.0, 523.25, 698.46];
      notes.forEach((freq, idx) => {
        scheduleTone(ctx, master, now, pitchMult, {
          type: idx % 2 === 0 ? "sine" : "triangle",
          freq,
          start: idx * 0.038,
          attack: 0.008,
          duration: 0.3 - idx * 0.02,
          gain: 0.36 - idx * 0.04,
          filterFreq: 1850,
        });
      });
      break;
    }

    case "priceUpdate": {
      // Crisp register confirmation double-chime (B5 -> E6)
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 987.77,
        start: 0,
        attack: 0.003,
        duration: 0.14,
        gain: 0.56,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 1975.53,
        start: 0,
        attack: 0.002,
        duration: 0.06,
        gain: 0.14,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 1318.51,
        start: 0.072,
        attack: 0.003,
        duration: 0.26,
        gain: 0.66,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 2637.02,
        start: 0.072,
        attack: 0.002,
        duration: 0.11,
        gain: 0.16,
      });
      break;
    }

    case "aiApprove": {
      // Warm harmonic confirmation chime (D5 -> F#5 -> A5 + D6 shimmer)
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 587.33,
        start: 0,
        attack: 0.006,
        duration: 0.22,
        gain: 0.48,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 739.99,
        start: 0.055,
        attack: 0.006,
        duration: 0.24,
        gain: 0.44,
        filterFreq: 2400,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 880.0,
        start: 0.11,
        attack: 0.006,
        duration: 0.28,
        gain: 0.52,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 1174.66,
        start: 0.145,
        attack: 0.008,
        duration: 0.34,
        gain: 0.28,
      });
      break;
    }

    case "warning": {
      // Gentle unmistakable low double-tone thud (noticeable, never harsh)
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 311.13,
        endFreq: 277.18,
        start: 0,
        attack: 0.006,
        duration: 0.11,
        gain: 0.58,
        filterFreq: 680,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "triangle",
        freq: 261.63,
        endFreq: 220.0,
        start: 0.12,
        attack: 0.006,
        duration: 0.15,
        gain: 0.62,
        filterFreq: 620,
      });
      break;
    }

    case "error": {
      // Firm muted low double-buzz/thud (heavily low-pass filtered so never grating)
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sawtooth",
        freq: 220.0,
        endFreq: 196.0,
        start: 0,
        attack: 0.006,
        duration: 0.11,
        gain: 0.46,
        filterFreq: 520,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 110.0,
        start: 0,
        attack: 0.006,
        duration: 0.11,
        gain: 0.42,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sawtooth",
        freq: 164.81,
        endFreq: 146.83,
        start: 0.125,
        attack: 0.006,
        duration: 0.17,
        gain: 0.5,
        filterFreq: 460,
      });
      scheduleTone(ctx, master, now, pitchMult, {
        type: "sine",
        freq: 82.41,
        start: 0.125,
        attack: 0.006,
        duration: 0.16,
        gain: 0.44,
      });
      break;
    }

    case "resetDemo": {
      // Clean descending 3-note cascade (G5 -> D5 -> G4)
      scheduleMarimbaHit(ctx, master, now, pitchMult, 783.99, 0.0, 0.58, 0.13);
      scheduleMarimbaHit(ctx, master, now, pitchMult, 587.33, 0.068, 0.56, 0.14);
      scheduleMarimbaHit(ctx, master, now, pitchMult, 392.0, 0.136, 0.62, 0.22);
      break;
    }
  }
}

// ---------------------------------------------------------------------------
// Public Playback API
// ---------------------------------------------------------------------------

const DRINK_CATEGORY_PATTERN =
  /\b(bebida|bebidas|barra|bar|drink|drinks|beverage|beverages|jugo|jugos|soda|sodas|gaseosa|gaseosas|refresco|refrescos|liquido|liquidos|cerveza|cafe|te|agua)\b/;

/**
 * Pure router that maps a product category, station/area, or name to `drinkAdd` vs `dishAdd`.
 */
export function resolveCategoryAddSound(category?: string | null): "drinkAdd" | "dishAdd" {
  if (!category) return "dishAdd";
  const normalized = category
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (!normalized) return "dishAdd";
  return DRINK_CATEGORY_PATTERN.test(normalized) ? "drinkAdd" : "dishAdd";
}

/**
 * Synthesizes and plays a tactile sound cue using pure Web Audio API.
 * Safe no-op on SSR, when muted, when volume is 0, or when Web Audio API is unavailable.
 * Returns `true` if the sound was scheduled, `false` otherwise.
 */
export function playSound(event: SoundEvent, options?: PlaySoundOptions): boolean {
  if (!isBrowser()) return false;
  if (!(event in SOUND_CATALOG)) return false;

  const prefs = getSoundPreferences();
  if (!prefs.enabled || prefs.volume <= 0) return false;

  const ctx = getOrCreateAudioContext();
  if (!ctx) return false;

  try {
    if (ctx.state === "suspended" && typeof ctx.resume === "function") {
      void Promise.resolve(ctx.resume()).catch(() => {});
    }

    const volumeScale =
      typeof options?.volumeScale === "number" && Number.isFinite(options.volumeScale)
        ? clamp(options.volumeScale, 0, 1.5)
        : 1;
    const masterGainValue = prefs.volume * MASTER_HEADROOM * volumeScale;
    if (masterGainValue <= 0) return false;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(masterGainValue, ctx.currentTime);
    masterGain.connect(ctx.destination);

    synthesizeCue(ctx, masterGain, event, pitchMultiplier(options?.pitchOffset));
    return true;
  } catch {
    return false;
  }
}

/**
 * Automatically plays `drinkAdd` for drinks/bar items and `dishAdd` for kitchen dishes.
 */
export function playCategoryAddSound(
  category?: string | null,
  options?: PlaySoundOptions,
): boolean {
  return playSound(resolveCategoryAddSound(category), options);
}
