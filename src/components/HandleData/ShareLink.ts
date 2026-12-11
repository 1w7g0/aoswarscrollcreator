import { RootState } from "../../store/store";

/*
 * Share links.
 *  - Short: #d=<id>. The compressed warscroll is saved as a dpaste.com paste, which expires after SHARE_EXPIRY_DAYS.
 *  - Long:  #w=<data>. The compressed warscroll is the link itself. Never expires; used if dpaste is unavailable.
 * Fragments never reach GitHub Pages, so the site itself stays static.
 */

export const SHARE_EXPIRY_DAYS = 365; // dpaste.com maximum
const DPASTE = "https://dpaste.com";
const LONG = "#w=";
const SHORT = "#d=";

const toBase64Url = (bytes: Uint8Array) => {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (s: string) => {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  return Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
};

const pipe = async (bytes: Uint8Array, stream: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

/** Only the parts of the store that make up a warscroll (no UI flags). */
const pickWarscroll = (s: RootState) => ({
  faction: s.faction,
  characteristics: s.characteristics,
  battleProfile: s.battleProfile,
  weapons: s.weapons,
  abilities: s.abilities,
  loadout: s.loadout,
  keywords: s.keywords,
});

const encode = async (state: RootState) =>
  toBase64Url(
    await pipe(new TextEncoder().encode(JSON.stringify(pickWarscroll(state))), new CompressionStream("deflate-raw"))
  );

const decode = async (code: string) =>
  JSON.parse(new TextDecoder().decode(await pipe(fromBase64Url(code.trim()), new DecompressionStream("deflate-raw"))));

const siteUrl = () => `${location.origin}${import.meta.env.BASE_URL}`;

export interface ShareResult {
  url: string;
  /** null for long links, which never expire */
  expires: Date | null;
}

/** Short link via dpaste.com; falls back to a long self-contained link if that fails. */
export async function createShareLink(state: RootState): Promise<ShareResult> {
  const code = await encode(state);
  try {
    const body = new URLSearchParams({
      content: code,
      syntax: "text",
      title: `AoS warscroll: ${state.characteristics.warscrollName || "Unnamed"}`,
      expiry_days: String(SHARE_EXPIRY_DAYS),
    });
    const res = await fetch(`${DPASTE}/api/v2/`, { method: "POST", body });
    if (!res.ok) throw new Error(`dpaste ${res.status}`);
    const id = (await res.text()).trim().split("/").pop();
    if (!id || !/^[A-Za-z0-9]+$/.test(id)) throw new Error("dpaste returned no id");
    return { url: `${siteUrl()}${SHORT}${id}`, expires: new Date(Date.now() + SHARE_EXPIRY_DAYS * 86400000) };
  } catch (e) {
    console.warn("Short link failed, using a long link instead", e);
    return { url: `${siteUrl()}${LONG}${code}`, expires: null };
  }
}

// One fetch per link, even if the page asks twice (React StrictMode); dpaste allows 1 request per second.
const pending = new Map<string, Promise<unknown | null>>();

/** Returns the warscroll in the current URL, or null if there isn't one. */
export function readShareLink(): Promise<unknown | null> {
  const hash = location.hash;
  if (!pending.has(hash)) pending.set(hash, fetchShared(hash));
  return pending.get(hash)!;
}

async function fetchShared(hash: string): Promise<unknown | null> {
  if (hash.startsWith(LONG)) return decode(hash.slice(LONG.length));
  if (hash.startsWith(SHORT)) {
    const id = hash.slice(SHORT.length);
    if (!/^[A-Za-z0-9]+$/.test(id)) throw new Error("bad share id");
    const res = await fetch(`${DPASTE}/${id}.txt`);
    if (res.status === 404) throw new Error("expired");
    if (!res.ok) throw new Error(`dpaste ${res.status}`);
    return decode(await res.text());
  }
  return null;
}

export const isShareLink = () => location.hash.startsWith(LONG) || location.hash.startsWith(SHORT);

/** Drops the #... part so a refresh doesn't reload the shared copy over the user's edits. */
export const clearShareLink = () => history.replaceState(null, "", location.pathname + location.search);
