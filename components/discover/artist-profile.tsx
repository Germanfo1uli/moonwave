import Image from "next/image";
import type { ReactNode } from "react";
import { typograph } from "@/lib/typography";
import type { Artist } from "@/lib/artists";
import type { PlayableTrack } from "@/lib/music-data";
import { Icon } from "@/components/ui/icon";
import { Cover } from "./cover";
import { BackLink } from "./back-link";
import { ArtistActions } from "./artist-actions";
import styles from "./artist-profile.module.css";
import catalog from "./guest-app.module.css";
import list from "./playlist-view.module.css";

export function ArtistProfile({ artist, tracks, selected, playing, error, ownCards, featuringCards, onSelect, onHome }: {
  artist: Artist;
  tracks: PlayableTrack[];
  selected: PlayableTrack | null;
  playing: boolean;
  error: boolean;
  ownCards: ReactNode[];
  featuringCards: ReactNode[];
  onSelect: (track: PlayableTrack) => void;
  onHome: () => void;
}) {
  const active = tracks.find((track) => track.id === selected?.id);
  const listenTrack = active ?? tracks[0];
  const isPlaying = Boolean(active && playing);
  return (
    <div className={styles.profile}>
      <BackLink onBack={onHome} />
      <header className={styles.hero}>
        <div className={styles.portrait}>
          {artist.id === "moonwave"
            ? <Image src="/moonwave-brand.png" width={264} height={150} alt="" unoptimized />
            : <Image src={`/artists/${artist.id}.webp`} width={384} height={384} alt={`Портрет ${artist.name}`} loading="eager" unoptimized />}
        </div>
        <div className={styles.identity}>
          <h1 id="artist-title" tabIndex={-1}>{artist.name}</h1>
          <p className={styles.genre}>{typograph(artist.note)}</p>
          <p className={styles.description}>{typograph(artist.description)}</p>
          <div className={styles.heroActions}>
            {listenTrack && <button type="button" className={styles.listen} onClick={() => onSelect(listenTrack)}
              aria-label={`${isPlaying ? "Пауза" : "Слушать"} — ${artist.name}`}>
              <Icon name={isPlaying ? "pause" : "play"} size={18} />{isPlaying ? "Пауза" : "Слушать"}
            </button>}
            <ArtistActions artist={artist} />
          </div>
        </div>
      </header>
      <nav className={styles.sections} aria-label="Разделы профиля">
        <a href="#artist-tracks">Треки</a><a href="#artist-playlists">Плейлисты</a><a href="#artist-about">{typograph(artist.id === "moonwave" ? "О редакции" : "Об исполнителе")}</a>
      </nav>
      <section id="artist-tracks" className={styles.section} aria-labelledby="artist-tracks-title">
        <div className={styles.sectionHeader}><h2 id="artist-tracks-title">Треки</h2></div>
        {tracks.length > 0 ? <ol className={list.trackList} aria-label={`Треки ${artist.name}`}>
          {tracks.map((track, index) => {
            const current = selected?.id === track.id;
            return <li key={track.id}>
              <button type="button" className={list.trackRow} aria-current={current || undefined}
                aria-label={`${current && playing ? "Пауза" : "Воспроизвести"} — ${track.title}`} onClick={() => onSelect(track)}>
                <span className={list.trackIndex} aria-hidden="true"><span>{String(index + 1).padStart(2, "0")}</span><Icon name={current && playing ? "pause" : "play"} size={16} /></span>
                <span className={styles.trackCover}><Cover tone={track.cover} src={track.artworkSrc} /></span>
                <span className={list.trackName}><strong>{typograph(track.title)}</strong><small>{typograph(track.album)}</small></span>
                <span className={list.time}>{track.duration}</span>
              </button>
            </li>;
          })}
        </ol> : <p className={styles.empty}>Треки скоро появятся.</p>}
        {active && error && <p className={styles.empty} role="status">{typograph("Трек не загрузился. Нажми на него ещё раз.")}</p>}
      </section>
      <section id="artist-playlists" className={styles.section} aria-labelledby="artist-playlists-title">
        <div className={styles.sectionHeader}><h2 id="artist-playlists-title">{typograph(`Плейлисты ${artist.name}`)}</h2></div>
        {ownCards.length ? <div className={catalog.playlistRail} role="group" aria-labelledby="artist-playlists-title" tabIndex={0}>{ownCards}</div> : <p className={styles.empty}>Авторские подборки скоро появятся.</p>}
      </section>
      {featuringCards.length > 0 && <section className={styles.section} aria-labelledby="artist-featuring-title">
        <div className={styles.sectionHeader}><h2 id="artist-featuring-title">{typograph("В плейлистах Moonwave")}</h2></div>
        <div className={catalog.playlistRail} role="group" aria-labelledby="artist-featuring-title" tabIndex={0}>{featuringCards}</div>
      </section>}
      <section id="artist-about" className={`${styles.section} ${styles.about}`} aria-labelledby="artist-about-title">
        <div>
          <h2 id="artist-about-title">{typograph(artist.id === "moonwave" ? "О редакции" : "Об исполнителе")}</h2>
          <dl className={styles.facts}>
            <div><dt>{artist.id === "moonwave" ? "Подборки" : "Жанр"}</dt><dd>{typograph(artist.note)}</dd></div>
            <div><dt>Релизы</dt><dd>{typograph([...new Set(tracks.map((track) => track.album))].join(", ")) || "Скоро"}</dd></div>
          </dl>
        </div>
        <span className={styles.signature} aria-hidden="true">{artist.initials}</span>
      </section>
    </div>
  );
}
