"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { getRelatedPlaylists, newPlaylists, popularTracks, type CoverTone, type PlayableTrack, type Playlist } from "@/lib/music-data";
import { Icon } from "@/components/ui/icon";
import { artists, profileArtists, allPlaylists, getArtistByName, getArtistTracks, getArtistPlaylists, getFeaturingPlaylists } from "@/lib/artists";
import { ArtistLink } from "./artist-link";
import { ArtistProfile } from "./artist-profile";
import { useArtistPreferences } from "./artist-preferences";
import { Cover } from "./cover";
import { PlaylistView } from "./playlist-view";
import { emptyPlaylistPreference, usePlaylistPreferences } from "./playlist-preferences";
import { MiniPlayer, PlayerPanel } from "./player-panel";
import { useTrackPlayer } from "./use-track-player";
import styles from "./guest-app.module.css";

const SIDEBAR_MIN = 220;
const SIDEBAR_MAX = 360;
const SIDEBAR_DEFAULT = 252;

function Brand({ onHome }: { onHome: () => void }) {
  return (
    <Link className={styles.brand} href="/" aria-label="Moonwave — главная" onNavigate={(event) => { event.preventDefault(); onHome(); }}>
      <Image src="/moonwave-brand.png" width={132} height={75} alt="" loading="eager" unoptimized />
    </Link>
  );
}

function SectionHeading({ id, title }: { id: string; title: string }) {
  return <h2 id={id} className={styles.sectionHeading}>{title}</h2>;
}

type CatalogCardProps = {
  item: { title: string; artist: string; cover: CoverTone };
  artworkSrc?: string;
  index: number;
  onSelect: () => void;
  playlistHref?: string;
  active?: boolean;
  playing?: boolean;
};

function CatalogCard({ item, artworkSrc, index, onSelect, playlistHref, active, playing }: CatalogCardProps) {
  const reduceMotion = useReducedMotion();
  const action = playlistHref ? "Открыть плейлист" : playing ? "Поставить на паузу" : "Воспроизвести";
  const artwork = (
    <>
      {playlistHref ? (
        <span className={styles.sleeveCard} aria-hidden="true">
          <span className={styles.sleeveRecord} />
          <Cover tone={item.cover} src={artworkSrc} />
        </span>
      ) : <Cover tone={item.cover} src={artworkSrc} />}
      <span className={styles.playButton}><Icon name={playlistHref ? "list" : playing ? "pause" : "play"} size={18} /></span>
      {playing && <span className={styles.activeBars} aria-hidden="true"><i /><i /><i /></span>}
    </>
  );
  return (
    <motion.article
      className={`${styles.albumCard} ${active ? styles.albumCardActive : ""}`}
      initial={reduceMotion || playlistHref ? false : { opacity: 0, y: 12 }}
      whileInView={playlistHref ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.34, delay: reduceMotion ? 0 : index * 0.03 }}
    >
      {playlistHref ? (
        <Link href={playlistHref} className={`${styles.artButton} ${styles.playlistArt}`}
          aria-label={`${action} ${item.title}`} onNavigate={(event) => { event.preventDefault(); onSelect(); }}>
          {artwork}
        </Link>
      ) : (
        <button type="button" className={styles.artButton} onClick={onSelect}
          aria-label={`${action} ${item.title}`}>{artwork}</button>
      )}
      <h3>{playlistHref ? (
        <Link className={styles.playlistTitle} href={playlistHref}
          onNavigate={(event) => { event.preventDefault(); onSelect(); }}>{item.title}</Link>
      ) : item.title}</h3>
      <p><ArtistLink name={item.artist} /></p>
    </motion.article>
  );
}

export function GuestAppWithNavigation() {
  const params = useSearchParams();
  return <GuestApp playlistId={params.get("playlist")} artistId={params.get("artist")} />;
}

