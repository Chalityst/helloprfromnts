"use client";
// HELLOPRFROMNTS — Home screen.
// Design from the Claude Design project's templates/home/Home.dc.html (Figma
// Home_Helloprfromnts, 1920x3382), rebuilt as a responsive page instead of a
// fixed 1920px canvas scaled to the window. The scaled canvas shrank text to
// 11px on a 1366px laptop and 3px on a phone; here text stays at readable sizes
// (16px body minimum, fluid headings via clamp()), content is centred up to
// 1280px wide, buttons are at least 44px tall, and the album grid goes from
// two columns to one on narrow screens. Colours, fonts, the pink footer and the
// entrance animations are the template's.
import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Reveal } from "./Reveal";
import { ButtonLiquidGlass, EventBadge, ActivityBadge, Icon } from "../ds";
import { listAlbums } from "../lib/api";
import { useLoad } from "../lib/hooks";
import { LoadingLabel, Skeleton } from "./Skeleton";

// The template's SF Symbols glyphs render as boxes off Apple platforms; these
// come from the design system's Lucide-style icon set instead.
const Glyph = ({ name, size }) => <Icon name={name} size={size} style={{ display: "block" }} />;

const CSS = `
  .hp { position: relative; min-height: 100vh; overflow: hidden; background: rgb(253,253,253); font-family: var(--font-ui); letter-spacing: -0.01em; color: rgb(20,20,20); }
  .hp-wrap { width: 100%; max-width: 1280px; margin: 0 auto; padding: 0 clamp(20px, 5vw, 48px); }

  /* Soft colour field behind the page (the template's blurred ellipses) */
  .hp-ambient { position: absolute; inset: 120px 0 0 0; pointer-events: none; z-index: 0; overflow: hidden; }
  .hp-ambient span { position: absolute; border-radius: 50%; filter: blur(120px); }
  .hp > *:not(.hp-ambient) { position: relative; z-index: 1; }

  .hp-ticker { border-bottom: 1px solid rgb(232,232,232); text-align: center; font-weight: 500; font-size: 14px; line-height: 20px; padding: 10px 16px; color: rgb(130,130,130); }

  .hp-header { border-bottom: 1px solid rgb(232,232,232); }
  .hp-header .hp-wrap { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 16px; padding-top: 18px; padding-bottom: 18px; }
  .hp-brand { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; }
  .hp-wordmark { font-family: var(--font-display); font-size: clamp(28px, 3.2vw, 40px); line-height: 1; color: rgb(255,78,143); white-space: nowrap; }
  .hp-logo { width: clamp(52px, 5vw, 72px); height: auto; display: block; }
  .hp-nav { display: flex; justify-content: flex-end; gap: 12px; }

  .hp-intro { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; padding-top: clamp(32px, 5vw, 64px); }
  .hp-tagline { font-size: clamp(22px, 2.4vw, 32px); font-weight: 500; line-height: 1.25; }
  .hp-tagline mark { background: rgb(229,243,253); color: #0688F0; border-radius: 5px; padding: 0 4px; }
  .hp-portfolio { font-family: var(--font-display); font-size: clamp(34px, 3.6vw, 48px); line-height: 1.1; background: linear-gradient(90deg, #1a1a1a 0%, #9a9a9a 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .hp-date { font-family: var(--font-display); font-size: clamp(24px, 2.4vw, 32px); line-height: 1.1; text-align: right; white-space: nowrap; }

  .hp-hero { margin-top: 20px; border-radius: 12px; overflow: hidden; background: rgb(225,225,225); aspect-ratio: 1502 / 437; }
  .hp-hero img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .hp-caption { display: flex; align-items: center; justify-content: space-between; margin-top: 14px; }
  .hp-caption-title { display: flex; align-items: baseline; gap: 8px; font-weight: 600; font-size: clamp(18px, 1.6vw, 24px); white-space: nowrap; }

  .hp-headline { margin: clamp(56px, 8vw, 112px) 0 clamp(32px, 4vw, 56px); text-align: center; font-family: var(--font-display); font-weight: 400; font-size: clamp(44px, 7.2vw, 96px); line-height: 1.05; }
  .hp-headline em { font-family: var(--font-accent); font-size: 0.62em; color: rgb(0,0,0); }

  .hp-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(24px, 3.5vw, 48px) clamp(20px, 4vw, 56px); }
  .hp-card { display: block; width: 100%; padding: 0; border: 0; text-align: left; font: inherit; color: inherit; border-radius: clamp(24px, 3vw, 40px); background: #fff; box-shadow: 0 12px 40px -8px rgba(0,0,0,0.18); overflow: hidden; cursor: pointer; transition: transform .2s ease, box-shadow .2s ease; }
  .hp-card:hover, .hp-card:focus-visible { transform: translateY(-4px); box-shadow: 0 20px 48px -10px rgba(0,0,0,0.24); }
  .hp-card:focus-visible { outline: 3px solid rgb(6,126,254); outline-offset: 3px; }
  .hp-card[disabled] { cursor: default; }
  .hp-card[disabled]:hover { transform: none; box-shadow: 0 12px 40px -8px rgba(0,0,0,0.18); }
  .hp-card-img { aspect-ratio: 668 / 509; background: rgb(255,227,238); border-radius: inherit; overflow: hidden; }
  .hp-card-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .hp-card-body { padding: clamp(18px, 2.2vw, 28px) clamp(20px, 2.8vw, 36px) clamp(22px, 2.8vw, 36px); }
  .hp-card-title { margin: 12px 0 0; font-family: var(--font-body); font-weight: 700; font-size: clamp(20px, 2.2vw, 30px); letter-spacing: 0.5px; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .hp-card-text { margin: 8px 0 0; font-family: var(--font-body); font-size: clamp(16px, 1.4vw, 18px); line-height: 1.55; color: rgb(110,110,110); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .hp-upcoming { font-family: var(--font-display); font-size: clamp(36px, 4vw, 56px); line-height: 1; color: rgb(205,205,205); }

  .hp-more { display: flex; justify-content: center; margin: clamp(40px, 5vw, 64px) 0 clamp(56px, 7vw, 96px); }

  .hp-footer { background: conic-gradient(from 90deg at 50% 50%, rgb(255,51,116) 180deg, rgb(255,210,226) 360deg); color: #fff; }
  .hp-footer .hp-wrap { display: flex; flex-direction: column; gap: 20px; padding-top: clamp(40px, 5vw, 64px); padding-bottom: 28px; }
  .hp-footer-brand { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
  .hp-footer-word { font-family: var(--font-display); font-size: clamp(40px, 5vw, 64px); line-height: 1; }
  .hp-footer-logo { width: clamp(56px, 6vw, 89px); height: auto; display: block; }
  .hp-footer-links { display: flex; gap: 24px; flex-wrap: wrap; font-size: 16px; font-weight: 500; }
  .hp-footer-links a { color: #fff; opacity: .92; padding: 6px 0; }
  .hp-footer-links a:hover { opacity: 1; text-decoration: underline; }
  .hp-copy { margin-top: clamp(24px, 4vw, 48px); padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.35); font-size: 14px; font-weight: 600; text-align: center; }

  /* Tablet */
  @media (max-width: 900px) {
    .hp-header .hp-wrap { grid-template-columns: 1fr auto; }
    .hp-logo-cell { display: none; }
  }
  /* Phone */
  @media (max-width: 640px) {
    .hp-header .hp-wrap { grid-template-columns: 1fr; }
    .hp-nav { display: grid; grid-template-columns: 1.45fr 1fr; gap: 10px; }
    .hp-nav button { width: 100%; min-width: 0; padding: 10px 12px !important; }
    .hp-nav button > span:last-child { display: none; } /* trailing chevrons: no room */
    .hp-ticker { font-size: 13px; }
    .hp-intro { flex-direction: column; align-items: flex-start; }
    .hp-date { text-align: left; }
    .hp-caption-title { font-size: 16px; }
    .hp-grid { grid-template-columns: 1fr; }
    .hp-footer-brand { flex-direction: row; }
  }
  @media (prefers-reduced-motion: reduce) { .hp-card { transition: none; } }
`;

