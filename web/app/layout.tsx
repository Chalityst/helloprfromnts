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
    <html lang="en" className={`${inter.variable} ${poppins.variable} ${roboto.variable} ${notoThai.variable}`}>
      <body>{children}</body>
    </html>
  );
}
