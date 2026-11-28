import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  DEFAULT_SOUND_PREFERENCES,
  SOUND_CATALOG,
  SOUND_EVENTS,
  SOUND_STORAGE_KEY,
  getSoundPreferences,
  playCategoryAddSound,
  playSound,
  resetSoundEngine,
  resolveCategoryAddSound,
  setSoundEnabled,
  setSoundPreferences,
  setSoundVolume,
  subscribeSoundPreferences,
  toggleSoundEnabled,
  unlockAudio,
  type SoundEvent,
} from "./sound";

// ---------------------------------------------------------------------------
// Test Helpers: Mock Browser Environment & Mock Web Audio API
// ---------------------------------------------------------------------------

interface RecordedParamOp {
  method: "set" | "linear" | "exp";
  value: number;
  time: number;
}

class MockAudioParam {
  ops: RecordedParamOp[] = [];
  setValueAtTime(value: number, time: number) {
    this.ops.push({ method: "set", value, time });
  }
  linearRampToValueAtTime(value: number, time: number) {
    this.ops.push({ method: "linear", value, time });
  }
  exponentialRampToValueAtTime(value: number, time: number) {
    if (value <= 0) {
      throw new RangeError("exponentialRampToValueAtTime target must be positive");
    }
    this.ops.push({ method: "exp", value, time });
  }
}

class MockOscillatorNode {
  type: OscillatorType = "sine";
  frequency = new MockAudioParam();
  startedAt: number | null = null;
  stoppedAt: number | null = null;
  connections: unknown[] = [];
  connect(dest: unknown) {
    this.connections.push(dest);
    return dest;
  }
  start(time = 0) {
    this.startedAt = time;
  }
  stop(time = 0) {
    this.stoppedAt = time;
  }
}

class MockGainNode {
  gain = new MockAudioParam();
  connections: unknown[] = [];
  connect(dest: unknown) {
    this.connections.push(dest);
    return dest;
  }
}

class MockBiquadFilterNode {
  type: BiquadFilterType = "lowpass";
  frequency = new MockAudioParam();
  Q = new MockAudioParam();
  connections: unknown[] = [];
  connect(dest: unknown) {
    this.connections.push(dest);
    return dest;
  }
}

class MockAudioBuffer {
  length: number;
  sampleRate: number;
  private data: Float32Array;
  constructor(length: number, sampleRate: number) {
    this.length = length;
    this.sampleRate = sampleRate;
    this.data = new Float32Array(length);
  }
  getChannelData(): Float32Array {
    return this.data;
  }
}

class MockBufferSourceNode {
  buffer: MockAudioBuffer | null = null;
  startedAt: number | null = null;
  stoppedAt: number | null = null;
  connections: unknown[] = [];
  connect(dest: unknown) {
    this.connections.push(dest);
    return dest;
  }
  start(time = 0) {
    this.startedAt = time;
  }
  stop(time = 0) {
    this.stoppedAt = time;
  }
}

class MockAudioContext {
  static instances: MockAudioContext[] = [];
  static initialState: AudioContextState = "running";

  state: AudioContextState;
  currentTime = 1.25;
  sampleRate = 44100;
  destination = { kind: "destination" };

  oscillators: MockOscillatorNode[] = [];
  gains: MockGainNode[] = [];
  filters: MockBiquadFilterNode[] = [];
  bufferSources: MockBufferSourceNode[] = [];
  resumeCalls = 0;
  closeCalls = 0;

  constructor() {
    this.state = MockAudioContext.initialState;
    MockAudioContext.instances.push(this);
  }

  createOscillator() {
    const osc = new MockOscillatorNode();
    this.oscillators.push(osc);
    return osc;
  }

  createGain() {
    const gain = new MockGainNode();
    this.gains.push(gain);
    return gain;
  }

  createBiquadFilter() {
    const filter = new MockBiquadFilterNode();
    this.filters.push(filter);
    return filter;
  }

  createBuffer(_channels: number, length: number, sampleRate: number) {
    return new MockAudioBuffer(length, sampleRate);
  }

  createBufferSource() {
    const src = new MockBufferSourceNode();
    this.bufferSources.push(src);
    return src;
  }

  resume() {
    this.resumeCalls += 1;
    this.state = "running";
    return Promise.resolve();
  }

  close() {
    this.closeCalls += 1;
    this.state = "closed";
    return Promise.resolve();
  }
}

class MinimalAudioContext {
  state: AudioContextState = "running";
  currentTime = 0;
  destination = { kind: "minimal-destination" };
  oscillators: MockOscillatorNode[] = [];
  gains: MockGainNode[] = [];

