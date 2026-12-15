import { motion, useDragControls, useReducedMotion } from "motion/react";
import { useRef, type CSSProperties, type Ref } from "react";
import { Icon } from "@/components/ui/icon";
import type { PlayableTrack } from "@/lib/music-data";
import { Cover } from "./cover";
import { ArtistLink } from "./artist-link";
import { formatTime, type useTrackPlayer } from "./use-track-player";
import styles from "./guest-app.module.css";

type PlayerControls = {
  track: PlayableTrack;
  player: ReturnType<typeof useTrackPlayer>;
  toggleRef: Ref<HTMLButtonElement>;
};

function PlayerTrack({ track, error }: { track: PlayableTrack; error: boolean }) {
  return (
    <>
      <Cover tone={track.cover} compact src={track.artworkSrc} />
      <span className={styles.playerTrackText}>
        <strong>{track.title}</strong>
        <small>{error ? "Трек не загрузился" : <ArtistLink name={track.artist} />}</small>
      </span>
    </>
  );
}

function TrackPosition({ player, compact = false }: { player: PlayerControls["player"]; compact?: boolean }) {
  const { elapsed, duration, seek } = player;
  const position = Math.min(elapsed, duration);
  return (
    <input type="range" min={0} max={duration} step={0.1} value={position} disabled={!duration}
      className={compact ? `${styles.range} ${styles.miniProgress}` : styles.range}
      style={{ "--range-fill": `${duration ? position / duration * 100 : 0}%` } as CSSProperties}
      onChange={(event) => seek(event.currentTarget.valueAsNumber)} aria-label="Позиция трека"
      aria-valuetext={`${formatTime(position)} из ${formatTime(duration)}`} />
  );
}

export function MiniPlayer({ track, player, toggleRef, onNext, onExpand }: PlayerControls & { onNext: () => void; onExpand: () => void }) {
  return (
    <section className={styles.miniPlayer} aria-label="Компактный плеер">
      <PlayerTrack track={track} error={player.error} />
      <button type="button" aria-label={player.playing ? "Пауза" : "Воспроизвести"} onClick={() => player.toggle(track)}>
        <Icon name={player.playing ? "pause" : "play"} size={17} />
      </button>
      <button type="button" aria-label="Следующий трек" onClick={onNext}>
        <Icon name="next" size={16} />
      </button>
      <button type="button" ref={toggleRef} aria-label="Развернуть плеер" onClick={onExpand}>
        <Icon name="chevronUp" size={17} />
      </button>
      <TrackPosition player={player} compact />
    </section>
  );
}

export function PlayerPanel({ track, player, toggleRef, liked, onLike, onChangeTrack, onCollapse }: PlayerControls & {
  liked: boolean;
  onLike: () => void;
  onChangeTrack: (offset: number) => void;
  onCollapse: () => void;
}) {
  const dragControls = useDragControls();
  const dragged = useRef(false);
  const reducedMotion = useReducedMotion();

  return (
    <motion.section className={styles.player} aria-label="Музыкальный плеер"
      drag="y" dragListener={false} dragControls={dragControls}
      dragConstraints={{ top: 0, bottom: 86 }} dragElastic={0} dragMomentum={false} dragSnapToOrigin
      onDragStart={() => { dragged.current = true; }}
      onDragEnd={(_, { offset }) => { if (offset.y >= 36) onCollapse(); }}
      initial={reducedMotion ? false : { y: 12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { y: 96, opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.18 }}>
      <button type="button" className={styles.playerHandle} ref={toggleRef} aria-label="Свернуть плеер"
        title="Потяните вниз, чтобы свернуть"
        onPointerDown={(event) => {
          dragged.current = false;
          if (event.isPrimary && event.button === 0) dragControls.start(event);
        }}
        onClick={(event) => { if (!dragged.current || event.detail === 0) onCollapse(); }} />

      <div className={styles.playerTrack}>
        <PlayerTrack track={track} error={player.error} />
        <button type="button" aria-pressed={liked} aria-label="В любимых" onClick={onLike}>
          <Icon name="heart" size={17} fill={liked ? "currentColor" : "none"} />
        </button>
      </div>
      <div className={styles.playerCenter}>
        <div className={styles.playerControls}>
          <button type="button" onClick={() => onChangeTrack(-1)} aria-label="Предыдущий трек"><Icon name="back" size={16} /></button>
          <button type="button" className={styles.playerMain} onClick={() => player.toggle(track)}
            aria-label={player.playing ? "Пауза" : "Воспроизвести"}>
            <Icon name={player.playing ? "pause" : "play"} size={18} />
          </button>
          <button type="button" onClick={() => onChangeTrack(1)} aria-label="Следующий трек"><Icon name="next" size={16} /></button>
        </div>
        <div className={styles.progress}>
          <span>{formatTime(player.elapsed)}</span>
          <TrackPosition player={player} />
          <span>{track.duration}</span>
        </div>
      </div>
      <div className={styles.playerTools}>
        <Icon name="volume" size={17} />
        <input type="range" min="0" max="1" step="0.01" value={player.volume} aria-label="Громкость"
          className={styles.range} style={{ "--range-fill": `${player.volume * 100}%` } as CSSProperties}
          onChange={(event) => player.setVolume(event.currentTarget.valueAsNumber)} />
      </div>
    </motion.section>
  );
}
