import { useMemo, useSyncExternalStore } from "react";
import { allPlaylists } from "@/lib/artists";

export type PlaylistPreference = {
  saved: boolean;
  rating: "like" | "dislike" | null;
};

const storageKey = "moonwave.playlist-preferences.v1";
const changeEvent = "moonwave:playlist-preferences";
export const emptyPlaylistPreference: PlaylistPreference = { saved: false, rating: null };
let memory: string | undefined;

function readSnapshot() {
  try {
    return memory ?? localStorage.getItem(storageKey) ?? "{}";
  } catch {
    return memory ?? "{}";
  }
}

function subscribe(listener: () => void) {
  window.addEventListener(changeEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(changeEvent, listener);
    window.removeEventListener("storage", listener);
  };
}

function parsePreferences(snapshot: string): Record<string, PlaylistPreference | undefined> {
  try {
    const data = JSON.parse(snapshot) as Record<string, Partial<PlaylistPreference> | null> | null;
    const entries: Record<string, PlaylistPreference> = {};
    for (const { album: { id } } of allPlaylists) {
      const entry = data?.[id];
      if (!entry) continue;
      entries[id] = {
        saved: entry.saved === true,
        rating: entry.rating === "like" || entry.rating === "dislike" ? entry.rating : null,
      };
    }
    return entries;
  } catch {
    return {};
  }
}

export function updatePlaylistPreference(id: string, update: (previous: PlaylistPreference) => PlaylistPreference) {
  const preferences = parsePreferences(readSnapshot());
  preferences[id] = update(preferences[id] ?? emptyPlaylistPreference);
  const snapshot = JSON.stringify(preferences);
  try {
    localStorage.setItem(storageKey, snapshot);
    memory = undefined;
  } catch {
    memory = snapshot;
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function usePlaylistPreferences() {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => "{}");
  return useMemo(() => parsePreferences(snapshot), [snapshot]);
}
