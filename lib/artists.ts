import { newPlaylists, popularTracks, type CoverTone, type Playlist } from "./music-data";

export type Artist = {
  id: string;
  name: string;
  note: string;
  tone: CoverTone;
  initials: string;
  description: string;
};

export const artists: Artist[] = [
  { id: "noya", name: "Noya", note: "нео-соул", tone: "tide", initials: "NO", description: "Мягкий нео-соул, тёплый голос и неспешный грув. Музыка Noya оставляет место для пауз, тихих мыслей и долгих вечеров." },
  { id: "mira-vale", name: "Mira Vale", note: "эмбиент", tone: "dawn", initials: "MV", description: "Звук дождя, далёкие огни и мелодии, растворяющиеся в пространстве. Mira Vale собирает музыку для прогулок без маршрута и возвращения к себе." },
  { id: "serein", name: "Serein", note: "дрим-поп", tone: "orbit", initials: "SR", description: "Воздушный дрим-поп на границе сна и реальности. Приглушённые гитары, невесомый вокал и ощущение, что время можно немного замедлить." },
  { id: "kaito", name: "Kaito", note: "электроника", tone: "glass", initials: "KA", description: "Электроника с глубоким пульсом и вниманием к деталям. Kaito соединяет прозрачные синтезаторы и мягкие ритмы, которые остаются с тобой после последней ноты." },
  { id: "leya", name: "Лея", note: "инди-поп", tone: "deep", initials: "ЛЕ", description: "Камерный инди-поп о том, что трудно сказать вслух. Близкий голос, простые слова и мелодии для моментов, когда хочется услышать себя." },
];

export const moonwave: Artist = { id: "moonwave", name: "Moonwave", note: "редакция", tone: "pearl", initials: "MW", description: "Подборки команды Moonwave: музыка для города после дождя, спокойного фокуса и времени после заката. Разные голоса, объединённые одним настроением." };
export const profileArtists = [...artists, moonwave];
export function getArtistByName(name: string) { return profileArtists.find((artist) => artist.name === name); }
export function getArtistTracks(artist: Artist) { return artist.id === "moonwave" ? popularTracks : popularTracks.filter((track) => track.artist === artist.name); }

// Artist-curated demo selections reuse the playable tracks already in the catalog.
const curatedSelections = [
  { id: "noya-selection", title: "Тихий грув", artist: "Noya", cover: "tide" as const, genres: ["Нео-соул", "Инди-поп"], ids: ["slow-current", "white-noise", "rain-on-glass"] },
  { id: "serein-selection", title: "Между сном и явью", artist: "Serein", cover: "orbit" as const, genres: ["Дрим-поп", "Эмбиент"], ids: ["satellite", "rain-on-glass", "slow-current"] },
  { id: "kaito-selection", title: "Ночная частота", artist: "Kaito", cover: "glass" as const, genres: ["Электроника", "Даунтемпо"], ids: ["still-blue", "satellite", "rain-on-glass"] },
];
const artistPlaylists: Playlist[] = curatedSelections.map(({ id, title, artist, cover, genres, ids }) => ({
  album: { id, title, artist, cover, meta: "Плейлист" },
  artworkSrc: popularTracks.find((track) => track.id === ids[0])!.artworkSrc,
  genres,
  tracks: ids.flatMap((id) => popularTracks.filter((track) => track.id === id)),
}));
export const allPlaylists = [...newPlaylists, ...artistPlaylists];
export function getArtistPlaylists(artist: Artist) { return allPlaylists.filter((playlist) => playlist.album.artist === artist.name); }
export function getFeaturingPlaylists(artist: Artist) {
  return newPlaylists.filter((playlist) => playlist.album.artist !== artist.name && playlist.tracks.some((track) => track.artist === artist.name));
}
