/**
 * Handwritten gradient-ink team name (SA Xmas Mood, 96px).
 * Pass team colors from the tokens, e.g. from="var(--team-purple)"
 * to="var(--team-purple-deep)".
 */
export function TeamName({ children, from, to, size = 96, href, style }) {
  const textStyle = {
    fontFamily: "var(--font-script)",
    fontSize: size,
    lineHeight: "100%",
    whiteSpace: "nowrap",
    background: `linear-gradient(100deg, ${from}, ${to})`,
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    WebkitTextFillColor: "transparent",
    color: "transparent",
    textDecoration: "none",
    ...style,
  };

  if (href) {
    return (
      <a href={href} style={textStyle}>
        {children}
      </a>
    );
  }
  return <span style={textStyle}>{children}</span>;
}