function AlbumPreview({ album, onOpen }) {
  if (!album) {
    return (
      <div className="hp-card" aria-label="Upcoming album" style={{ cursor: "default" }}>
        <div className="hp-card-img" />
        <div className="hp-card-body">
          <div className="hp-upcoming">Upcoming.</div>
          <p className="hp-card-text">Waiting for upcoming albums for preview.</p>
        </div>
      </div>
    );
  }
  return (
    <button type="button" className="hp-card" onClick={onOpen} aria-label={`Open album ${album.title}`}>
      <div className="hp-card-img">
        {album.coverPhotoUrl ? <img src={album.coverPhotoUrl} alt="" loading="lazy" /> : null}
      </div>
      <div className="hp-card-body">
        <ActivityBadge label="EVENT" color="pink" />
        <h3 className="hp-card-title">{album.title.toUpperCase()}</h3>
        <p className="hp-card-text">{album.description || `${album.photoCount} ${album.photoCount === 1 ? "picture" : "pictures"} · Narathiwat School.`}</p>
      </div>
    </button>
  );
}

function AlbumPreviewSkeleton() {
  return (
    <div className="hp-card" aria-hidden="true" style={{ cursor: "default" }}>
      <Skeleton w="100%" h="auto" r={0} style={{ aspectRatio: "668 / 509" }} />
      <div className="hp-card-body">
        <Skeleton w={88} h={26} r={13} />
        <Skeleton w="70%" h={26} r={8} style={{ marginTop: 14 }} />
        <Skeleton w="90%" h={14} style={{ marginTop: 14 }} />
        <Skeleton w="55%" h={14} style={{ marginTop: 9 }} />
      </div>
    </div>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const onLogin = () => router.push("/login");
  const onAlbums = () => router.push("/albums");
  const { data: albums, loading } = useLoad(listAlbums, []);
  const previews = (albums || []).slice(0, 4);
  const BTN = { minHeight: 44, padding: "10px 18px", fontSize: 16, gap: 8 };

  return (
    <div className="hp">
      <style>{CSS}</style>

      <div className="hp-ambient" aria-hidden="true">
        <span style={{ left: "-15%", top: "-5%", width: "60vw", height: "60vw", maxWidth: 1100, maxHeight: 1100, background: "rgba(148,211,249,0.45)" }} />
        <span style={{ right: "-18%", top: "18%", width: "60vw", height: "60vw", maxWidth: 1100, maxHeight: 1100, background: "rgba(148,211,249,0.45)" }} />
        <span style={{ left: "10%", top: "45%", width: "70vw", height: "60vw", maxWidth: 1200, maxHeight: 1000, background: "rgba(148,211,249,0.38)" }} />
        <span style={{ left: "-20%", bottom: "-6%", width: "60vw", height: "45vw", maxWidth: 1000, maxHeight: 800, background: "rgba(255,210,226,0.5)" }} />
        <span style={{ right: "-20%", bottom: "-8%", width: "60vw", height: "45vw", maxWidth: 1000, maxHeight: 800, background: "rgba(255,210,226,0.5)" }} />
      </div>

      <div className="hp-ticker">Current event · Dokkeaw Games 2026, 22 – 24 July 2026</div>

      <header className="hp-header">
        <div className="hp-wrap">
          <div className="hp-brand">
            <span className="hp-wordmark">HELLOPRFROMNTS</span>
          </div>
          <Reveal className="hp-logo-cell">
            <img className="hp-logo" src="/assets/hello_logo.png" alt="HELLOPRFROMNTS logo" width={72} height={72} />
          </Reveal>
          <nav className="hp-nav" aria-label="Main">
            <ButtonLiquidGlass label="For Photographer" symbol={<Glyph name="users-round" size={18} />} trailingSymbol={<Glyph name="chevron-right" size={13} />} onClick={onLogin} style={BTN} />
            <ButtonLiquidGlass label="Albums" symbol={<Glyph name="square-dashed" size={18} />} trailingSymbol={<Glyph name="chevron-right" size={13} />} onClick={onAlbums} style={BTN} />
          </nav>
        </div>
      </header>

      <main>
        <section className="hp-wrap" aria-labelledby="hp-event">
          <div className="hp-intro">
            <Reveal>
              <div className="hp-portfolio">_Portfolio</div>
              <div className="hp-tagline">
                Made for <mark>narathiwat</mark> school{" "}
                <span style={{ fontFamily: "var(--font-accent)", fontStyle: "italic", fontWeight: 400, color: "#9a9a9a" }}>students</span>
              </div>
              <div style={{ marginTop: 18 }}>
                <EventBadge label="EVENT" style={{ fontSize: "clamp(18px, 1.8vw, 26px)", lineHeight: 1.1, padding: "6px 14px" }} />
              </div>
            </Reveal>
            <Reveal className="hp-date">22 – 24 July<br />2026</Reveal>
          </div>

          <Reveal className="hp-hero">
            <img src="/assets/photos/hero_event.png" alt="Students at Dokkeaw Games, Narathiwat School" fetchPriority="high" />
          </Reveal>

          <Reveal className="hp-caption">
            <span aria-hidden="true" style={{ width: 32, height: 32, background: "rgb(1,241,255)", borderRadius: 3, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="22" height="22" viewBox="0 0 28 28" fill="none" stroke="rgb(20,20,20)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6 L22 22 M22 11 L22 22 L11 22" /></svg>
            </span>
            <span className="hp-caption-title" id="hp-event">
              DOKKEAW GAMES
              <span style={{ fontFamily: "var(--font-accent)", fontWeight: 300, fontStyle: "italic" }}>2026</span>
            </span>
          </Reveal>
        </section>

        <section className="hp-wrap" aria-labelledby="hp-albums">
          <Reveal>
            <h2 className="hp-headline" id="hp-albums">
              <span style={{ color: "rgb(255,78,143)" }}>Photography </span>
              <span style={{ color: "rgb(193,101,255)" }}>that </span>
              <span style={{ color: "rgb(53,141,231)" }}>we </span>
              <em>takes</em>
            </h2>
          </Reveal>

          <div className="hp-grid">
            {loading && !albums ? (
              <>
                <LoadingLabel>Loading albums…</LoadingLabel>
                {[0, 1, 2, 3].map((i) => <AlbumPreviewSkeleton key={i} />)}
              </>
            ) : (
              // The four slots show the newest albums; unfilled slots stay "Upcoming."
              Array.from({ length: 4 }, (_, i) => (
                <Reveal key={previews[i]?.id ?? `upcoming-${i}`}>
                  <AlbumPreview album={previews[i]} onOpen={() => router.push(`/albums/${previews[i].id}`)} />
                </Reveal>
              ))
            )}
          </div>

          <div className="hp-more">
            <ButtonLiquidGlass label="See all albums" trailingSymbol={<Glyph name="chevron-right" size={14} />} size="lg" onClick={onAlbums} style={{ minHeight: 52, padding: "12px 26px", fontSize: 18 }} />
          </div>
        </section>
      </main>

      <footer className="hp-footer">
        <div className="hp-wrap">
          <div className="hp-footer-brand">
            <span className="hp-footer-word">helloprfromnts</span>
            <img className="hp-footer-logo" src="/assets/hello_logo_white.png" alt="" width={89} height={89} />
          </div>
          <nav className="hp-footer-links" aria-label="Footer">
            <Link href="/albums">Albums</Link>
            <Link href="/gallery">Highlights</Link>
            <Link href="/login">For photographers</Link>
          </nav>
          <div className="hp-copy">Copyright © 2026 HELLOPRFROMNTS, Narathiwat School.</div>
        </div>
      </footer>
    </div>
  );
}
