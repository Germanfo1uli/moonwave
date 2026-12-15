import { useMemo, useSyncExternalStore } from "react";
import { profileArtists } from "@/lib/artists";

export type ArtistPreference = { followed: boolean; hidden: boolean };
export const emptyArtistPreference: ArtistPreference = { followed: false, hidden: false };
const storageKey = "moonwave.artist-preferences.v1";
const changeEvent = "moonwave:artist-preferences";
let memory: string | undefined;

function readSnapshot() {
  try { return memory ?? localStorage.getItem(storageKey) ?? "{}"; }
  catch { return memory ?? "{}"; }
}
function parse(snapshot: string): Record<string, ArtistPreference | undefined> {
  try {
    const data: unknown = JSON.parse(snapshot);
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    const result: Record<string, ArtistPreference> = {};
    for (const { id } of profileArtists) {
      const entry = (data as Record<string, unknown>)[id];
      if (!entry || typeof entry !== "object") continue;
      result[id] = { followed: (entry as ArtistPreference).followed === true, hidden: (entry as ArtistPreference).hidden === true };
    }
    return result;
  } catch { return {}; }
}
function subscribe(listener: () => void) {
  window.addEventListener(changeEvent, listener);
  window.addEventListener("storage", listener);
  return () => { window.removeEventListener(changeEvent, listener); window.removeEventListener("storage", listener); };
}
export function updateArtistPreference(id: string, update: (previous: ArtistPreference) => ArtistPreference) {
  if (!profileArtists.some((artist) => artist.id === id)) return;
  const next = parse(readSnapshot());
  next[id] = update(next[id] ?? emptyArtistPreference);
  const snapshot = JSON.stringify(next);
  try { localStorage.setItem(storageKey, snapshot); memory = undefined; }
  catch { memory = snapshot; }
  window.dispatchEvent(new Event(changeEvent));
}
export function useArtistPreferences() {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => "{}");
  return useMemo(() => parse(snapshot), [snapshot]);
}
