export type CoverTone = "tide" | "dawn" | "orbit" | "glass" | "deep" | "pearl";

export type Album = {
  id: string;
  title: string;
  artist: string;
  cover: CoverTone;
  meta: string;
};

export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  cover: CoverTone;
};

export type Story = {
  id: string;
  category: string;
  title: string;
  description: string;
  date: string;
  tag: string;
  tone: CoverTone;
  action: "listen" | "read" | "register";
};

export const moods = ["Для тебя", "Спокойствие", "Фокус", "После заката", "Новая музыка"];

export const albums: Album[] = [
  { id: "lunar-tide", title: "Лунный прилив", artist: "Noya", cover: "tide", meta: "Альбом · 2026" },
  { id: "after-rain", title: "Город после дождя", artist: "Mira Vale", cover: "dawn", meta: "Плейлист" },
  { id: "quiet-orbit", title: "Тихая орбита", artist: "Serein", cover: "orbit", meta: "Мини-альбом · 2026" },
  { id: "blue-room", title: "Blue Room", artist: "Kaito", cover: "glass", meta: "Альбом · 2025" },
  { id: "inner-sea", title: "Море внутри", artist: "Лея", cover: "deep", meta: "Плейлист" },
  { id: "first-light", title: "До первого света", artist: "Northline", cover: "pearl", meta: "Сингл · 2026" },
];

export const tracks: Track[] = [
  { id: "slow-current", title: "Slow Current", artist: "Noya", album: "Лунный прилив", duration: "3:42", cover: "tide" },
  { id: "still-blue", title: "Still Blue", artist: "Kaito", album: "Blue Room", duration: "4:08", cover: "glass" },
  { id: "white-noise", title: "Белый шум", artist: "Лея", album: "Море внутри", duration: "3:19", cover: "deep" },
  { id: "satellite", title: "Satellite Sleep", artist: "Serein", album: "Тихая орбита", duration: "2:56", cover: "orbit" },
  { id: "rain-on-glass", title: "Rain on Glass", artist: "Mira Vale", album: "Город после дождя", duration: "3:34", cover: "dawn" },
];

export type PlayableTrack = Track & { audioSrc: string; artworkSrc: string };

export type Playlist = {
  album: Album;
  artworkSrc: string;
  genres: string[];
  tracks: PlayableTrack[];
};

const demoDurations: Record<string, string | undefined> = {
  "rain-on-glass": "0:32",
  "still-blue": "0:30",
  satellite: "0:28",
  "slow-current": "0:34",
  "white-noise": "0:31",
};

export const popularTracks: PlayableTrack[] = tracks.flatMap((track) => {
  const duration = demoDurations[track.id];
  return duration ? [{
    ...track,
    duration,
    audioSrc: `/playlist/audio/${track.id}.wav`,
    artworkSrc: `/playlist/covers/${track.id}.webp`,
  }] : [];
});

function playlistTracks(...ids: string[]): PlayableTrack[] {
  const items = ids.map((id) => popularTracks.find((track) => track.id === id));
  return items.filter((track) => track !== undefined);
}

