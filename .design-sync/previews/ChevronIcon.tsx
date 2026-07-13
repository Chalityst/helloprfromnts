import { ChevronIcon } from "@helloprfromnts/design-system";

/** Sizes and stroke weights. */
export function Sizes() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: 16 }}>
      <ChevronIcon size={12} />
      <ChevronIcon size={15} />
      <ChevronIcon size={20} />
      <ChevronIcon size={28} weight={3.2} />
    </div>
  );
}

/** In context: the "Enter ›" affordance from the Home screen. */
export function EnterAffordance() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: 16 }}>
      <span
        style={{
          fontFamily: "var(--font-ui)",
          fontWeight: 590,
          fontSize: 21.632,
          color: "var(--text-secondary)",
        }}
      >
        Enter
      </span>
      <ChevronIcon size={15} color="rgb(146,146,146)" />
    </div>
  );
}
