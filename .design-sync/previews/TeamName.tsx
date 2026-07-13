import { TeamName } from "@helloprfromnts/design-system";

/** All four event teams in their token gradients (the Home screen wave). */
export function AllTeams() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 24 }}>
      <TeamName from="var(--team-purple)" to="var(--team-purple-deep)">Purple Team</TeamName>
      <TeamName from="var(--team-green)" to="var(--team-green-deep)">Green Team</TeamName>
      <TeamName from="var(--team-tangelo)" to="var(--team-tangelo-deep)">Tangelo Team</TeamName>
      <TeamName from="var(--team-yellow)" to="var(--team-yellow-deep)">Yellow Team</TeamName>
    </div>
  );
}

/** Smaller sizes for headers and cards. */
export function Sizes() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 24 }}>
      <TeamName from="var(--team-purple)" to="var(--team-purple-deep)" size={96}>Purple Team</TeamName>
      <TeamName from="var(--team-purple)" to="var(--team-purple-deep)" size={56}>Purple Team</TeamName>
      <TeamName from="var(--team-purple)" to="var(--team-purple-deep)" size={32}>Purple Team</TeamName>
    </div>
  );
}

/** As a clickable link to the team's album. */
export function AsLink() {
  return (
    <div style={{ padding: 24 }}>
      <TeamName from="var(--team-green)" to="var(--team-green-deep)" href="#" size={64}>
        Green Team
      </TeamName>
    </div>
  );
}
