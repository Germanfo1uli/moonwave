"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { typograph } from "@/lib/typography";
import styles from "./back-link.module.css";

export function BackLink({ onBack, label = "К музыке", className = "" }: { onBack: () => void; label?: string; className?: string }) {
  return <Link href="/" className={`${styles.link} ${className}`} onNavigate={(event) => { event.preventDefault(); onBack(); }}>
    <Icon name="arrow" size={16} />{typograph(label)}
  </Link>;
}
