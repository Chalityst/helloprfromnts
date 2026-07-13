/**
 * Lime event-ticker ribbon pinned to the top of the page
 * ("#DOKKEAWGAMES2027   NARATHIWAT SCHOOL   ...").
 */
export function Marquee({
  text = "#DOKKEAWGAMES2027          NARATHIWAT SCHOOL          ",
  width = 1920,
  style,
}) {
  return (
    <div
      style={{
        position: "relative",
        width,
        height: 33,
        backgroundColor: "var(--surface-marquee)",
        overflow: "hidden",
        ...style,
      }}
    >
      <span
        style={{
          position: "absolute",
          left: 0,
          top: 3,
          fontFamily: "var(--font-ui)",
          fontWeight: 700,
          fontSize: 20,
          lineHeight: "25.958px",
          color: "var(--text-secondary)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
        {text}
        {text.slice(0, 40)}
      </span>
    </div>
  );
}
