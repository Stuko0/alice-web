/**
 * Alice's Descent — hand-drawn icon set.
 *
 * One visual language for every branded icon on the site: 24x24, 1.5px stroke,
 * rounded caps, no fills. The motifs come from the Alice/Heartless universe
 * (key, mirror, rose, pocket watch, keyhole, sealed letter, quill, cards,
 * book, looking-glass door, chain, gramophone, frame) so the landing stops
 * borrowing the generic Lucide AI vocabulary.
 *
 * Only *content* icons live here. Functional UI chrome (menu, close, check,
 * copy, download, sun/moon, language globe, arrows) stays on Lucide.
 *
 * Values are inner SVG markup so the same data feeds both the Astro and the
 * React wrappers.
 */

export const ALICE_ICON_VIEWBOX = "0 0 24 24";

export const ALICE_ICONS = {
  key: `
    <circle cx="12" cy="6.8" r="3.2" />
    <circle cx="12" cy="6.8" r="1.1" />
    <path d="M12 10v10" />
    <path d="M12 16.2h3.2v2.4H12" />
    <path d="M12 18.9h2.1" />
  `,

  mirror: `
    <ellipse cx="11" cy="9" rx="5.2" ry="6.2" />
    <path d="M13.6 14.2 17 20.2" />
    <path d="M8.2 5.4c.7-1 1.7-1.7 2.9-1.9" />
    <path d="M15.8 20.8h3" />
  `,

  rose: `
    <path d="M12 12.6c-2.1 0-3.8-1.5-3.8-3.5S9.9 5.6 12 5.6s3.8 1.5 3.8 3.5c0 2.4-2 4.2-4.4 4.2-2.8 0-5-2.1-5-4.8 0-3 2.4-5.3 5.6-5.3" />
    <path d="M12 12.6V21" />
    <path d="M11.8 16.4c-2.2 0-3.4-1.1-3.7-2.9 1.9 0 3.2.9 3.7 2.9Z" />
    <path d="M12.2 18.6c2 0 3.2-1 3.5-2.7-1.8 0-3 .9-3.5 2.7Z" />
  `,

  watch: `
    <circle cx="12" cy="13.2" r="6" />
    <path d="M12 10.2v3.2l2.2 1.4" />
    <path d="M10.2 3.4h3.6" />
    <path d="M12 3.4v3.8" />
    <path d="M10.8 3.4V2.2h2.4v1.2" />
  `,

  keyhole: `
    <path d="M12 3.2c3.9 0 7 3 7 6.9 0 4.4-3.5 7.6-7 10.2-3.5-2.6-7-5.8-7-10.2 0-3.9 3.1-6.9 7-6.9Z" />
    <circle cx="12" cy="9.6" r="2.1" />
    <path d="m10.7 11.4-1 4.4h4.6l-1-4.4" />
  `,

  envelope: `
    <rect x="3" y="5.8" width="18" height="12.4" rx="2" />
    <path d="m3.8 7.2 8.2 5.6 8.2-5.6" />
    <circle cx="12" cy="16.2" r="1.3" />
  `,

  quill: `
    <path d="M20.2 3.8c-6.2.4-10 3-11.5 7.6-.8 2.5-.7 5-.2 6.8 1.8.5 4.3.6 6.8-.2 4.6-1.5 7.2-5.3 7.6-11.5Z" />
    <path d="M4 20l9.2-9.2" />
    <path d="M13.2 10.8c-2-.1-3.6.6-4.7 1.8" />
  `,

  cards: `
    <rect x="8.6" y="6" width="7" height="11" rx="1.2" transform="rotate(-14 12.1 11.5)" />
    <rect x="8.6" y="6" width="7" height="11" rx="1.2" />
    <rect x="8.6" y="6" width="7" height="11" rx="1.2" transform="rotate(14 12.1 11.5)" />
  `,

  book: `
    <path d="M12 6.4c-2-1.3-4.6-1.8-7.5-1.5v13.2c2.9-.3 5.5.2 7.5 1.5 2-1.3 4.6-1.8 7.5-1.5V4.9c-2.9-.3-5.5.2-7.5 1.5Z" />
    <path d="M12 6.4v13.2" />
    <path d="M5.2 9.4c1.9-.1 3.4.2 4.6.9" />
    <path d="M5.2 12.6c1.9-.1 3.4.2 4.6.9" />
  `,

  terminal: `
    <rect x="3" y="4.6" width="18" height="14.8" rx="2.4" />
    <path d="m7 10 2.4 2L7 14" />
    <path d="M12.4 15h4.2" />
  `,

  door: `
    <path d="M6 21V4.8c0-.7.6-1.3 1.3-1.3h9.4c.7 0 1.3.6 1.3 1.3V21" />
    <path d="M4.6 21h14.8" />
    <circle cx="15" cy="12" r=".9" />
  `,

  link: `
    <path d="M10.2 13.8 8.6 15.4a3.6 3.6 0 0 1-5.1-5.1l3.2-3.2a3.6 3.6 0 0 1 5.1 0" />
    <path d="m13.8 10.2 1.6-1.6a3.6 3.6 0 0 1 5.1 5.1l-3.2 3.2a3.6 3.6 0 0 1-5.1 0" />
  `,

  gramophone: `
    <path d="M9.6 13.2c.2-4 3-6.9 6.9-6.9 2.6 0 4.3 1.4 4.3 3.2 0 1.6-1.4 2.7-3.2 2.7h-5" />
    <path d="M9.6 13.2 7 18.6" />
    <path d="M4.8 20.4h7.2" />
    <circle cx="12.4" cy="17.4" r="2.1" />
  `,

  frame: `
    <rect x="4" y="5" width="16" height="14" rx="1.6" />
    <rect x="7.2" y="8.2" width="9.6" height="7.6" rx=".8" />
    <circle cx="10" cy="11" r=".9" />
    <path d="m8.6 15 2.6-2.6 2 2 1.6-1.6 1.6 1.6" />
  `,

  play: `
    <circle cx="12" cy="12" r="8.6" />
    <path d="M10.2 8.6 16 12l-5.8 3.4Z" />
  `,
} as const;

export type AliceIconName = keyof typeof ALICE_ICONS;
