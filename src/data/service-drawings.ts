/**
 * Line drawings for the service pages, beside a section's lead (6 Dec 2026).
 * The area pages' format (area-drawings.ts): 320 x 240, inner markup only,
 * every element one class from k, t, h, g, gt, f, pf, gw, prefixed "ad-" at
 * render and styled globally in styles/site-layout.css, so a page that shows
 * no drawing gains no CSS. No text and no figures on a drawing.
 *
 * NEW drawings only: none reuses an area page's (ops SS_KASPAR_REVIEW_RULES.md
 * K22). Drawn the way he builds (K21): doors in one plane with narrow gaps,
 * nothing stored on the shelves, the cornice carried across the wall.
 */
export const SERVICE_DRAWINGS: Record<string, { markup: string; label: string }> = {
  /* "How long does it take?" on /alcove-units/: the design drawing the design
     week produces, a front view with the plan from above it lines up with.
     Denis, on demo A, 6 Dec 2026: "here maybe instead of a picture we draw a
     plan ourselves". The green is the one idea: each unit fills its recess. */
  "alcove-design-drawing": {
    label:
      "A design drawing of a pair of alcove units either side of a chimney breast. Above, the front view: in each alcove, a two-door cupboard with three open shelves above it. The shelves run up to a cornice carried across the whole wall, and the chimney breast has a fireplace with a mantel shelf. Below, the plan from above: each unit fills its recess between the side wall and the chimney breast, shaded green.",
    markup: [
      // Front view: ceiling, floor and side walls, the cornice carried across
      '<path class="h" d="M8 10H312M8 150H312M12 10V150M308 10V150"/>',
      '<path class="t" d="M12 14H308M12 18H308"/>',
      // The chimney breast, mantel and fireplace
      '<path class="k" d="M124 18V150M196 18V150"/>',
      '<rect class="k" x="130" y="96" width="60" height="4"/>',
      '<path class="k" d="M136 100V150M184 100V150"/>',
      '<path class="t" d="M146 150V114H174V150"/>',
      // Left unit: open shelves to the cornice, a two-door cupboard, recessed plinth
      '<path class="t" d="M16 18V100M120 18V100"/>',
      '<path class="k" d="M16 40H120M16 60H120M16 80H120"/>',
      '<rect class="k" x="12" y="100" width="112" height="4"/>',
      '<path class="t" d="M14 105H66.5V145H14ZM67.5 105H122V145H67.5Z"/>',
      '<path class="t" d="M16 147H120"/>',
      '<circle class="f" cx="62" cy="111" r="1.3"/><circle class="f" cx="72" cy="111" r="1.3"/>',
      // Right unit, the same
      '<path class="t" d="M200 18V100M304 18V100"/>',
      '<path class="k" d="M200 40H304M200 60H304M200 80H304"/>',
      '<rect class="k" x="196" y="100" width="112" height="4"/>',
      '<path class="t" d="M198 105H250.5V145H198ZM251.5 105H306V145H251.5Z"/>',
      '<path class="t" d="M200 147H304"/>',
      '<circle class="f" cx="246" cy="111" r="1.3"/><circle class="f" cx="256" cy="111" r="1.3"/>',
      // Plan from above, lined up under the front view: the units fill each recess
      '<path class="h" d="M12 172V230M308 172V230"/>',
      '<rect class="gw" x="12" y="176" width="112" height="30"/>',
      '<rect class="gw" x="196" y="176" width="112" height="30"/>',
      '<path class="k" d="M12 176H124V206H196V176H308"/>',
      '<path class="k" d="M12 206H124M196 206H308"/>',
      '<path class="t" d="M146 206V194H174V206M134 206V214H186V206"/>',
    ].join(""),
  },
};
