import { ALICE_ICONS, ALICE_ICON_VIEWBOX, type AliceIconName } from "./alice-icons";

interface AliceIconProps {
  name: AliceIconName;
  className?: string;
  strokeWidth?: number;
}

/**
 * React wrapper for the hand-drawn Alice icon set.
 * Content icons are decorative here: every card/tab already has a visible
 * label, so the SVG is hidden from assistive tech.
 */
export function AliceIcon({ name, className, strokeWidth = 1.5 }: AliceIconProps) {
  return (
    <svg
      viewBox={ALICE_ICON_VIEWBOX}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: ALICE_ICONS[name] }}
    />
  );
}
