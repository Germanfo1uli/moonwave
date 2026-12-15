import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import AuthPanel from "../auth-panel";
import AuthPanelFromURL from "./auth-panel-from-url";
import LiquidBackground from "../liquid-background";
import "./auth.css";

export const metadata: Metadata = {
  title: "Вход и регистрация — Moonwave",
  description: "Вход и регистрация в музыкальном пространстве Moonwave.",
};

export default function AuthPage() {
  return (
    <main className="auth-shell">
      <LiquidBackground />
      <div className="auth-stage">
        <header className="auth-brand">
          <Link href="/" aria-label="Moonwave — вернуться в каталог">
            <Image src="/moonwave-brand.png" alt="" width={132} height={75} loading="eager" unoptimized />
          </Link>
        </header>
        <Suspense fallback={<AuthPanel />}>
          <AuthPanelFromURL />
        </Suspense>
      </div>
    </main>
  );
}
