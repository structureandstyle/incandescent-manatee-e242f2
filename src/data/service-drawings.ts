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

/* The walk-in page's three steps (7 Dec 2026): the same diagram, with the
   words of its own rows. Booked ahead is q07 ("Lead time typically 4 to 8
   weeks"); Survey to drawings and On site are his walk-in rows of 6 Sep 2026
   ("Where design drawings are required, these are prepared for review ...";
   "Installation typically takes around 3 to 5 days ..."). */
const WALKIN_STEPS: { x: number; icon: string; name: string; lines: string[] }[] = [
  { x: 54, icon: "calendar", name: "Book", lines: ["typically", "4 to 8 weeks"] },
  { x: 160, icon: "tape", name: "Survey", lines: ["drawings for", "your review", "where required"] },
  { x: 266, icon: "square", name: "On site", lines: ["typically", "around 3 to 5", "days"] },
];

/* The fitted wardrobes page's three steps (8 Dec 2026): the same diagram, with
   the words of its own rows, his of 6 Sep 2026 (site.ts): Booked ahead is q07
   ("Typically 4 to 8 weeks"), Survey to drawings "the quotation and any
   required drawings are prepared for review", On site "Typically 2 to 3 days
   for a straightforward fitted wardrobe". */
const FITTED_STEPS: { x: number; icon: string; name: string; lines: string[] }[] = [
  { x: 54, icon: "calendar", name: "Book", lines: ["typically", "4 to 8 weeks"] },
  /* "any required" kept (an independent check, 8 Dec): his row makes the
     drawings conditional, and the walk-in diagram keeps its "where required". */
  { x: 160, icon: "tape", name: "Survey", lines: ["quotation and", "any required", "drawings"] },
  { x: 266, icon: "square", name: "On site", lines: ["typically", "2 to 3 days"] },
];

/* The walk-in page's layouts (7 Dec 2026), the four the words name, as plan
   views: the room from above with its door in the bottom wall, the storage
   runs shaded green along the walls. No sizes, as his room sizes are still
   open questions. Each room is 136 x 84, two to a row. */
const ROOM_W = 136;
const ROOM_H = 84;
const DEPTH = 14;
const room = (x: number, y: number, runs: ("top" | "left" | "right" | "island")[], name: string) => {
  const r = (rx: number, ry: number, w: number, h: number) =>
    `<rect class="gw" x="${rx}" y="${ry}" width="${w}" height="${h}"/><rect class="gt" x="${rx}" y="${ry}" width="${w}" height="${h}"/>`;
  const top = runs.includes("top");
  const shapes = runs.map((run) => {
    if (run === "top") return r(x + 3, y + 3, ROOM_W - 6, DEPTH);
    const from = top ? y + 3 + DEPTH : y + 3;
    const to = y + ROOM_H - 3;
    if (run === "left") return r(x + 3, from, DEPTH, to - from);
    if (run === "right") return r(x + ROOM_W - 3 - DEPTH, from, DEPTH, to - from);
    return r(x + ROOM_W / 2 - 20, y + 30, 40, 16);
  });
  // The walls, with a door opening in the bottom wall, its leaf and swing.
  const d0 = x + 54;
  const d1 = x + 82;
  const walls = `<path class="k" d="M${d0} ${y + ROOM_H}H${x}V${y}H${x + ROOM_W}V${y + ROOM_H}H${d1}"/>`;
  const door = `<path class="t" d="M${d0} ${y + ROOM_H}V${y + ROOM_H - 28}"/><path class="h" d="M${d0} ${y + ROOM_H - 28}A28 28 0 0 1 ${d1} ${y + ROOM_H}"/>`;
  return shapes.join("") + walls + door + words(x + ROOM_W / 2, y + ROOM_H + 22, name, 14, true);
};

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
  /* "How long does it take?" on /walk-in-wardrobes/, as on the alcove page
     (Denis's pattern, 7 Dec 2026), with this page's own rows. */
  "walk-in-three-steps": {
    label:
      "A diagram of the three steps, left to right, each with a drawn icon. Book, a calendar: typically 4 to 8 weeks. Survey, a measuring tape: drawings for your review where required. On site, a try square: typically around 3 to 5 days.",
    viewBox: "0 0 320 140",
    markup: [
      ...WALKIN_STEPS.map((s) => glyph(s.icon, s.x, 24, 0.82)),
      '<path class="g" d="M85 24H129M123 19L129 24L123 29"/>',
      '<path class="g" d="M191 24H235M229 19L235 24L229 29"/>',
      ...WALKIN_STEPS.map((s) => words(s.x, 70, s.name, 16, true) + s.lines.map((l, i) => words(s.x, 92 + i * 17, l, 13)).join("")),
    ].join(""),
  },
  /* "How long does it take?" on /fitted-wardrobes/, as on the alcove and
     walk-in pages (the planning session, 8 Dec 2026), with this page's rows. */
  "fitted-three-steps": {
    label:
      "A diagram of the three steps, left to right, each with a drawn icon. Book, a calendar: typically 4 to 8 weeks. Survey, a measuring tape: the quotation and any required drawings. On site, a try square: typically 2 to 3 days.",
    viewBox: "0 0 320 140",
    markup: [
      ...FITTED_STEPS.map((s) => glyph(s.icon, s.x, 24, 0.82)),
      '<path class="g" d="M85 24H129M123 19L129 24L123 29"/>',
      '<path class="g" d="M191 24H235M229 19L235 24L229 29"/>',
      ...FITTED_STEPS.map((s) => words(s.x, 70, s.name, 16, true) + s.lines.map((l, i) => words(s.x, 92 + i * 17, l, 13)).join("")),
    ].join(""),
  },
  /* The layouts section on /walk-in-wardrobes/ (Denis's "draw a plan
     ourselves", 6 Dec 2026, applied to the walk-in page on 7 Dec): the four
     layouts its words name, in the same order. */
  "walk-in-layouts": {
    label:
      "Four plan views of a walk-in room from above, each with its door in the bottom wall and the storage shaded green. Single wall: storage along the back wall. L-shape: along the back and left walls. U-shape: along the back, left and right walls. Island: along the left and right walls, with a unit in the middle.",
    viewBox: "0 0 320 244",
    markup: [
      room(14, 8, ["top"], "Single wall"),
      room(170, 8, ["top", "left"], "L-shape"),
      room(14, 128, ["top", "left", "right"], "U-shape"),
      room(170, 128, ["left", "right", "island"], "Island"),
    ].join(""),
  },
};
