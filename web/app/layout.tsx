import type { Metadata } from "next";
import { Inter, Poppins, Roboto, Noto_Sans_Thai } from "next/font/google";
import "./tokens.css";
import "./globals.css";

// Self-hosted via next/font (Turbopack strips remote CSS @import, so a Google
// Fonts @import silently loaded nothing — text only rendered where a family
// happened to be installed locally). Each exposes a CSS variable consumed by
// tokens.css. SA Xmas Mood and Redaction 35 stay as local @font-face.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-poppins", display: "swap" });
const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-roboto", display: "swap" });
const notoThai = Noto_Sans_Thai({ subsets: ["thai"], variable: "--font-noto-thai", display: "swap" });

// Keeps --page-w (the page width in px, without the scrollbar) on <html> for
// Stage's CSS scale. Inline in <head> so it runs before anything is painted;
// a ResizeObserver also catches the vertical scrollbar appearing.
const PAGE_WIDTH_SCRIPT = `(function(){var d=document.documentElement;function f(){d.style.setProperty("--page-w",String(d.clientWidth||window.innerWidth))}f();addEventListener("resize",f);if(window.ResizeObserver)new ResizeObserver(f).observe(d)})();`;

export const metadata: Metadata = {
  title: "HELLOPRFROMNTS",
  description: "Made for narathiwat school students — event photography portfolio.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: the head script sets --page-w on <html> before React hydrates.
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${poppins.variable} ${roboto.variable} ${notoThai.variable}`}>
      <head>
        {/* Runs before first paint: Stage scales with CSS from --page-w. A fixed string, no user data. */}
        <script dangerouslySetInnerHTML={{ __html: PAGE_WIDTH_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
