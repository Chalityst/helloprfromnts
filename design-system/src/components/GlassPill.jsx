import { PeopleIcon, ChevronIcon } from "./icons.jsx";

/**
 * White neumorphic liquid-glass pill button ("Find Your Selfies" /
 * "For Photographer"). Ported literally from the Figma Home frame.
 */
export function GlassPill({ label, icon, showChevron = true, style, onClick, href }) {
  const baseStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    height: 49,
    padding: "8.647px 14.412px 8.647px 20.176px",
    borderRadius: "var(--radius-pill)",
    border: "none",
    cursor: "pointer",
    background: "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(244,246,250,0.85))",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    boxShadow:
      "0 8px 40px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06), inset 0 1px 1.5px rgba(255,255,255,0.9), inset 0 -1px 2px rgba(0,0,0,0.05)",
    fontFamily: "var(--font-ui)",
    fontWeight: 510,
    fontSize: 17,
    color: "rgb(26,26,26)",
    whiteSpace: "nowrap",
    textDecoration: "none",
    ...style,
  };

  const content = (
    <>
      {icon === undefined ? <PeopleIcon /> : icon}
      <span>{label}</span>
      {showChevron && <ChevronIcon color="rgb(114,114,114)" />}
    </>
  );

  if (href) {
    return (
      <a href={href} style={baseStyle}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} style={baseStyle}>
      {content}
    </button>
  );
}
