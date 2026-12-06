/**
 * Line drawings for the service pages, beside a section's lead (6 Dec 2026).
 * The area pages' format (area-drawings.ts): 320 x 240, inner markup only,
 * every element one class from k, t, h, g, gt, f, pf, gw, prefixed "ad-" at
 * render and styled globally in styles/site-layout.css, so a page that shows
 * no drawing gains no CSS. No text and no figures on a drawing, except a
 * diagram's few words, set as SVG text in the page's own font and colour.
 *
 * NEW drawings only: none reuses an area page's (ops SS_KASPAR_REVIEW_RULES.md
 * K22). Drawn the way he builds (K21): doors in one plane with narrow gaps,
 * nothing stored on the shelves, the cornice carried across the wall.
 */
export const SERVICE_DRAWINGS: Record<string, { markup: string; label: string; viewBox?: string }> = {
  /* "How long does it take?" on /alcove-units/: its three rows, Booked ahead,
     Survey to drawings and On site, as three steps. Denis, on the review link,
     6 Dec 2026: "replace this drawing with a diagram ... Book - Survey - On
     site". It replaced the pair-of-alcoves design drawing of the same day.
     The words under each step come from its row: "typically 4 to 8 weeks"
     (Booked ahead), one week for drawings where the project needs design
     work (Survey to drawings), and the dates agreed when the deposit is paid
     (On site). */
  "alcove-three-steps": {
    label:
      "A diagram of the three steps, left to right. Book: typically 4 to 8 weeks. Survey: a week for drawings where needed. On site: dates agreed when the deposit is paid.",
    viewBox: "0 0 320 136",
    markup: [
      // The three steps, left to right, each a ring on a line, joined by arrows
      '<circle class="gw" cx="54" cy="24" r="13"/><circle class="k" cx="54" cy="24" r="13"/>',
      '<circle class="gw" cx="160" cy="24" r="13"/><circle class="k" cx="160" cy="24" r="13"/>',
      '<circle class="gw" cx="266" cy="24" r="13"/><circle class="k" cx="266" cy="24" r="13"/>',
      '<path class="g" d="M73 24H141M135 19L141 24L135 29"/>',
      '<path class="g" d="M179 24H247M241 19L247 24L241 29"/>',
      // Each step's name, then a few words from its row (no new figures)
      '<text x="54" y="62" text-anchor="middle" font-size="16" font-weight="600" fill="currentColor">Book</text><text x="54" y="84" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".72">typically</text><text x="54" y="101" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".72">4 to 8 weeks</text>',
      '<text x="160" y="62" text-anchor="middle" font-size="16" font-weight="600" fill="currentColor">Survey</text><text x="160" y="84" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".72">a week for</text><text x="160" y="101" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".72">drawings where</text><text x="160" y="118" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".72">needed</text>',
      '<text x="266" y="62" text-anchor="middle" font-size="16" font-weight="600" fill="currentColor">On site</text><text x="266" y="84" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".72">dates agreed</text><text x="266" y="101" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".72">when the deposit</text><text x="266" y="118" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".72">is paid</text>',
    ].join(""),
  },
};
