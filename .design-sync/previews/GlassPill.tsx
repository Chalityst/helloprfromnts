import { GlassPill } from "@helloprfromnts/design-system";

/** The two real pills from the Home screen. */
export function EventActions() {
  return (
    <div style={{ display: "flex", gap: 16, padding: 24, background: "var(--surface-page)" }}>
      <GlassPill label="Find Your Selfies" />
      <GlassPill label="For Photographer" />
    </div>
  );
}

/** As a link vs. as a button, and without the chevron. */
export function Variants() {
  return (
    <div style={{ display: "flex", gap: 16, padding: 24, background: "var(--surface-page)" }}>
      <GlassPill label="Enter Gallery" href="#" />
      <GlassPill label="Upload Photos" showChevron={false} />
    </div>
  );
}
