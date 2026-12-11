import { RootState } from "../../store/store";

/*
 * Share links: the warscroll is stored in the URL fragment (#w=...), deflate-compressed and base64url-encoded.
 * The fragment never leaves the browser, so no server is needed and GitHub Pages never sees the data.
 */

const PREFIX = "#w=";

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

export async function createShareLink(state: RootState): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(pickWarscroll(state)));
  const packed = await pipe(json, new CompressionStream("deflate-raw"));
  return `${location.origin}${import.meta.env.BASE_URL}${PREFIX}${toBase64Url(packed)}`;
}

/** Returns the warscroll in the current URL, or null if there isn't one. */
export async function readShareLink(): Promise<unknown | null> {
  if (!location.hash.startsWith(PREFIX)) return null;
  const packed = fromBase64Url(location.hash.slice(PREFIX.length));
  const json = await pipe(packed, new DecompressionStream("deflate-raw"));
  return JSON.parse(new TextDecoder().decode(json));
}

/** Drops the #w=... part so a refresh doesn't reload the shared copy over the user's edits. */
export const clearShareLink = () =>
  history.replaceState(null, "", location.pathname + location.search);
