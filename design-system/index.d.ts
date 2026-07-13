import * as React from "react";

/** White neumorphic liquid-glass pill button ("Find Your Selfies" / "For Photographer"). */
export interface GlassPillProps {
  /** Button label text. */
  label: string;
  /** Leading icon element; defaults to the PeopleIcon glyph. Pass null to omit. */
  icon?: React.ReactNode;
  /** Show the trailing chevron. Default true. */
  showChevron?: boolean;
  /** Renders an <a> when set; otherwise a <button>. */
  href?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export declare function GlassPill(props: GlassPillProps): React.JSX.Element;

/** Handwritten gradient-ink team name (SA Xmas Mood, 96px). */
export interface TeamNameProps {
  /** The team name text. */
  children: React.ReactNode;
  /** Gradient start color, e.g. "var(--team-purple)". */
  from: string;
  /** Gradient end color, e.g. "var(--team-purple-deep)". */
  to: string;
  /** Font size in px. Default 96. */
  size?: number;
  /** Renders an <a> when set. */
  href?: string;
  style?: React.CSSProperties;
}
export declare function TeamName(props: TeamNameProps): React.JSX.Element;

/** Lime event-ticker ribbon ("#DOKKEAWGAMES2027   NARATHIWAT SCHOOL   ..."). */
export interface MarqueeProps {
  /** Ticker text, repeated to fill the ribbon. */
  text?: string;
  /** Ribbon width in px. Default 1920. */
  width?: number;
  style?: React.CSSProperties;
}
export declare function Marquee(props: MarqueeProps): React.JSX.Element;

/** Frosted glass window card with resize grabber; children (e.g. a photo) fill the card. */
export interface GlassWindowProps {
  width: number;
  height: number;
  children?: React.ReactNode;
  /** Show the resize grabber glyph bottom-right. Default true. */
  showResize?: boolean;
  style?: React.CSSProperties;
}
export declare function GlassWindow(props: GlassWindowProps): React.JSX.Element;

/** Window resize grabber glyph (floating variant). */
export interface WindowResizeProps {
  style?: React.CSSProperties;
}
export declare function WindowResize(props: WindowResizeProps): React.JSX.Element;

/** Liquid-glass slab with refraction + chromatic aberration (SVG displacement backdrop-filter). */
export interface GlassSlabProps {
  /** Slab width in px. Default 720. */
  width?: number;
  /** Slab height in px. Default 225. */
  height?: number;
  /** Corner radius in px. Default 50. */
  radius?: number;
  style?: React.CSSProperties;
}
export declare function GlassSlab(props: GlassSlabProps): React.JSX.Element;

/** The big light-glass stage framing every page (white → cool blue glow, radius 30). */
export interface StageProps {
  /** Stage width in px. Default 1853. */
  width?: number | string;
  /** Stage height in px. Default 980. */
  height?: number | string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function Stage(props: StageProps): React.JSX.Element;

/** Two-person SF-Symbols-style glyph used in glass pills. */
export interface PeopleIconProps {
  /** Icon size in px. Default 20. */
  size?: number;
  color?: string;
}
export declare function PeopleIcon(props: PeopleIconProps): React.JSX.Element;

/** Chevron-right glyph. */
export interface ChevronIconProps {
  /** Icon size in px. Default 14. */
  size?: number;
  color?: string;
  /** Stroke width. Default 2.6. */
  weight?: number;
}
export declare function ChevronIcon(props: ChevronIconProps): React.JSX.Element;

/** 2x2 rounded dot-grid mark shown before the DOKKEAWGAMES2027 wordmark. */
export interface DokkeawMarkProps {
  /** Mark size in px. Default 40.248. */
  size?: number;
  /** Fill color. Default "currentColor". */
  color?: string;
}
export declare function DokkeawMark(props: DokkeawMarkProps): React.JSX.Element;
