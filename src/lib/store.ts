"use client";
// 7 Aralık demosu için tarayıcı içi depo. Aynı tarayıcıdaki aday ve işveren sekmeleri aynı veriyi görür
// (storage olayıyla sekmeler arası anlık senkron). Supabase’e geçişte yalnızca bu dosya değişir; ekranlar useDemo() kullanmaya devam eder.
import { useSyncExternalStore } from "react";
import { createSeedState } from "@/data/seed";
import type { DemoState } from "./types";

const KEY = "proofcv-demo-v1";
type Listener = () => void;
const listeners = new Set<Listener>();
let cache: DemoState | null = null;

function read(): DemoState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as DemoState) : null;
    cache = parsed?.schema === 1 ? parsed : createSeedState();
  } catch {
    cache = createSeedState();
  }
  return cache;
}

function write(next: DemoState) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Gizli pencere veya kota: veri bu oturumda bellekte kalır
  }
  listeners.forEach((l) => l());
}

function subscribe(l: Listener) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Bir işlemi uygula: update(s => setProfile(s, p)) */
export function update(fn: (s: DemoState) => DemoState) {
  write(fn(read()));
}

export function resetDemo() {
  write(createSeedState());
}

/** `ready` false iken sunucu/ilk render’dayız; yönlendirme kararlarını ready true olunca ver. */
export function useDemo(): { state: DemoState; ready: boolean } {
  const state = useSyncExternalStore(subscribe, read, () => null);
  return state ? { state, ready: true } : { state: SERVER_PLACEHOLDER, ready: false };
}

const SERVER_PLACEHOLDER = createSeedState();