  createOscillator() {
    const osc = new MockOscillatorNode();
    this.oscillators.push(osc);
    return osc;
  }
  createGain() {
    const gain = new MockGainNode();
    this.gains.push(gain);
    return gain;
  }
  resume() {
    this.state = "running";
    return Promise.resolve();
  }
}

function createMemoryStorage(options?: { throwOnAccess?: boolean }) {
  const store = new Map<string, string>();
  return {
    getItem(key: string) {
      if (options?.throwOnAccess) throw new Error("Storage disabled");
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      if (options?.throwOnAccess) throw new Error("Quota exceeded");
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
    _map: store,
  };
}

type MockWindow = {
  localStorage: ReturnType<typeof createMemoryStorage>;
  AudioContext?: unknown;
  webkitAudioContext?: unknown;
  addEventListener: (type: string, fn: (ev: StorageEvent) => void) => void;
  removeEventListener: (type: string, fn: (ev: StorageEvent) => void) => void;
  dispatchStorage: (key: string | null) => void;
};

const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");

function setMockWindow(win: MockWindow | undefined) {
  if (win === undefined) {
    Reflect.deleteProperty(globalThis, "window");
  } else {
    Object.defineProperty(globalThis, "window", {
      value: win,
      configurable: true,
      writable: true,
    });
  }
}

function installMockBrowser(options?: {
  audioContext?: unknown;
  webkitAudioContext?: unknown;
  throwStorage?: boolean;
}): MockWindow {
  const storageListeners = new Set<(ev: StorageEvent) => void>();
  const win: MockWindow = {
    localStorage: createMemoryStorage({ throwOnAccess: options?.throwStorage }),
    AudioContext: options && "audioContext" in options ? options.audioContext : MockAudioContext,
    webkitAudioContext: options?.webkitAudioContext,
    addEventListener(type, fn) {
      if (type === "storage") storageListeners.add(fn);
    },
    removeEventListener(type, fn) {
      if (type === "storage") storageListeners.delete(fn);
    },
    dispatchStorage(key) {
      for (const fn of storageListeners) {
        fn({ key } as StorageEvent);
      }
    },
  };
  setMockWindow(win);
  return win;
}

function restoreWindow() {
  resetSoundEngine();
  if (originalWindowDescriptor) {
    Object.defineProperty(globalThis, "window", originalWindowDescriptor);
  } else {
    Reflect.deleteProperty(globalThis, "window");
  }
}

beforeEach(() => {
  MockAudioContext.instances = [];
  MockAudioContext.initialState = "running";
  resetSoundEngine();
});

afterEach(() => {
  restoreWindow();
});

// ---------------------------------------------------------------------------
// 1. SSR Safety
// ---------------------------------------------------------------------------

describe("SSR safety (window undefined)", () => {
  test("returns defaults and safely no-ops without throwing when window is undefined", () => {
    setMockWindow(undefined);

    expect(getSoundPreferences()).toEqual(DEFAULT_SOUND_PREFERENCES);
    expect(playSound("dishAdd")).toBe(false);
    expect(playSound("kitchenNewOrder")).toBe(false);
    expect(playCategoryAddSound("Bebidas")).toBe(false);
    expect(unlockAudio()).toBe(false);
    expect(() => setSoundEnabled(false)).not.toThrow();
    expect(() => setSoundVolume(0.4)).not.toThrow();
    expect(() => toggleSoundEnabled()).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 2. Catalog & Event Coverage
// ---------------------------------------------------------------------------

describe("SOUND_CATALOG and SOUND_EVENTS", () => {
  const expectedEvents: SoundEvent[] = [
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
  ];

  test("contains all 20 tactile restaurant sound events with ES/EN metadata", () => {
    expect([...SOUND_EVENTS]).toEqual(expectedEvents);
    expect(Object.keys(SOUND_CATALOG).sort()).toEqual([...expectedEvents].sort());

    for (const event of expectedEvents) {
      const meta = SOUND_CATALOG[event];
      expect(meta.event).toBe(event);
      expect(meta.labelEs.length).toBeGreaterThan(2);
      expect(meta.labelEn.length).toBeGreaterThan(2);
      expect(meta.descriptionEs.length).toBeGreaterThan(8);
      expect(meta.descriptionEn.length).toBeGreaterThan(8);
      expect(["pos", "kitchen", "admin", "feedback"]).toContain(meta.category);
    }
  });
});

// ---------------------------------------------------------------------------
// 3. Category Routing (Platos vs Bebidas)
// ---------------------------------------------------------------------------

describe("Category add sound routing", () => {
  test("routes Bebidas, Barra, and drink terms to drinkAdd", () => {
    expect(resolveCategoryAddSound("Bebidas")).toBe("drinkAdd");
    expect(resolveCategoryAddSound("bebida")).toBe("drinkAdd");
    expect(resolveCategoryAddSound("Barra")).toBe("drinkAdd");
    expect(resolveCategoryAddSound("Drinks")).toBe("drinkAdd");
    expect(resolveCategoryAddSound("Jugo de Naranja Natural (400 ml)")).toBe("drinkAdd");
    expect(resolveCategoryAddSound("Soda / Gaseosa Personal (500 ml)")).toBe("drinkAdd");
    expect(resolveCategoryAddSound("  Refrescos ")).toBe("drinkAdd");
    expect(resolveCategoryAddSound("Líquidos")).toBe("drinkAdd");
  });

  test("routes Platos, Cocina, dishes, and null/empty values to dishAdd", () => {
    expect(resolveCategoryAddSound("Platos")).toBe("dishAdd");
    expect(resolveCategoryAddSound("Cocina")).toBe("dishAdd");
    expect(resolveCategoryAddSound("Silpancho Clásico Cochabambino")).toBe("dishAdd");
    expect(resolveCategoryAddSound("Trancapecho (Silpancho en Pan)")).toBe("dishAdd");
    expect(resolveCategoryAddSound(null)).toBe("dishAdd");
    expect(resolveCategoryAddSound(undefined)).toBe("dishAdd");
    expect(resolveCategoryAddSound("")).toBe("dishAdd");
  });

  test("playCategoryAddSound synthesizes distinct high glass pitch vs warm marimba pitch", () => {
    installMockBrowser();

    expect(playCategoryAddSound("Platos")).toBe(true);
    const ctx = MockAudioContext.instances[0];
    const dishFirstFreq = ctx.oscillators[0].frequency.ops[0].value;
    const countAfterDish = ctx.oscillators.length;

    expect(playCategoryAddSound("Bebidas")).toBe(true);
    const drinkFirstFreq = ctx.oscillators[countAfterDish].frequency.ops[0].value;

    // Drink plink (> 1000 Hz) must be unmistakably higher than warm dish marimba (< 500 Hz)
    expect(dishFirstFreq).toBeLessThan(500);
    expect(drinkFirstFreq).toBeGreaterThan(1000);
  });
});

// ---------------------------------------------------------------------------
// 4. Preferences Persistence & Subscriptions
// ---------------------------------------------------------------------------

describe("Preferences persistence and subscriptions", () => {
  test("defaults to enabled=true, volume=0.65 and persists updates to localStorage", () => {
    const win = installMockBrowser();
    expect(getSoundPreferences()).toEqual({ enabled: true, volume: 0.65 });

    setSoundVolume(0.4);
    expect(getSoundPreferences()).toEqual({ enabled: true, volume: 0.4 });
    expect(JSON.parse(win.localStorage.getItem(SOUND_STORAGE_KEY)!)).toEqual({
      enabled: true,
      volume: 0.4,
    });

    toggleSoundEnabled();
    expect(getSoundPreferences()).toEqual({ enabled: false, volume: 0.4 });

    // Simulate reload: reset in-memory cache while preserving localStorage
    resetSoundEngine();
    expect(getSoundPreferences()).toEqual({ enabled: false, volume: 0.4 });
  });

  test("clamps out-of-range and NaN volume safely", () => {
    installMockBrowser();
    setSoundVolume(2.5);
    expect(getSoundPreferences().volume).toBe(1);

    setSoundVolume(-0.4);
    expect(getSoundPreferences().volume).toBe(0);

    setSoundVolume(Number.NaN);
    expect(getSoundPreferences().volume).toBe(0);

    setSoundVolume(0.753);
    expect(getSoundPreferences().volume).toBe(0.75);
  });

  test("recovers gracefully from corrupt JSON or blocked localStorage", () => {
    const win = installMockBrowser();
    win.localStorage.setItem(SOUND_STORAGE_KEY, "{not-valid-json");
    expect(getSoundPreferences()).toEqual(DEFAULT_SOUND_PREFERENCES);

    resetSoundEngine();
    installMockBrowser({ throwStorage: true });
    expect(getSoundPreferences()).toEqual(DEFAULT_SOUND_PREFERENCES);
    expect(() => setSoundPreferences({ enabled: false, volume: 0.5 })).not.toThrow();
    expect(getSoundPreferences()).toEqual({ enabled: false, volume: 0.5 });
  });

  test("notifies subscribers on local changes and cross-tab storage events", () => {
    const win = installMockBrowser();
    let notifications = 0;
    const unsubscribe = subscribeSoundPreferences(() => {
      notifications += 1;
    });

    setSoundVolume(0.8);
    expect(notifications).toBe(1);

    // No-op update should not spuriously notify
    setSoundVolume(0.8);
    expect(notifications).toBe(1);

    // Cross-tab localStorage update
    win.localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify({ enabled: false, volume: 0.25 }));
    win.dispatchStorage(SOUND_STORAGE_KEY);
    expect(notifications).toBe(2);
    expect(getSoundPreferences()).toEqual({ enabled: false, volume: 0.25 });

    unsubscribe();
    setSoundEnabled(true);
    expect(notifications).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// 5. Web Audio API Synthesis & Lifecycle
// ---------------------------------------------------------------------------

describe("Web Audio API synthesis and AudioContext lifecycle", () => {
  test("plays every SoundEvent cleanly without throwing and wires nodes to destination", () => {
    installMockBrowser();

    for (const event of SOUND_EVENTS) {
      const ctxBefore = MockAudioContext.instances[0];
      const oscCountBefore = ctxBefore ? ctxBefore.oscillators.length : 0;

      const played = playSound(event);
      expect(played).toBe(true);

      const ctx = MockAudioContext.instances[0];
      expect(ctx).toBeDefined();
      expect(ctx.oscillators.length).toBeGreaterThan(oscCountBefore);

      // Every newly created oscillator must have been started, stopped, and connected
      const addedOscs = ctx.oscillators.slice(oscCountBefore);
      for (const osc of addedOscs) {
        expect(osc.startedAt).not.toBeNull();
        expect(osc.stoppedAt).not.toBeNull();
        expect(osc.stoppedAt!).toBeGreaterThan(osc.startedAt!);
        expect(osc.connections.length).toBeGreaterThan(0);
      }
    }

    // Reused a single AudioContext across all 20 events
    expect(MockAudioContext.instances.length).toBe(1);
    // Takeaway sound also synthesized filtered paper-bag noise bursts
    expect(MockAudioContext.instances[0].bufferSources.length).toBeGreaterThanOrEqual(2);
  });

  test("resumes a suspended AudioContext and recreates a closed one", () => {
    MockAudioContext.initialState = "suspended";
    installMockBrowser();

    expect(playSound("kitchenReady")).toBe(true);
    const firstCtx = MockAudioContext.instances[0];
    expect(firstCtx.resumeCalls).toBe(1);
    expect(firstCtx.state).toBe("running");

    // Simulate browser closing context
    firstCtx.state = "closed";
    expect(playSound("kitchenStart")).toBe(true);
    expect(MockAudioContext.instances.length).toBe(2);
  });

  test("respects mute and zero volume without allocating AudioContext or oscillators", () => {
    installMockBrowser();

    setSoundEnabled(false);
    expect(playSound("orderConfirm")).toBe(false);
    expect(MockAudioContext.instances.length).toBe(0);

    setSoundPreferences({ enabled: true, volume: 0 });
    expect(playSound("orderConfirm")).toBe(false);
    expect(MockAudioContext.instances.length).toBe(0);
  });

  test("falls back to webkitAudioContext and no-ops when Web Audio API is absent", () => {
    installMockBrowser({ audioContext: undefined, webkitAudioContext: MockAudioContext });
    expect(playSound("aiApprove")).toBe(true);
    expect(MockAudioContext.instances.length).toBe(1);

    resetSoundEngine();
    installMockBrowser({ audioContext: undefined, webkitAudioContext: undefined });
    expect(playSound("aiApprove")).toBe(false);
  });

  test("applies pitchOffset in semitones and scales master gain with volume", () => {
    installMockBrowser();

    setSoundVolume(0.5);
    expect(playSound("dishAdd")).toBe(true);
    const ctx = MockAudioContext.instances[0];
    const baseFreq = ctx.oscillators[0].frequency.ops[0].value;
    const halfVolMasterGain = ctx.gains[0].gain.ops[0].value;

    const oscIdxBefore = ctx.oscillators.length;
    const gainIdxBefore = ctx.gains.length;

    setSoundVolume(1.0);
    expect(playSound("dishAdd", { pitchOffset: 12 })).toBe(true);
    const octaveUpFreq = ctx.oscillators[oscIdxBefore].frequency.ops[0].value;
    const fullVolMasterGain = ctx.gains[gainIdxBefore].gain.ops[0].value;

    expect(octaveUpFreq).toBeCloseTo(baseFreq * 2, 1);
    expect(fullVolMasterGain).toBeCloseTo(halfVolMasterGain * 2, 3);
  });

  test("degrades gracefully on a minimal AudioContext without buffers or biquad filters", () => {
    installMockBrowser({ audioContext: MinimalAudioContext });

    for (const event of SOUND_EVENTS) {
      expect(playSound(event)).toBe(true);
    }
  });
});
