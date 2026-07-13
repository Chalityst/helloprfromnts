/** Window resize grabber glyph (figma node 9:442, "floating" variant). */
export function WindowResize({ style }) {
  return (
    <div
      style={{
        width: 32,
        height: 32,
        display: "flex",
        flexDirection: "row",
        padding: "0px 6.670px 6.670px 0px",
        justifyContent: "flex-end",
        alignItems: "flex-end",
        boxSizing: "border-box",
        position: "relative",
        color: "var(--text-primary)",
        ...style,
      }}
    >
      <svg width={19.91} height={19.91} viewBox="0 0 19.910 19.910" fill="none" style={{ flexShrink: 0 }}>
        <path
          d="M -0.365 18.198 C -1.31 18.4 -1.913 19.329 -1.712 20.275 C -1.51 21.22 -0.581 21.823 0.365 21.622 L 0 19.91 L -0.365 18.198 Z M 21.622 0.365 C 21.823 -0.581 21.22 -1.51 20.275 -1.712 C 19.329 -1.913 18.4 -1.31 18.198 -0.365 L 19.91 0 L 21.622 0.365 Z M 0 19.91 L 0.365 21.622 C 10.99 19.358 19.358 10.99 21.622 0.365 L 19.91 0 L 18.198 -0.365 C 16.222 8.91 8.91 16.222 -0.365 18.198 L 0 19.91 Z"
          fill="currentColor"
          fillRule="nonzero"
        />
      </svg>
    </div>
  );
}
