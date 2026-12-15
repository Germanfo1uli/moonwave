"use client";

import { useSearchParams } from "next/navigation";
import AuthPanel, { type AuthView } from "../auth-panel";

export default function AuthPanelFromURL() {
  const params = useSearchParams();
  const modes = params.getAll("mode");
  const mode = modes.length === 1 ? modes[0] : undefined;
  const initialView: AuthView = mode === "register" || mode === "forgot" ? mode : "login";

  return <AuthPanel key={initialView} initialView={initialView} />;
}