export default function GuestApp({ playlistId, artistId = null }: { playlistId: string | null; artistId?: string | null }) {
  const reduceMotion = useReducedMotion();
  const [query, setSearchText] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const focusGenreResults = useRef(false);
  const openArtist = profileArtists.find((artist) => artist.id === artistId);
  const openPlaylist = artistId ? undefined : allPlaylists.find(({ album }) => album.id === playlistId);
  const viewKey = artistId ? `artist:${artistId}` : openPlaylist?.album.id ?? "home";
  const previousView = useRef(viewKey);
  const artistTracks = openArtist ? getArtistTracks(openArtist) : [];
  const main = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const player = useTrackPlayer();
  const [playingQueue, setPlayingQueue] = useState<PlayableTrack[]>(popularTracks);
  const [playingPlaylist, setPlayingPlaylist] = useState<Playlist | null>(null);
  const playlistPreferences = usePlaylistPreferences();
  const artistPreferences = useArtistPreferences();
  const isRecommended = (name: string) => !artistPreferences[getArtistByName(name)?.id ?? ""]?.hidden;
  const recommendedArtists = artists.filter((artist) => !artistPreferences[artist.id]?.hidden);
  const followedArtists = profileArtists.filter((artist) => artistPreferences[artist.id]?.followed);
  const [playerCollapsed, setPlayerCollapsed] = useState(false);
  const playerToggle = useRef<HTMLButtonElement>(null);
  const miniToggle = useRef<HTMLButtonElement>(null);
  const movePlayerFocus = useRef(false);
  const [likedTracks, setLikedTracks] = useState<string[]>([]);
  const currentTrack = player.track;
  const [notice, setNotice] = useState<string | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT);
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    if (!isResizing) return;

    const resize = (event: PointerEvent) => {
      setSidebarWidth(Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, event.clientX)));
    };
    const stopResizing = () => setIsResizing(false);

    window.addEventListener("pointermove", resize);
    window.addEventListener("pointerup", stopResizing, { once: true });
    window.addEventListener("pointercancel", stopResizing, { once: true });

    return () => {
      window.removeEventListener("pointermove", resize);
      window.removeEventListener("pointerup", stopResizing);
      window.removeEventListener("pointercancel", stopResizing);
    };
  }, [isResizing]);

  useEffect(() => {
    if (!movePlayerFocus.current) return;
    movePlayerFocus.current = false;
    (playerCollapsed ? miniToggle : playerToggle).current?.focus({ preventScroll: true });
  }, [playerCollapsed]);

  const setPlayerLayout = (collapsed: boolean) => {
    movePlayerFocus.current = true;
    setPlayerCollapsed(collapsed);
  };

  const resizeSidebarWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();

    if (event.key === "Home") setSidebarWidth(SIDEBAR_MIN);
    else if (event.key === "End") setSidebarWidth(SIDEBAR_MAX);
    else setSidebarWidth((width) => Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, width + (event.key === "ArrowRight" ? 12 : -12))));
  };

  useEffect(() => {
    const viewChanged = previousView.current !== viewKey;
    if (!viewChanged && !focusGenreResults.current) return;
    const frame = requestAnimationFrame(() => {
      previousView.current = viewKey;
      const target = artistId
        ? document.getElementById("artist-title")
        : openPlaylist ? document.getElementById("playlist-title")
        : focusGenreResults.current ? document.getElementById("search-heading") : main.current;
      focusGenreResults.current = false;
      if (!artistId && !openPlaylist && ["#saved-playlists", "#my-artists"].includes(window.location.hash)) {
        document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "center" });
      } else window.scrollTo(0, 0);
      if (document.activeElement !== searchInput.current) target?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [viewKey, artistId, openPlaylist, selectedGenre]);

  const setQuery = (value: string) => {
    setSelectedGenre(null);
    setSearchText(value);
  };

  function goHome() {
    setQuery("");
    if (playlistId || artistId) window.history.pushState(null, "", "/");
    else window.scrollTo(0, 0);
  }

  const selectGenre = (genre: string) => {
    focusGenreResults.current = true;
    setSelectedGenre(genre);
    setSearchText(genre);
    window.history.pushState(null, "", "/");
  };

  const search = query.trim().toLocaleLowerCase("ru");
  const matches = (value: string) => value.toLocaleLowerCase("ru").includes(search);
  const visibleTracks = selectedGenre ? [] : search
    ? popularTracks.filter(({ title, artist, album }) => matches(`${title} ${artist} ${album}`))
    : popularTracks.filter((track) => isRecommended(track.artist));
  const visiblePlaylists = selectedGenre
    ? allPlaylists.filter(({ genres }) => genres.includes(selectedGenre))
    : search
    ? allPlaylists.filter(({ album, genres }) => matches(`${album.title} ${album.artist} ${genres.join(" ")}`))
    : newPlaylists.filter((playlist) => isRecommended(playlist.album.artist));

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2600);
  };

  function selectTrack(track: PlayableTrack, playlist: Playlist | null) {
    setPlayingQueue(playlist?.tracks ?? visibleTracks);
    if (playingPlaylist === playlist) {
      player.toggle(track);
      return;
    }
    setPlayingPlaylist(playlist);
    player.play(track);
  }

  function changeTrack(offset: number) {
    const queue = playingQueue;
    const index = queue.findIndex((track) => track.id === currentTrack?.id);
    if (index < 0 || queue.length < 2) return;
    player.play(queue[(index + offset + queue.length) % queue.length]);
  }

  const trackCards = visibleTracks.map((track, index) => (
    <CatalogCard key={track.id} item={track} artworkSrc={track.artworkSrc} index={index}
      active={currentTrack?.id === track.id} playing={currentTrack?.id === track.id && player.playing}
      onSelect={() => selectTrack(track, null)} />
  ));
  const savedPlaylists = allPlaylists.filter(({ album }) => playlistPreferences[album.id]?.saved);
  const renderPlaylistCard = (playlist: Playlist, index: number) => (
    <CatalogCard key={playlist.album.id} item={playlist.album} artworkSrc={playlist.artworkSrc} index={index}
      playlistHref={`/?playlist=${playlist.album.id}`}
      onSelect={() => window.history.pushState(null, "", `/?playlist=${playlist.album.id}`)} />
  );
  const playlistCards = visiblePlaylists.map(renderPlaylistCard);

  return (
      <div
          className={`${styles.shell} ${isResizing ? styles.resizing : ""}`}
          data-player-layout={currentTrack ? playerCollapsed ? "compact" : "full" : undefined}
          style={{ "--sidebar-base": `${sidebarWidth}px` } as CSSProperties}
      >
        <header className={styles.topbar}>
          <div className={styles.topBrand}><Brand onHome={goHome} /></div>
          <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
            <label className={styles.search} style={{ width: "100%", maxWidth: "480px" }}>
              <Icon name="search" size={18} />
              <input ref={searchInput} value={query} onChange={(event) => {
                setQuery(event.target.value);
                if (openPlaylist || artistId) window.history.pushState(null, "", "/");
              }} placeholder="Что хочешь включить?" aria-label="Поиск музыки" />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Очистить поиск">×</button>}
            </label>
          </div>
          <div className={styles.topActions} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <nav className={styles.topNav} aria-label="Дополнительная навигация">
              <button type="button" onClick={() => showNotice("Раздел о Moonwave готовится к запуску")}>О проекте</button>
            </nav>
            <span className={styles.divider} />
            <Link className={styles.signupButton} href="/auth?mode=register">Регистрация</Link>
            <Link className={styles.loginButton} href="/auth">Войти</Link>
          </div>
        </header>

        <aside className={styles.sidebar} aria-label="Боковое меню">
          <div
              className={styles.resizer}
              role="separator"
              aria-label="Изменить ширину бокового меню"
              aria-orientation="vertical"
              aria-valuemin={SIDEBAR_MIN}
              aria-valuemax={SIDEBAR_MAX}
              aria-valuenow={sidebarWidth}
              tabIndex={0}
              onPointerDown={(event) => {
                if (event.pointerType === "mouse" && event.button !== 0) return;
                event.preventDefault();
                setIsResizing(true);
              }}
              onKeyDown={resizeSidebarWithKeyboard}
          >
            <span aria-hidden="true" />
          </div>
          <div className={styles.sidebarBody}>
            <div className={styles.libraryCard}>
              <span className={styles.cardIndex}>01</span>
              <strong>Создай свою первую волну</strong>
              <p>Собери музыку под любое настроение.</p>
              <Link href="/auth">Создать плейлист</Link>
            </div>
            <div className={`${styles.libraryCard} ${styles.libraryCardAccent}`}>
              <span className={styles.cardIndex}>02</span>
              <strong>Больше музыки. Меньше шума.</strong>
              <p>Персональные подборки начнутся с первого трека.</p>
              <Link href="/auth">Настроить волну</Link>
            </div>
          </div>
          {currentTrack && playerCollapsed && (
            <MiniPlayer track={currentTrack} player={player} toggleRef={miniToggle} onNext={() => changeTrack(1)} onExpand={() => setPlayerLayout(false)} />
          )}
          <div className={styles.sidebarFooter}>
            <div className={styles.sidebarLinks}>
              <button type="button" onClick={() => showNotice("Юридическая информация появится здесь")}>Условия</button>
              <button type="button" onClick={() => showNotice("Настройки приватности появятся здесь")}>Приватность</button>
              <button type="button" onClick={() => showNotice("Поддержка Moonwave скоро откроется")}>Поддержка</button>
            </div>
            <button type="button" className={styles.language} aria-label="Язык: русский"
              onClick={() => showNotice("Выбран русский язык")}>RU</button>
          </div>
        </aside>

        <main className={styles.main} data-playlist-view={openPlaylist ? "" : undefined} ref={main} tabIndex={-1}>
          {artistId ? openArtist ? (
            <ArtistProfile key={openArtist.id} artist={openArtist} tracks={artistTracks}
              selected={currentTrack} playing={player.playing} error={player.error}
              ownCards={getArtistPlaylists(openArtist).map(renderPlaylistCard)}
              featuringCards={getFeaturingPlaylists(openArtist).map(renderPlaylistCard)}
              onSelect={(track) => { setPlayingPlaylist(null); setPlayingQueue(artistTracks); player.toggle(track); }}
              onHome={goHome} />
          ) : (
            <section className={styles.emptyState} aria-labelledby="artist-title">
              <h1 id="artist-title" tabIndex={-1}>Исполнитель не найден</h1>
              <Link href="/" onNavigate={(event) => { event.preventDefault(); goHome(); }}>Вернуться к музыке</Link>
            </section>
          ) : openPlaylist ? (
            <PlaylistView key={openPlaylist.album.id} playlist={openPlaylist}
              preference={playlistPreferences[openPlaylist.album.id] ?? emptyPlaylistPreference}
              player={player} isPlayingPlaylist={playingPlaylist === openPlaylist}
              onTrackSelect={(track) => selectTrack(track, openPlaylist)}
              onGenreSelect={selectGenre} onHome={goHome}
              relatedCards={getRelatedPlaylists(openPlaylist).filter((playlist) => isRecommended(playlist.album.artist)).map(renderPlaylistCard)} />
          ) : search ? (
            <section className={styles.contentSection} aria-labelledby="search-heading">
              <h2 id="search-heading" className={styles.sectionHeading} tabIndex={-1}>
                {selectedGenre ? `Плейлисты · ${selectedGenre}` : "Результаты поиска"}
              </h2>
              {trackCards.length || playlistCards.length ? (
                <div className={styles.searchResults}>
                  {trackCards.length > 0 && <div className={styles.albumRail}>{trackCards}</div>}
                  {playlistCards.length > 0 && (
                    <div className={styles.playlistRail} role="group" aria-label="Найденные плейлисты" tabIndex={0}>
                      {playlistCards}
                    </div>
                  )}
                </div>
              ) : <div className={styles.emptyState}>Ничего не нашли. Попробуй другой запрос.</div>}
            </section>
          ) : (
            <>
              <section className={styles.contentSection} aria-labelledby="popular-tracks">
                <SectionHeading id="popular-tracks" title="Популярные треки" />
                {trackCards.length ? <div className={styles.albumRail}>{trackCards}</div> : <p className={styles.emptyState}>Рекомендации скрыты. Исполнителей можно найти через поиск.</p>}
              </section>

              <section className={styles.contentSection} aria-labelledby="popular-artists">
                <SectionHeading id="popular-artists" title="Популярные исполнители" />
                <div className={styles.artistRail}>
                  {recommendedArtists.map((artist, index) => (
                    <motion.div key={artist.name}
                      initial={reduceMotion ? false : { opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }} transition={{ delay: reduceMotion ? 0 : index * .04 }}>
                      <Link className={styles.artistCard} href={`/?artist=${artist.id}`} aria-label={`Профиль ${artist.name}`}
                        onNavigate={(event) => { event.preventDefault(); window.history.pushState(null, "", `/?artist=${artist.id}`); }}>
                      <span className={styles.artistPortrait}>
                        <Cover tone={artist.tone} initials={artist.initials} src={`/artists/${artist.id}.webp`} />
                      </span>
                      <strong>{artist.name}</strong><small>{artist.note}</small>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </section>

              {followedArtists.length > 0 && <section id="my-artists" className={styles.contentSection} aria-labelledby="my-artists-title">
                <SectionHeading id="my-artists-title" title="Мои исполнители" />
                <div className={styles.artistRail}>
                  {followedArtists.map((artist) => <Link key={artist.id} className={styles.artistCard} href={`/?artist=${artist.id}`}
                    aria-label={`Профиль ${artist.name}`} onNavigate={(event) => { event.preventDefault(); window.history.pushState(null, "", `/?artist=${artist.id}`); }}>
                    <span className={styles.artistPortrait}><Cover tone={artist.tone} initials={artist.initials} src={artist.id === "moonwave" ? undefined : `/artists/${artist.id}.webp`} /></span>
                    <strong>{artist.name}</strong><small>{artist.note}</small>
                  </Link>)}
                </div>
              </section>}
              <section className={styles.contentSection} aria-labelledby="new-playlists">
                <SectionHeading id="new-playlists" title="Новые плейлисты" />
                <div className={styles.playlistRail} role="group" aria-labelledby="new-playlists" tabIndex={0}>
                  {playlistCards}
                </div>
              </section>
              {savedPlaylists.length > 0 && (
                <section className={styles.contentSection} aria-labelledby="saved-playlists">
                  <SectionHeading id="saved-playlists" title="Сохранённые плейлисты" />
                  <div className={styles.playlistRail} role="group" aria-labelledby="saved-playlists" tabIndex={0}>
                    {savedPlaylists.map(renderPlaylistCard)}
                  </div>
                </section>
              )}
            </>
          )}
        </main>

        <audio {...player.audioProps} />
        <AnimatePresence>
          {currentTrack && !playerCollapsed && (
            <PlayerPanel track={currentTrack} player={player} toggleRef={playerToggle}
              liked={likedTracks.includes(currentTrack.id)}
              onLike={() => setLikedTracks((ids) => ids.includes(currentTrack.id)
                ? ids.filter((id) => id !== currentTrack.id)
                : [...ids, currentTrack.id])}
              onChangeTrack={changeTrack} onCollapse={() => setPlayerLayout(true)} />
          )}
        </AnimatePresence>

        <nav className={styles.mobileNav} aria-label="Мобильная навигация">
          <button type="button" onClick={goHome}><Icon name="home" size={19} /><span>Главная</span></button>
          <button type="button" onClick={() => searchInput.current?.focus()}><Icon name="search" size={19} /><span>Поиск</span></button>
          <button type="button" onClick={() => {
            if (!savedPlaylists.length && !followedArtists.length) {
              showNotice("Медиатека доступна после входа");
              return;
            }
            setQuery("");
            const libraryId = followedArtists.length ? "my-artists" : "saved-playlists";
            if (openPlaylist || artistId) window.history.pushState(null, "", `/#${libraryId}`);
            else requestAnimationFrame(() => document.getElementById(libraryId)?.scrollIntoView({ block: "center" }));
          }}><Icon name="library" size={19} /><span>Медиатека</span></button>
        </nav>

        <AnimatePresence>{notice && <motion.div className={styles.toast} role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>{notice}<Link href="/auth">Войти</Link></motion.div>}</AnimatePresence>
      </div>
  );
}
