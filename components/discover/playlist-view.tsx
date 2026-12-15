import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useAnimate, useIsPresent, useReducedMotion } from "motion/react";
import { BackLink } from "./back-link";
import { ArtistLink } from "./artist-link";
import { Icon } from "@/components/ui/icon";
import type { Playlist, PlayableTrack } from "@/lib/music-data";
import { updatePlaylistPreference, type PlaylistPreference } from "./playlist-preferences";
import { formatTime, type useTrackPlayer } from "./use-track-player";
import { RecordProgress } from "./record-progress";
import styles from "./playlist-view.module.css";
import artworkStyles from "./track-artwork.module.css";

const actionMotion = {
  save: { scale: [null, 1.16, 1], rotate: [null, -16, 0] },
  like: { scale: [null, 1.17, 1], y: [null, -4, 0], rotate: [null, -10, 0] },
  dislike: { scale: [null, 1.14, 1], y: [null, 4, 0], rotate: [null, 10, 0] },
};

function PlaylistActions({ id, saved, rating }: PlaylistPreference & { id: string }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();

  const animateAction = (action: keyof typeof actionMotion) => {
    if (!reduceMotion) {
      void animate(`[data-action="${action}"]`, actionMotion[action], {
        duration: 0.52,
        times: [0, 0.42, 1],
        ease: [[0.22, 0.45, 0.4, 1], [0.22, 0.61, 0.36, 1]],
      });
    }
  };

  const rate = (value: NonNullable<PlaylistPreference["rating"]>) => {
    animateAction(value);
    updatePlaylistPreference(id, (previous) => ({
      ...previous,
      rating: previous.rating === value ? null : value,
    }));
  };

  return (
    <div ref={scope} className={styles.actions} role="group" aria-label="Действия с плейлистом">
      <button type="button" className={styles.glassControl} aria-label="Сохранить плейлист" aria-pressed={saved}
        title={saved ? "Убрать из сохранённых" : "Сохранить плейлист"}
        onClick={() => {
          animateAction("save");
          updatePlaylistPreference(id, (previous) => ({ ...previous, saved: !previous.saved }));
        }}>
        <span data-action="save"><Icon name={saved ? "check" : "plus"} size={18} /></span>
      </button>
      <button type="button" className={styles.glassControl} aria-label="Нравится" aria-pressed={rating === "like"} title="Нравится"
        onClick={() => rate("like")}>
        <span data-action="like"><Icon name="thumbUp" size={17} /></span>
      </button>
      <button type="button" className={styles.glassControl} aria-label="Не нравится" aria-pressed={rating === "dislike"} title="Не нравится"
        onClick={() => rate("dislike")}>
        <span data-action="dislike"><Icon name="thumbDown" size={17} /></span>
      </button>
    </div>
  );
}

function RecordDetails({ children, restoreFocus }: {
  children: ReactNode;
  restoreFocus: (element: HTMLDivElement | null) => void;
}) {
  const isPresent = useIsPresent();

  return <div className={styles.recordDetails} inert={!isPresent} ref={restoreFocus}>{children}</div>;
}

