import { Marquee } from "@helloprfromnts/design-system";

/** The event ticker exactly as it tops every page. */
export function EventTicker() {
  return <Marquee width={900} />;
}

/** Custom announcement text. */
export function CustomText() {
  return <Marquee width={900} text={"FINALS TODAY 14:00          MAIN FIELD          "} />;
}
