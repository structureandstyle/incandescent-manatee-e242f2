/**
 * Line drawings for the service pages, beside a section's lead (6 Dec 2026).
 * The area pages' format (area-drawings.ts): 320 x 240, inner markup only,
 * every element one class from k, t, h, g, gt, f, pf, gw, prefixed "ad-" at
 * render and styled globally in styles/site-layout.css, so a page that shows
 * no drawing gains no CSS. No text and no figures on a drawing, except a
 * diagram's few words, set as SVG text in the page's own font and colour,
 * and the site's own tool glyphs (components/ds/glyphs.ts) in their tones.
 *
 * NEW drawings only: none reuses an area page's (ops SS_KASPAR_REVIEW_RULES.md
 * K22). Drawn the way he builds (K21): doors in one plane with narrow gaps,
 * nothing stored on the shelves, the cornice carried across the wall.
 */
import { GLYPHS, TONE } from "../components/ds/glyphs";

/* One of the site's hand-drawn tool glyphs (components/ds/glyphs.ts), centred
   on (cx, cy) at `scale`, in its own tones: the same hand, stroke and colour
   as the stages on /process/ and the thank-you page. Drawn still, with no
   scribe-in, and with no class, so the "ad-" prefixing leaves it alone. */
const glyph = (name: string, cx: number, cy: number, scale: number) => {
  const shapes = GLYPHS[name];
  if (!shapes) throw new Error(`service-drawings: there is no glyph called "${name}".`);
  const svg = shapes
    .map(([tag, attrs, tone]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(" ")} fill="none" style="${TONE[tone]}"/>`)
    .join("");
  return `<g transform="translate(${cx - 30 * scale} ${cy - 22 * scale}) scale(${scale})">${svg}</g>`;
};

/* Words in a diagram: the page's own font and colour. */
const words = (x: number, y: number, text: string, size: number, strong = false) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}"${strong ? ' font-weight="600"' : ""} fill="currentColor"${strong ? "" : ' fill-opacity=".72"'}>${text}</text>`;

/* The three steps of the alcove page's "How long": the icon, the step, then a
   few words from its row, one line each. */
const STEPS: { x: number; icon: string; name: string; lines: string[] }[] = [
  { x: 54, icon: "calendar", name: "Book", lines: ["typically", "4 to 8 weeks"] },
  { x: 160, icon: "tape", name: "Survey", lines: ["a week for", "drawings where", "needed"] },
  { x: 266, icon: "square", name: "On site", lines: ["dates agreed", "when the deposit", "is paid"] },
];

export const SERVICE_DRAWINGS: Record<string, { markup: string; label: string; viewBox?: string }> = {
  /* "How long does it take?" on /alcove-units/: its three rows, Booked ahead,
     Survey to drawings and On site, as three steps. Denis, on the review link,
     6 Dec 2026: "replace this drawing with a diagram ... Book - Survey - On
     site" (it replaced the pair-of-alcoves design drawing of the same day),
     then "use icons same branding as the rest of the site": the site's own
     glyphs at the size /process/ draws them (about 46 px wide on a phone),
     the calendar for booking, the measuring tape for the survey (as /process/
     uses it for the visit) and the try square for the fitting (as /process/
     uses it for its fitting stage). The words under each step come from its
     row: "typically 4 to 8 weeks" (Booked ahead), one week for drawings where
     the project needs design work (Survey to drawings), and the dates agreed
     when the deposit is paid (On site). */
  "alcove-three-steps": {
    label:
      "A diagram of the three steps, left to right, each with a drawn icon. Book, a calendar: typically 4 to 8 weeks. Survey, a measuring tape: a week for drawings where needed. On site, a try square: dates agreed when the deposit is paid.",
    viewBox: "0 0 320 140",
    markup: [
      ...STEPS.map((s) => glyph(s.icon, s.x, 24, 0.82)),
      // Arrows between the icons, in the drawings' green
      '<path class="g" d="M85 24H129M123 19L129 24L123 29"/>',
      '<path class="g" d="M191 24H235M229 19L235 24L229 29"/>',
      ...STEPS.map((s) => words(s.x, 70, s.name, 16, true) + s.lines.map((l, i) => words(s.x, 92 + i * 17, l, 13)).join("")),
    ].join(""),
  },
};