function PlaylistRecord({ playlist, track, playing, rotation, details, restoreFocus }: {
  playlist: Playlist;
  track: PlayableTrack | null;
  playing: boolean;
  rotation: number;
  details: ReactNode;
  restoreFocus: (element: HTMLDivElement | null) => void;
}) {
  const reduceMotion = useReducedMotion();
  const artworkSrc = track?.artworkSrc ?? playlist.artworkSrc;

  return (
    <div className={styles.recordViewport}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={track?.id ?? playlist.album.id}
          className={styles.recordSlide}
          initial={reduceMotion ? false : { y: "-110%", rotate: -7 }}
          animate={reduceMotion ? { y: "0%", rotate: 0, transition: { duration: 0 } } : {
            y: [null, "0%", "-2%", "0%"],
            rotate: [null, 0, 1, 0],
            transition: {
              duration: 0.48,
              times: [0, 0.68, 0.83, 1],
              ease: [[0.5, 0.05, 0.75, 0.45], "easeOut", "easeIn"],
            },
          }}
          exit={reduceMotion ? undefined : {
            y: "110%",
            rotate: 7,
            transition: { duration: 0.3, ease: [0.5, 0.05, 0.78, 0.45] },
          }}
        >
          <div className={styles.record} aria-hidden="true" data-playing={playing} style={{ rotate: reduceMotion ? undefined : `${rotation}deg` }}>
            <div className={`${styles.label} ${artworkStyles.glass}`}>
              <Image className={styles.recordCover} src={artworkSrc} width={384} height={384} alt="" unoptimized />
              <span className={styles.spindle} />
            </div>
          </div>
          <RecordDetails restoreFocus={restoreFocus}>{details}</RecordDetails>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function RecordControls({ track, playing, canSkip, onToggle, onSkip }: {
  track: PlayableTrack | undefined;
  playing: boolean;
  canSkip: boolean;
  onToggle: (track: PlayableTrack) => void;
  onSkip: (offset: number) => void;
}) {
  if (!track) return null;

  return (
    <div className={styles.recordControls} role="group" aria-label="Управление на пластинке">
      {canSkip && (
        <button type="button" data-record-action="previous" aria-label="Предыдущий трек" onClick={() => onSkip(-1)}>
          <Icon name="back" size={16} />
        </button>
      )}
      <button type="button" data-record-action="toggle" className={styles.recordToggle} aria-label={playing ? "Пауза" : "Воспроизвести"}
        onClick={() => onToggle(track)}>
        <Icon name={playing ? "pause" : "play"} size={22} />
      </button>
      {canSkip && (
        <button type="button" data-record-action="next" aria-label="Следующий трек" onClick={() => onSkip(1)}>
          <Icon name="next" size={16} />
        </button>
      )}
    </div>
  );
}

function TrackList({ playlist, selected, playing, onSelect }: {
  playlist: Playlist;
  selected: PlayableTrack | null;
  playing: boolean;
  onSelect: (track: PlayableTrack) => void;
}) {
  return (
    <ol className={styles.trackList} aria-label="Треки плейлиста">
      {playlist.tracks.map((track, index) => {
        const active = selected?.id === track.id;
        const isPlaying = active && playing;
        return (
          <li key={track.id}>
            <div className={styles.trackRow} aria-current={active || undefined}>
              <button type="button" className={styles.trackHitArea}
                aria-label={`${isPlaying ? "Пауза" : "Воспроизвести"} — ${track.title}, ${track.artist}, ${track.duration}`}
                onClick={() => onSelect(track)} />
              <span className={styles.trackIndex} aria-hidden="true">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <Icon name={isPlaying ? "pause" : "play"} size={16} />
              </span>
              <span className={`${styles.trackCover} ${artworkStyles.glass}`}>
                <Image src={track.artworkSrc} width={384} height={384} alt="" unoptimized />
              </span>
              <span className={styles.trackName}><strong>{track.title}</strong><small><ArtistLink name={track.artist} /></small></span>
              <span className={styles.time}>{track.duration}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function PlaylistView({ playlist, preference, player, isPlayingPlaylist, onTrackSelect, onGenreSelect, onHome, relatedCards }: {
  playlist: Playlist;
  preference: PlaylistPreference;
  player: ReturnType<typeof useTrackPlayer>;
  isPlayingPlaylist: boolean;
  onTrackSelect: (track: PlayableTrack) => void;
  onGenreSelect: (genre: string) => void;
  onHome: () => void;
  relatedCards: ReactNode[];
}) {
  const selected = isPlayingPlaylist ? player.track : null;
  const playing = Boolean(selected && player.playing);
  const elapsed = selected ? player.elapsed : 0;
  const duration = selected ? player.duration : 0;

  const [preview, setPreview] = useState<{ position: number; start: number } | null>(null);
  const [rotation, setRotation] = useState(0);
  const [showRecordDetails, setShowRecordDetails] = useState(true);
  const recordFrame = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const pendingFocus = useRef<string | undefined>(undefined);

  const hideDetailsLater = useCallback(() => {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setShowRecordDetails(false), 5000);
  }, []);

  useEffect(() => {
    if (!recordFrame.current?.matches(":hover")) hideDetailsLater();
    return () => window.clearTimeout(hideTimer.current);
  }, [hideDetailsLater]);

  function revealDetails() {
    window.clearTimeout(hideTimer.current);
    setShowRecordDetails(true);
  }

  const restoreRecordFocus = useCallback((element: HTMLDivElement | null) => {
    if (!element || !pendingFocus.current) return;
    if (document.activeElement === recordFrame.current) {
      element.querySelector<HTMLElement>(`[data-record-action="${pendingFocus.current}"]`)?.focus({ preventScroll: true });
    }
    pendingFocus.current = undefined;
  }, []);
  const position = preview?.position ?? elapsed;
  const previewRotation = preview && duration ? (preview.position - preview.start) / duration * 360 : 0;

  function previewPosition(seconds: number | null) {
    setPreview((previous) => seconds === null ? null : {
      position: seconds,
      start: previous?.start ?? elapsed,
    });
  }

  function seekPosition(seconds: number) {
    if (!duration) return;
    const offset = seconds - (preview?.start ?? elapsed);
    setRotation((angle) => (angle + offset / duration * 360) % 360);
    player.seek(seconds);
  }

  function selectTrack(track: PlayableTrack) {
    if (selected?.id !== track.id) {
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && recordFrame.current?.contains(focused) && focused.matches(":focus-visible")) {
        pendingFocus.current = focused.dataset.recordAction;
        if (pendingFocus.current) recordFrame.current.focus({ preventScroll: true });
      }
      setRotation(0);
      previewPosition(null);
    }
    onTrackSelect(track);
  }

  function skipTrack(offset: number) {
    const queue = playlist.tracks;
    const index = queue.findIndex((track) => track.id === selected?.id);
    const nextIndex = index < 0
      ? (offset > 0 ? 0 : queue.length - 1)
      : (index + offset + queue.length) % queue.length;
    selectTrack(queue[nextIndex]);
  }

  return (
    <section className={styles.screen} aria-labelledby="playlist-title">
      <BackLink className={styles.homeLink} label="На главную" onBack={onHome} />
      <div className={styles.panel}>
        <div className={styles.artwork}>
          <div className={styles.recordFrame} ref={recordFrame} tabIndex={-1}
            data-details-visible={showRecordDetails}
            onPointerEnter={(event) => { if (event.pointerType !== "touch") revealDetails(); }}
            onPointerLeave={(event) => { if (event.pointerType !== "touch") hideDetailsLater(); }}
            onPointerDown={(event) => { if (event.pointerType === "touch") revealDetails(); }}
            onPointerUp={(event) => { if (event.pointerType === "touch") hideDetailsLater(); }}
            onPointerCancel={(event) => { if (event.pointerType === "touch") hideDetailsLater(); }}>
            <PlaylistRecord playlist={playlist} track={selected} playing={playing && preview === null}
              rotation={rotation + previewRotation} restoreFocus={restoreRecordFocus} details={
                <>
                  <RecordProgress elapsed={position} duration={duration} onPreview={previewPosition} onSeek={seekPosition} />
                  <RecordControls track={selected ?? playlist.tracks[0]} playing={playing} canSkip={playlist.tracks.length > 1}
                    onToggle={selectTrack} onSkip={skipTrack} />
                  {selected && (
                    <span className={styles.recordTime}>
                      <span>{formatTime(position)}</span>
                      <span className={styles.timeSeparator}> / </span>
                      <span>{selected.duration}</span>
                    </span>
                  )}
                </>
              } />
          </div>
        </div>
        <header className={styles.hero}>
          <h1 id="playlist-title" tabIndex={-1}>{playlist.album.title}</h1>
          <p className={styles.author}>Автор плейлиста: <ArtistLink name={playlist.album.artist} /></p>
          <ul className={styles.genres} aria-label="Жанры плейлиста">
            {playlist.genres.map((genre) => (
              <li key={genre}>
                <button type="button" className={styles.glassControl} onClick={() => onGenreSelect(genre)}>{genre}</button>
              </li>
            ))}
          </ul>
          <PlaylistActions id={playlist.album.id} {...preference} />
        </header>
        <section className={styles.content} aria-labelledby="playlist-tracks">
          <div className={styles.listHeading}>
            <h2 id="playlist-tracks">Треки <span>{playlist.tracks.length}</span></h2>
            <span className={styles.time}>Длительность</span>
          </div>
          <TrackList playlist={playlist} selected={selected} playing={playing} onSelect={selectTrack} />
          {selected && player.error && <p className={styles.error} role="status">Трек не загрузился. Нажми на него ещё раз.</p>}
        </section>
      </div>
      {relatedCards.length > 0 && (
        <section className={styles.related} aria-labelledby="related-playlists">
          <h2 id="related-playlists">Похожие плейлисты</h2>
          <div className={styles.relatedGrid} role="group" aria-labelledby="related-playlists" tabIndex={0}>
            {relatedCards}
          </div>
        </section>
      )}
    </section>
  );
}
