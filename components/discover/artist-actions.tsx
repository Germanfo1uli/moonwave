"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { Artist } from "@/lib/artists";
import { typograph } from "@/lib/typography";
import { emptyArtistPreference, updateArtistPreference, useArtistPreferences } from "./artist-preferences";
import styles from "./artist-actions.module.css";

export function ArtistActions({ artist }: { artist: Artist }) {
  const preferences = useArtistPreferences();
  const preference = preferences[artist.id] ?? emptyArtistPreference;
  const menu = useRef<HTMLDetailsElement>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (menu.current?.open && event.target instanceof Node && !menu.current.contains(event.target)) menu.current.open = false;
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  function closeMenu() {
    if (!menu.current) return;
    menu.current.open = false;
    menu.current.querySelector("summary")?.focus({ preventScroll: true });
  }
  return <>
    <button type="button" className={styles.follow} aria-pressed={preference.followed}
      aria-label={`${preference.followed ? "Убрать" : "Добавить"} ${artist.name} ${preference.followed ? "из медиатеки" : "в медиатеку"}`}
      onClick={() => {
        updateArtistPreference(artist.id, (previous) => ({ ...previous, followed: !previous.followed }));
        setNotice(preference.followed ? "Исполнитель убран из медиатеки" : "Исполнитель добавлен в медиатеку");
      }}>
      <Icon name={preference.followed ? "check" : "plus"} size={17} />{preference.followed ? "Добавлен" : "Добавить"}
    </button>
    <details ref={menu} className={styles.menu} onKeyDown={(event) => {
      if (event.key === "Escape" && menu.current?.open) { event.preventDefault(); event.stopPropagation(); closeMenu(); }
    }}>
      <summary aria-label={`Действия с ${artist.name}`} title="Действия с исполнителем"><Icon name="more" size={20} /></summary>
      <div className={styles.menuPanel}>
        <button type="button" onClick={() => {
          updateArtistPreference(artist.id, (previous) => ({ ...previous, hidden: !previous.hidden }));
          setNotice(preference.hidden ? "Исполнитель возвращён в рекомендации" : "Исполнитель скрыт из рекомендаций");
          closeMenu();
        }}><Icon name={preference.hidden ? "check" : "thumbDown"} size={17} />{preference.hidden ? "Снова рекомендовать" : "Не рекомендовать"}</button>
        <button type="button" onClick={async () => {
          closeMenu();
          try { await navigator.clipboard.writeText(`${window.location.origin}/?artist=${artist.id}`); setNotice("Ссылка скопирована"); }
          catch { setNotice("Не удалось скопировать ссылку. Её можно скопировать из адресной строки."); }
        }}><Icon name="arrow" size={17} />Скопировать ссылку</button>
      </div>
    </details>
    <p className={styles.notice} role="status">{typograph(notice || (preference.hidden ? "Не появляется в рекомендациях" : ""))}</p>
  </>;
}