export const newPlaylists: Playlist[] = [
  {
    album: albums[1],
    artworkSrc: "/playlist/covers/rain-on-glass.webp",
    genres: ["Эмбиент", "Даунтемпо", "Электроника"],
    tracks: playlistTracks("rain-on-glass", "still-blue", "satellite", "slow-current"),
  },
  {
    album: albums[4],
    artworkSrc: "/playlist/covers/white-noise.webp",
    genres: ["Инди-поп", "Дрим-поп", "Нео-соул"],
    tracks: playlistTracks("white-noise", "slow-current", "satellite", "rain-on-glass"),
  },
  {
    album: { id: "after-sunset", title: "После заката", artist: "Moonwave", cover: "dawn", meta: "Плейлист" },
    artworkSrc: "/playlist/covers/after-sunset.webp",
    genres: ["Даунтемпо", "Дрим-поп", "Электроника"],
    tracks: playlistTracks("satellite", "rain-on-glass", "still-blue", "slow-current"),
  },
  {
    album: { id: "soft-focus", title: "Мягкий фокус", artist: "Moonwave", cover: "glass", meta: "Плейлист" },
    artworkSrc: "/playlist/covers/soft-focus.webp",
    genres: ["Эмбиент", "Электроника", "Нео-соул"],
    tracks: playlistTracks("still-blue", "slow-current", "rain-on-glass"),
  },
  {
    album: { id: "before-dawn", title: "До рассвета", artist: "Moonwave", cover: "pearl", meta: "Плейлист" },
    artworkSrc: "/playlist/covers/before-dawn.webp",
    genres: ["Эмбиент", "Дрим-поп", "Инди-поп"],
    tracks: playlistTracks("rain-on-glass", "white-noise", "satellite", "slow-current"),
  },
  {
    album: { id: "in-orbit", title: "На орбите", artist: "Moonwave", cover: "orbit", meta: "Плейлист" },
    artworkSrc: "/playlist/covers/in-orbit.webp",
    genres: ["Электроника", "Эмбиент", "Дрим-поп"],
    tracks: playlistTracks("satellite", "still-blue", "white-noise"),
  },
];

export function getRelatedPlaylists(playlist: Playlist) {
  return newPlaylists
    .filter(({ album }) => album.id !== playlist.album.id)
    .map((candidate) => ({
      playlist: candidate,
      sharedGenres: candidate.genres.filter((genre) => playlist.genres.includes(genre)).length,
    }))
    .filter(({ sharedGenres }) => sharedGenres > 0)
    .sort((first, second) => second.sharedGenres - first.sharedGenres)
    .slice(0, 3)
    .map((match) => match.playlist);
}

export const stories: Story[] = [
  {
    id: "wave-archive",
    category: "Премьера недели",
    title: "Архив волн: как Noya записывала море в ночной электричке",
    description: "Разбираем главный релиз недели и слушаем полевую запись, с которой начался альбом «Лунный прилив».",
    date: "Сегодня, 08:40",
    tag: "История релиза",
    tone: "tide",
    action: "listen",
  },
  {
    id: "player-update",
    category: "Moonwave 2.4",
    title: "Плеер стал тише, умнее и быстрее",
    description: "Бесшовные переходы, очередь одним жестом и новый режим ночного звука.",
    date: "20 сентября",
    tag: "Обновление",
    tone: "glass",
    action: "read",
  },
  {
    id: "city-guide",
    category: "Гид",
    title: "Пять альбомов для города после дождя",
    description: "Музыка для пустых улиц, отражений в стекле и неспешной дороги домой.",
    date: "19 сентября",
    tag: "Подборка",
    tone: "dawn",
    action: "listen",
  },
  {
    id: "guest-profile",
    category: "Для слушателя",
    title: "Персональная волна собирается с первого трека",
    description: "Создай профиль, чтобы сохранить историю и получать подборки под свой ритм.",
    date: "2 минуты на старт",
    tag: "Возможности",
    tone: "orbit",
    action: "register",
  },
];

export const articles: Story[] = [
  {
    id: "silence-review",
    category: "Разбор звука",
    title: "Почему паузы иногда звучат сильнее припева",
    description: "О пространстве в аранжировке и музыке, которая не боится тишины.",
    date: "18 сентября · 6 минут",
    tag: "Обзор",
    tone: "pearl",
    action: "read",
  },
  {
    id: "night-scenes",
    category: "Сцена",
    title: "Новая электроника Новосибирска: 7 имён",
    description: "Продюсеры и музыканты, за которыми стоит следить этой осенью.",
    date: "16 сентября · 8 минут",
    tag: "Локальная сцена",
    tone: "deep",
    action: "read",
  },
  {
    id: "headphones-guide",
    category: "Практика",
    title: "Как слушать альбом целиком и не отвлекаться",
    description: "Простой ритуал, который возвращает музыке внимание и глубину.",
    date: "14 сентября · 4 минуты",
    tag: "Гид",
    tone: "glass",
    action: "read",
  },
];
