import { PeopleIcon } from "@helloprfromnts/design-system";

/** Sizes used across pills and nav. */
export function Sizes() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: 16 }}>
      <PeopleIcon size={16} />
      <PeopleIcon size={20} />
      <PeopleIcon size={28} />
      <PeopleIcon size={40} />
    </div>
  );
}

/** Color follows context (secondary gray, team green, white on dark). */
export function Colors() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: 16 }}>
      <PeopleIcon size={28} color="var(--text-secondary)" />
      <PeopleIcon size={28} color="var(--team-green-deep)" />
      <span style={{ background: "var(--surface-stage)", padding: 8, borderRadius: 8, display: "inline-flex" }}>
        <PeopleIcon size={28} color="#ffffff" />
      </span>
    </div>
  );
}
