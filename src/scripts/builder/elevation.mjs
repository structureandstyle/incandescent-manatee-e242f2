/**
 * THE DESIGN AS A FLAT DRAWING, straight on (19 Nov 2026).
 *
 * The builder shows this the moment the page opens, before any 3D has loaded,
 * and keeps showing it wherever 3D cannot run: an old phone, a browser with
 * graphics switched off, a lost graphics context. It is drawn from the same
 * describe() as the 3D view and the price, so the two pictures cannot disagree.
 *
 * Returns SVG markup as a string. No page and no library, so the tests run it.
 * Sizes are millimetres: one unit in the drawing is one millimetre on the wall.
 */
import { MIDRAIL_OVER_MM, WALL_FILLER_MM, accessoryPlaces, colourOf, describe, doorCounts } from "./model.mjs";

const INK = "#221D18";
const PLINTH = 100;
const TOP_FILL = 60;
const WALL_FILL = WALL_FILLER_MM; // what the price takes off the run for each wall (model.mjs)
const END = 18;

const n = (v) => Math.round(v * 10) / 10;
const rect = (x, y, w, h, attrs = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${attrs}/>`;
const line = (x1, y1, x2, y2, attrs = "") => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${attrs}/>`;
/** The handles' metal, as chosen. */
const METAL = { brass: "#B08D57", black: "#1F1E1D", chrome: "#BFC3C7" };

/**
 * A door seen from the front: the slab; a Shaker panel (slim or standard),
 * tongue and groove lines about every 100mm or reeds about every 26mm; its
 * handle, in the metal chosen.
 */
function door(s, x, y, w, h, fill, handleSide, handleY, midrail) {
  let out = rect(x, y, w, h, `fill="${fill}" stroke="${INK}" stroke-width="6"`);
  if (s.door === "shaker" || s.door === "slim") {
    const f = s.door === "slim" ? Math.min(45, w * 0.12) : Math.min(75, w * 0.22);
    const panel = `fill="none" stroke="${INK}" stroke-width="4" opacity=".55"`;
    // The priced door is 3mm shorter than the drawn one (its reveals): with no price book handed in,
    // MIDRAIL_OVER_MM on that height, as the price book's MIDRAIL_OVER is read.
    if (midrail ?? h - 3 > MIDRAIL_OVER_MM) {
      // A tall door's mid rail, the small panel below it, as in the 3D view (scene.mjs MID_RAIL), on
      // the doors the price gives one (doorCounts).
      const rail = y + h - h * 0.34;
      out += rect(x + f, y + f, w - 2 * f, rail - f / 2 - y - f, panel);
      out += rect(x + f, rail + f / 2, w - 2 * f, y + h - f - rail - f / 2, panel);
    } else {
      out += rect(x + f, y + f, w - 2 * f, h - 2 * f, panel);
    }
  } else if (s.door === "tg" || s.door === "fluted") {
    // A dark line and a pale one beside it, so the relief reads on a dark finish as well as a light one.
    const tg = s.door === "tg";
    const count = Math.max(2, Math.round(w / (tg ? 100 : 26)));
    const dark = tg ? `stroke="${INK}" stroke-width="3" opacity=".5"` : `stroke="${INK}" stroke-width="2.5" opacity=".38"`;
    const pale = `stroke="#FFFFFF" stroke-width="${tg ? 3 : 2.5}" opacity="${tg ? ".22" : ".2"}"`;
    for (let i = 1; i < count; i++) {
      const gx = x + (w * i) / count;
      out += line(gx, y + 3, gx, y + h - 3, dark) + line(gx + (tg ? 4 : 5), y + 3, gx + (tg ? 4 : 5), y + h - 3, pale);
    }
  }
  if (s.handle !== "none" && handleSide) {
    const metal = METAL[s.handleFinish] ?? METAL.brass;
    const hx = handleSide === "right" ? x + w - 40 : x + 40;
    // A long bar or an edge pull is kept on the door, however short it is.
    const within = (c, len, margin) => Math.min(Math.max(c, y + len / 2 + margin), y + h - len / 2 - margin);
    const bar = (bx, cy, len, width) =>
      line(bx, cy - len / 2, bx, cy + len / 2, `stroke="${INK}" stroke-width="${width + 5}" stroke-linecap="round" opacity=".5"`) +
      line(bx, cy - len / 2, bx, cy + len / 2, `stroke="${metal}" stroke-width="${width}" stroke-linecap="round"`);
    if (s.handle === "knob") {
      out += `<circle cx="${n(hx)}" cy="${n(handleY)}" r="14" fill="${metal}" stroke="${INK}" stroke-width="3"/>`;
    } else if (s.handle === "routed") {
      // A recess routed into the face, near the free edge.
      const len = Math.min(320, h * 0.42);
      const sx = handleSide === "right" ? x + w - 32 : x + 32;
      const cy = within(handleY, len, 60);
      out += line(sx, cy - len / 2, sx, cy + len / 2, `stroke="${INK}" stroke-width="22" stroke-linecap="round" opacity=".5"`);
    } else if (s.handle === "edge") {
      const len = Math.min(300, h * 0.4);
      out += bar(handleSide === "right" ? x + w - 8 : x + 8, within(handleY, len, 50), len, 9);
    } else if (s.handle === "longbar") {
      const len = Math.min(600, h * 0.62);
      out += bar(hx, within(handleY, len, 60), len, 12);
    } else {
      out += bar(hx, handleY, 200, 12);
    }
  }
  return out;
}

/** A measurement beside the drawing: a thin line with ticks and the figure in millimetres. */
function measure(x1, y1, x2, y2, label, size) {
  const horizontal = y1 === y2;
  const tick = size * 0.5;
  const mid = horizontal
    ? `<text x="${n((x1 + x2) / 2)}" y="${n(y1 + size * 1.5)}" text-anchor="middle">${label}</text>`
    : `<text x="${n(x1 - size * 0.7)}" y="${n((y1 + y2) / 2)}" text-anchor="middle" transform="rotate(-90 ${n(x1 - size * 0.7)} ${n((y1 + y2) / 2)})">${label}</text>`;
  const ticks = horizontal
    ? line(x1, y1 - tick, x1, y1 + tick) + line(x2, y2 - tick, x2, y2 + tick)
    : line(x1 - tick, y1, x1 + tick, y1) + line(x2 - tick, y2, x2 + tick, y2);
  return `<g class="dyo-measure" stroke="${INK}" stroke-width="3" fill="${INK}" font-size="${size}" opacity=".7">${line(x1, y1, x2, y2)}${ticks}${mid.replace("<text", '<text stroke="none"')}</g>`;
}

/**
 * @param {object} design  any design; it is normalised first.
 * @param {{ open?: boolean }} [options]  open: doors off, the inside shown.
 */
export function elevationSvg(design, { open = false, prices = null } = {}) {
  const s = describe(design);
  // Each section's or alcove's doors as the price has them (a midrail or not), with a price book.
  const priced = doorCounts(design, prices);
  const fill = colourOf(s).hex;
  // The inside, open, in its own finish (chosen apart from the outside).
  const insideFill = { oakeffect: "#C8A77C", oak: "#C19A66", match: fill }[s.insideFinish] ?? "#E9E3D6";
  const wallHatch = `stroke="${INK}" stroke-width="8"`;
  let body = "";
  let W, H;
  // Measurement lettering, in drawing units. It grows with a wide design, so the
  // figures stay readable when a long run is shrunk to fit the picture.
  const letter = () => Math.round(Math.min(96, Math.max(62, W * 0.017)));

  if (s.unit === "wardrobe") {
    W = s.w; H = s.h;
    const wallL = s.fit === "both" || s.fit === "left";
    const wallR = s.fit === "both" || s.fit === "right";
    const mL = wallL ? WALL_FILL : END, mR = wallR ? WALL_FILL : END;
    const iw = W - mL - mR;
    const dw = iw / s.doors;
    const top = TOP_FILL, bottom = H - PLINTH;
    // Ceiling and floor, and the walls the run meets.
    body += line(-260, 0, W + 260, 0, wallHatch) + line(-260, H, W + 260, H, wallHatch);
    if (wallL) body += line(0, 0, 0, H, wallHatch);
    if (wallR) body += line(W, 0, W, H, wallHatch);
    // Fillers or end panels, the strip under the ceiling, the plinth.
    body += rect(0, 0, mL, H, `fill="${fill}" stroke="${INK}" stroke-width="4"`);
    body += rect(W - mR, 0, mR, H, `fill="${fill}" stroke="${INK}" stroke-width="4"`);
    body += rect(mL, 0, iw, top, `fill="${fill}" stroke="${INK}" stroke-width="4"`);
    body += rect(mL, bottom, iw, PLINTH, `fill="${INK}" opacity=".85"`);
    if (!open) {
      let i = 0;
      const handleY = bottom - Math.min(1050, (bottom - top) * 0.48);
      s.sections.forEach((count, si) => {
        for (let k = 0; k < count; k++, i++) {
          const side = count === 2 ? (k === 0 ? "right" : "left") : "left";
          body += door(s, mL + i * dw, top, dw, bottom - top, fill, side, handleY, priced?.[si]?.midrail);
        }
      });
    } else {
      body += rect(mL, top, iw, bottom - top, `fill="${insideFill}" stroke="${INK}" stroke-width="6"`);
      // The jewellery drawer at waist height, in the section the price and the 3D view put it in (accessoryPlaces).
      const jewelleryAt = accessoryPlaces(s).jewellery;
      let x = mL;
      s.sections.forEach((count, si) => {
        const sw = count * dw;
        // Two boards back to back between sections: each section is its own box, as it is priced.
        if (si) body += rect(x - END, top, 2 * END, bottom - top, `fill="${insideFill}" stroke="${INK}" stroke-width="4"`);
        const a = x + 30, b = x + sw - 30;
        const shelf = (y) => line(x, y, x + sw, y, `stroke="${INK}" stroke-width="6"`);
        const rail = (y, len) => {
          let o = line(a, y, b, y, `stroke="${INK}" stroke-width="10" stroke-linecap="round"`);
          for (let hx = a + 50; hx < b - 20; hx += 62) o += line(hx, y + 14, hx, y + len, `stroke="${INK}" stroke-width="22" opacity=".28" stroke-linecap="round"`);
          return o;
        };
        const drawers = () => {
          let o = "";
          for (let k = 0; k < 3; k++) o += rect(x + 12, bottom - (k + 1) * 200, sw - 24, 194, `fill="#D8D0BF" stroke="${INK}" stroke-width="4"`);
          return o + shelf(bottom - 600);
        };
        const span = bottom - top;
        const kind = s.inside[si];
        if (kind === "hang") body += shelf(top + 300) + rail(top + 360, Math.min(1300, span - 480));
        else if (kind === "double") body += rail(top + 80, Math.min(950, span * 0.5 - 180)) + rail(top + span * 0.5, Math.min(950, span * 0.5 - 140));
        else if (kind === "hang-shelves") {
          const mid = bottom - span * 0.44;
          body += shelf(mid) + rail(top + 80, Math.min(1000, mid - top - 220)) + shelf(mid + (bottom - mid) / 3) + shelf(mid + (2 * (bottom - mid)) / 3);
        } else if (kind === "shelves") for (let k = 1; k <= 5; k++) body += shelf(top + (span * k) / 6);
        else if (kind === "hang-drawers") body += drawers() + rail(top + 80, Math.min(1200, span - 820));
        else { body += drawers(); for (let k = 1; k <= 3; k++) body += shelf(top + ((span - 600) * k) / 4); }
        if (si === jewelleryAt) {
          // Its top a little under waist height: under the hanging's shelf, over the drawers, or low down.
          const at = kind === "hang-shelves" ? bottom - span * 0.44 + 10
            : kind === "shelves" ? bottom - 1000
            : kind === "shelves-drawers" || kind === "hang-drawers" ? bottom - 710
            : bottom - 110;
          body += rect(x + 14, at, sw - 28, 90, `fill="#D8D0BF" stroke="${INK}" stroke-width="4"`)
            + line(x + sw / 2 - 60, at + 45, x + sw / 2 + 60, at + 45, `stroke="${INK}" stroke-width="8" stroke-linecap="round" opacity=".6"`);
        }
        x += sw;
      });
    }
    body += measure(0, H + 150, W, H + 150, `${s.w} mm`, letter());
    body += measure(-150, 0, -150, H, `${s.h} mm`, letter());
  } else {
    const widths = s.count === 2 ? [s.wl, s.wr] : [s.wl, s.wl];
    W = widths[0] + s.breast + widths[1]; H = s.h;
    const bx = widths[0]; // where the chimney breast starts
    body += line(0, 0, W, 0, wallHatch) + line(0, H, W, H, wallHatch) + line(0, 0, 0, H, wallHatch) + line(W, 0, W, H, wallHatch);
    // The chimney breast and a plain fireplace.
    body += rect(bx, 0, s.breast, H, `fill="#F4F0E6" stroke="${INK}" stroke-width="6"`);
    const fw = Math.min(620, s.breast - 500), fh = 720, fx = bx + (s.breast - fw) / 2;
    body += rect(fx - 140, H - fh - 120, fw + 280, fh + 120, `fill="#E2DCCD" stroke="${INK}" stroke-width="4"`);
    body += rect(fx, H - fh, fw, fh, `fill="${INK}" opacity=".85"`);
    body += rect(fx - 220, H - fh - 165, fw + 440, 45, `fill="#E2DCCD" stroke="${INK}" stroke-width="4"`);
    const unit = (x0, aw, which) => {
      let o = "";
      const baseTop = H - s.base;
      o += rect(x0, baseTop, aw, 25, `fill="${fill}" stroke="${INK}" stroke-width="4"`);
      o += rect(x0, H - PLINTH, aw, PLINTH, `fill="${INK}" opacity=".85"`);
      let dTop = baseTop + 25;
      if (s.extras.includes("drawers")) {
        // 200mm, the drawer front the price uses (DRAWER_FRONT_DEFAULT).
        o += rect(x0 + 20, dTop, aw - 40, 200, `fill="${fill}" stroke="${INK}" stroke-width="6"`);
        dTop += 204;
      }
      const dh = H - PLINTH - dTop, dw = (aw - 40) / 2;
      if (!open) {
        o += door(s, x0 + 20, dTop, dw, dh, fill, "right", dTop + 120, priced?.[which]?.midrail);
        o += door(s, x0 + 20 + dw, dTop, dw, dh, fill, "left", dTop + 120, priced?.[which]?.midrail);
      } else {
        o += rect(x0 + 20, dTop, aw - 40, dh, `fill="${insideFill}" stroke="${INK}" stroke-width="6"`) + line(x0 + 20, dTop + dh / 2, x0 + aw - 20, dTop + dh / 2, `stroke="${INK}" stroke-width="6"`);
      }
      const step = s.shelves ? (s.h - s.base - 280) / s.shelves : 0;
      for (let k = 1; k <= s.shelves; k++) o += rect(x0, baseTop - step * k, aw, 30, `fill="${fill}" stroke="${INK}" stroke-width="4"`);
      return o;
    };
    body += unit(0, widths[0], 0);
    if (s.count === 2) body += unit(bx + s.breast, widths[1], 1);
    body += measure(0, H + 150, widths[0], H + 150, `${s.wl} mm`, letter());
    if (s.count === 2) body += measure(bx + s.breast, H + 150, W, H + 150, `${s.wr} mm`, letter());
    body += measure(-150, 0, -150, H, `${s.h} mm`, letter());
  }

  const pad = 330;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-140} ${n(W + pad * 2)} ${n(H + 140 + 330)}" fill="none" font-family="'Spline Sans Mono','Courier New',monospace" aria-hidden="true" focusable="false">${body}</svg>`;
}
