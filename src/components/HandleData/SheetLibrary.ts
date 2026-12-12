import { useSyncExternalStore } from "react";
import { store, persistor, WARSCROLL_KEYS, RootState } from "../../store/store";
import { applyWarscrollData } from "./ImportData";

/**
 * Several warscrolls ("sheets") kept in this browser's localStorage.
 * The sheet being edited autosaves; switching sheets loads another one into the editor.
 */
export interface Sheet {
  id: string;
  updated: number;
  data: Record<string, unknown>;
}
interface Library {
  activeId: string;
  sheets: Sheet[];
}

const KEY = "wahSheets";
const listeners = new Set<() => void>();
let lib: Library | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

const snapshot = (s: RootState): Record<string, unknown> =>
  Object.fromEntries(WARSCROLL_KEYS.map((k) => [k, s[k]]));

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const sheetName = (sheet: Sheet) =>
  (sheet.data.characteristics as { warscrollName?: string } | undefined)?.warscrollName?.trim() || "Untitled";

/** A sheet nobody has started on: no name, weapons or abilities. Loading something replaces it instead of adding a sheet. */
const isBlank = (sheet: Sheet) => {
  const d = sheet.data as {
    weapons?: { meleeWeaponStats?: unknown[]; rangedWeaponStats?: unknown[] };
    abilities?: { abilities?: unknown[] };
  };
  return (
    sheetName(sheet) === "Untitled" &&
    !d.weapons?.meleeWeaponStats?.length &&
    !d.weapons?.rangedWeaponStats?.length &&
    !d.abilities?.abilities?.length
  );
};

function read(): Library | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return v && Array.isArray(v.sheets) && v.sheets.length ? v : null;
  } catch {
    return null;
  }
}

function commit(next: Library) {
  lib = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch (e) {
    console.error("Couldn't save sheets", e);
  }
  listeners.forEach((f) => f());
}

/** Writes the editor's current warscroll into the active sheet (skipped when nothing changed). */
function saveActive() {
  clearTimeout(timer);
  if (!lib) return;
  const data = snapshot(store.getState());
  const active = lib.sheets.find((s) => s.id === lib!.activeId);
  if (!active || JSON.stringify(active.data) === JSON.stringify(data)) return;
  commit({
    ...lib,
    sheets: lib.sheets.map((s) => (s.id === active.id ? { ...s, data, updated: Date.now() } : s)),
  });
}

function start() {
  if (lib) return;
  const saved = read();
  if (saved) {
    lib = saved.sheets.some((s) => s.id === saved.activeId) ? saved : { ...saved, activeId: saved.sheets[0].id };
  } else {
    // First visit with sheets: whatever is in the editor becomes the first sheet.
    const id = newId();
    commit({ activeId: id, sheets: [{ id, updated: Date.now(), data: snapshot(store.getState()) }] });
  }
  store.subscribe(() => {
    clearTimeout(timer);
    timer = setTimeout(saveActive, 400);
  });
  window.addEventListener("beforeunload", saveActive);
  listeners.forEach((f) => f());
}

/** Starts the library once the saved editor state has loaded. Safe to call more than once. */
export function whenSheetsReady(): Promise<void> {
  return new Promise((resolve) => {
    const go = () => {
      start();
      resolve();
    };
    if (persistor.getState().bootstrapped) return go();
    const unsubscribe = persistor.subscribe(() => {
      if (persistor.getState().bootstrapped) {
        unsubscribe();
        go();
      }
    });
  });
}

export function openSheet(id: string) {
  if (!lib || id === lib.activeId) return;
  saveActive();
  const sheet = lib.sheets.find((s) => s.id === id);
  if (!sheet) return;
  commit({ ...lib, activeId: id });
  applyWarscrollData(store.dispatch, sheet.data);
}

/** Opens `data` (or a blank warscroll) as a new sheet. A blank current sheet is reused rather than kept. */
export function newSheet(data: unknown = {}) {
  if (!lib) return;
  saveActive();
  const current = lib.sheets.find((s) => s.id === lib!.activeId);
  const id = newId();
  const sheets = current && isBlank(current) ? lib.sheets.filter((s) => s.id !== current.id) : lib.sheets;
  commit({ activeId: id, sheets: [{ id, updated: Date.now(), data: {} }, ...sheets] });
  applyWarscrollData(store.dispatch, data);
  saveActive();
}

export function duplicateSheet(id: string) {
  saveActive();
  const sheet = lib?.sheets.find((s) => s.id === id);
  if (sheet) newSheet(structuredClone(sheet.data));
}

export function deleteSheet(id: string) {
  if (!lib) return;
  const sheets = lib.sheets.filter((s) => s.id !== id);
  if (id !== lib.activeId) return commit({ ...lib, sheets });
  if (sheets.length) {
    commit({ activeId: sheets[0].id, sheets });
    applyWarscrollData(store.dispatch, sheets[0].data);
  } else {
    const nid = newId();
    commit({ activeId: nid, sheets: [{ id: nid, updated: Date.now(), data: {} }] });
    applyWarscrollData(store.dispatch, {});
    saveActive();
  }
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

/** The sheet list for React; null until the library has started. */
export const useSheets = () => useSyncExternalStore(subscribe, () => lib);
