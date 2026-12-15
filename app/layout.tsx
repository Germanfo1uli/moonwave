import type { Metadata } from "next";
import { Onest } from "next/font/google";
import "./globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Moonwave — музыка после заката",
  description: "Музыка, подборки и новые релизы в пространстве Moonwave.",
  icons: { icon: "/moonwave-logo.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={onest.variable}
    >
      <body>{children}</body>
    </html>
  );
}
