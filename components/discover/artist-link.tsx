"use client";

import Link from "next/link";
import { getArtistByName } from "@/lib/artists";
import styles from "./artist-link.module.css";

export function ArtistLink({ name }: { name: string }) {
  const artist = getArtistByName(name);
  if (!artist) return <>{name}</>;
  const href = `/?artist=${artist.id}`;
  return <Link className={styles.link} href={href} aria-label={`Профиль ${name}`}
    onNavigate={(event) => { event.preventDefault(); window.history.pushState(null, "", href); }}>{name}</Link>;
}
