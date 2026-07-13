# Dokkeaw Games — usage conventions

Event-gallery design system for DOKKEAWGAMES2027 (Narathiwat School sports day): Apple liquid-glass chrome + loud handwritten team colors. No provider or wrapper is required — every component renders standalone.

## Styling idiom

Components carry their own inline styles. Your layout glue should use **CSS custom properties from `tokens/`** (all defined in `tokens/colors.css` / `tokens/typography.css`, loaded via `styles.css`):

- Surfaces: `--surface-page` (page gray behind the stage), `--surface-stage` (dark stage), `--surface-card`, `--surface-marquee` (lime ribbon)
- Text: `--text-primary`, `--text-secondary`, `--text-tertiary`, `--text-muted`
- Accents: `--accent-cyan` (arrow/enter glyph), `--accent-blue-glow`
- Team gradient pairs (always use as from/to pairs): `--team-purple`/`--team-purple-deep`, `--team-green`/`--team-green-deep`, `--team-yellow`/`--team-yellow-deep`, `--team-tangelo`/`--team-tangelo-deep`
- Fonts: `--font-ui` (SF Pro system stack — UI text), `--font-script` (SA Xmas Mood — ONLY for team names via `TeamName`), `--font-poppins` (tiny captions)
- Type scale (exact, don't round): `--text-display` 51.518px, `--text-nav` 21.632px, `--text-marquee` 20px, `--text-team` 96px; weights `--weight-semibold` 590, `--weight-medium` 510, `--weight-bold` 700
- Radii/shadows: `--radius-stage` 30px, `--radius-pill`, `--shadow-window-sm`, `--shadow-glass`

## Page anatomy (the canonical composition)

A page is: `Marquee` pinned at the very top (full width), then a `Stage` inset on a `--surface-page` background, with content absolutely or flex-positioned inside the stage. `GlassPill` for every action button; `TeamName` for team headings; `GlassWindow` for photo/content cards; `GlassSlab` as a decorative refraction layer OVER a title cluster; `DokkeawMark` + 51.518px semibold text = the wordmark lockup.

```jsx
import { Marquee, Stage, GlassPill, TeamName, DokkeawMark } from "@helloprfromnts/design-system";

<div style={{ background: "var(--surface-page)" }}>
  <Marquee width={1920} />
  <div style={{ padding: "14px 33px 33px" }}>
    <Stage width={1853} height={980}>
      <div style={{ position: "absolute", top: 340, width: "100%", textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 18, fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 51.518 }}>
          <DokkeawMark /> DOKKEAWGAMES2027
        </div>
      </div>
      <div style={{ position: "absolute", top: 500, width: "100%", textAlign: "center" }}>
        <GlassPill label="Find Your Selfies" />
      </div>
      <TeamName from="var(--team-purple)" to="var(--team-purple-deep)" style={{ position: "absolute", left: 187, top: 79 }}>
        Purple Team
      </TeamName>
    </Stage>
  </div>
</div>
```

## Rules that keep it on-brand

- Team names ALWAYS use `TeamName` with a token gradient pair — never plain colored text, never the script font for anything else.
- Buttons are ALWAYS `GlassPill` — never invent rectangular buttons.
- SF Pro ships via the system stack (`--font-ui`), not a webfont — don't add an SF Pro @font-face.
- Labels are short and functional ("Enter", "Find Your Selfies", "For Photographer"); event identity is shouted in caps in the `Marquee`. No emoji.
- Read `tokens/colors.css` and `tokens/typography.css` (bound copies) before inventing any value; per-component API is in each `components/general/<Name>/<Name>.d.ts` and `.prompt.md`.
