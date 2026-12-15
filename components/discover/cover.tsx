import Image from "next/image";
import type { CoverTone } from "@/lib/music-data";
import styles from "./guest-app.module.css";
import artworkStyles from "./track-artwork.module.css";

export function Cover({ tone, compact = false, initials, src }: { tone: CoverTone; compact?: boolean; initials?: string; src?: string }) {
  if (src) {
    return (
        <span className={`${styles.cover} ${compact ? styles.coverCompact : ""} ${artworkStyles.glass}`} aria-hidden="true">
        <Image className={styles.coverImage} src={src} width={384} height={384} alt="" unoptimized />
      </span>
    );
  }
  return (
      <span className={`${styles.cover} ${artworkStyles.glass} ${styles[`cover_${tone}`]} ${compact ? styles.coverCompact : ""}`} aria-hidden="true">
      <span className={styles.coverGrid} />
      <span className={styles.coverOrbit} />
      <span className={styles.coverMoon} />
      <span className={styles.coverType}>{initials ?? "MW"}</span>
      <span className={styles.coverCaption}>MOONWAVE / 026</span>
    </span>
  );
}
