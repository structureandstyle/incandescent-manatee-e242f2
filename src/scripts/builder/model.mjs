/**
 * THE DESIGN-YOUR-OWN BUILDER: its rules, with no page and no 3D in them
 * (19 Nov 2026, src/pages/design-your-own.astro). Everything here is plain
 * data in, plain data out, so the tests can run it (tests/builder-model.test.mjs)
 * and the 3D view, the price line and the enquiry text all read one answer.
 *
 * THE PRICE IS NEVER TYPED HERE. The page hands in the guide starting prices
 * it read from the cost guide's own tables (src/data/service-copy.ts, through
 * src/data/builder.ts), and the extras' guide prices beside them. This file
 * decides how a design's figure is made up from those, line by line.
 *
 * His published steps, the ones the cost guide's columns name:
 *   up to 1.2m is 2 doors, up to 1.8m is 3 doors, up to 2.4m is 4 doors;
 *   a pair of alcove units, each up to about 1m wide.
 * Past those, every size still gets a figure (a founder, 19 Nov 2026), worked
 * out from his own (see guidePrice). Every extra adds its own line.
 *
 * DEFAULTS STANDING IN FOR FACTS ONLY KASPAR HOLDS (the brief lists them):
 * the height range, the door styles, and which insides count as the
 * "straightforward internal layout" his starting price names. Each is one
 * constant below.
 */

import { accessoryPlaces, doorsAsPriced, hingesPerDoor, prepare, priceDesign } from "./costing.mjs";

/** Where each wardrobe accessory goes, one of each: the picture and the price both read it (costing.mjs). */
export { accessoryPlaces };

/**
 * The scribed filler against a wall, in mm, as the picture and the flat drawing draw it: the
 * width the price book's builder rules take off the run for each wall (wardrobe.fillerTakes).
 * It was drawn 40 while the run took 50 (18 Dec 2026), so the doors drawn and the doors priced
 * differed by about 10mm. tests/builder-costing.test.mjs checks the two still agree. The filler
 * is cut from a wider blank (FILLER_W) and scribed down to this on site.
 */
export const WALL_FILLER_MM = 50;

/**
 * Finishes made in flat doors only: melamine (18 Dec 2026). A Shaker, tongue and groove or
 * fluted door is not made in melamine board, yet the page offered and priced one. The door
 * styles other than flat are not shown for it, and any design in it has flat doors.
 */
export const FLAT_ONLY = new Set([0]);

/** Millimetres. The picture and the wording both take these as given. */
export const LIMITS = {
  wardrobe: { w: [600, 4800], h: [1800, 3000], d: [450, 700] },
  alcove: { w: [400, 1500], h: [1800, 3000], d: [200, 600], breast: [800, 2400], base: [600, 1100], shelves: [0, 6] },
};

/** The widest run and the widest alcove his published prices cover. */
export const PRICED_WARDROBE_MAX = 2400;
export const PRICED_ALCOVE_MAX = 1000;
/** Three open shelves above each base cupboard are in his alcove price. */
export const ALCOVE_SHELVES_INCLUDED = 3;

export const FITS = [
  { id: "both", label: "Wall to wall", text: "wall to wall" },
  { id: "left", label: "A wall on the left", text: "against a wall on the left, open on the right" },
  { id: "right", label: "A wall on the right", text: "against a wall on the right, open on the left" },
  { id: "none", label: "Open both ends", text: "open at both ends" },
];

/*
 * Door styles, handles and handle finishes. Slim Shaker, tongue and groove,
 * fluted, long bars, edge pulls and the three finishes were added on 19 Nov
 * 2026 (a founder: "Add more styles"); their words are a copy agent's. S&S's
 * own site lists fluted and grooved MDF among its panels, but how Kaspar makes
 * each style is one of the questions for him.
 */
export const DOORS = [
  { id: "shaker", label: "Shaker", text: "Shaker-style doors" },
  { id: "flat", label: "Flat", text: "flat doors" },
  { id: "slim", label: "Slim Shaker", text: "slim Shaker doors" },
  { id: "tg", label: "Tongue and groove", text: "tongue and groove doors" },
  { id: "fluted", label: "Fluted", text: "fluted doors" },
];

export const HANDLES = [
  { id: "knob", label: "Knobs", text: "knobs" },
  { id: "bar", label: "Bar handles", text: "bar handles" },
  { id: "longbar", label: "Long bar handles", text: "long bar handles" },
  { id: "edge", label: "Edge pulls", text: "edge pulls" },
  // A founder's review, 19 Nov 2026: "we can also add routed, so handless but with reccess".
  { id: "routed", label: "Recessed pulls", text: "recessed pulls routed into the doors" },
  { id: "none", label: "None, push to open", text: "no handles, push to open" },
];
/** Handles with no metal: no handle finish to choose or to name. */
export const NO_METAL = new Set(["routed", "none"]);

/**
 * The finish inside, chosen apart from the outside (a founder's review, 19 Nov
 * 2026: "maybe i want externally spray painted and internally i want oak
 * veneered"). Words: a copy agent's. How each is priced: the price book's
 * builder rules, insideFinishes.
 */
export const INSIDE_FINISHES = [
  { id: "white", label: "White melamine", text: "white melamine" },
  { id: "oakeffect", label: "Oak-effect melamine", text: "oak-effect melamine" },
  { id: "oak", label: "Oak veneer", text: "oak veneer, lacquered" },
  { id: "match", label: "Same as outside", text: "the same finish as the outside" },
];

/** The metal of the handles. The three cost the same (price book note 04), so the choice never moves the price. */
export const HANDLE_FINISHES = [
  { id: "brass", label: "Brushed brass", text: "brushed brass" },
  { id: "black", label: "Matt black", text: "matt black" },
  { id: "chrome", label: "Polished chrome", text: "polished chrome" },
];

/**
 * What goes inside one section. `extra` names what his starting price does
 * not cover (the cost guide: drawers are priced separately): guidePrice adds
 * those drawers as their own line.
 */
export const INSIDES = [
  { id: "hang", label: "Long hanging", text: "long hanging with a shelf above" },
  { id: "double", label: "Double hanging", text: "double hanging" },
  { id: "hang-shelves", label: "Hanging over shelves", text: "hanging over shelves" },
  { id: "shelves", label: "Shelves", text: "shelves top to bottom" },
  { id: "hang-drawers", label: "Hanging over drawers", text: "hanging over three drawers", extra: "drawers" },
  { id: "shelves-drawers", label: "Shelves over drawers", text: "shelves over three drawers", extra: "drawers" },
];

/** Priced separately to the specification, in the cost guide's own words; each adds its line in guidePrice. */
export const EXTRAS = {
  wardrobe: [
    { id: "lighting", label: "Integrated lighting", text: "integrated lighting" },
    { id: "mirror", label: "A mirror inside a door", text: "a mirror inside a door" },
    { id: "shoes", label: "Shoe storage", text: "shoe storage" },
    // Pull-out accessories became a choice (a founder's review, 19 Nov 2026: usually a drawer at
    // waist height, for watches, jewellery, ties and so on). A link that still says "pullouts"
    // opens with the trouser rail, which is what that extra drew and priced (normalise).
    { id: "jewellery", label: "Jewellery drawer", text: "a waist-height drawer with a lined tray for watches and jewellery" },
    { id: "ties", label: "Tie and belt rack", text: "a pull-out rack for ties and belts" },
    { id: "trousers", label: "Trouser rail", text: "a pull-out trouser rail" },
  ],
  alcove: [
    { id: "lighting", label: "Integrated lighting", text: "integrated lighting" },
    { id: "drawers", label: "Drawers in the base cupboards", text: "drawers in the base cupboards" },
  ],
};

/**
 * REAL COLOURS, from the ranges each finish is actually bought in (Denis, 18 Dec 2026:
 * "add more colours from real examples for all finish options"; he is flexible and uses
 * whatever the client wants). Researched 18 Dec 2026 on the makers' own pages, then
 * checked in one batch: F2F ops research/2026-12-18-ss-builder-colours/ (README there).
 * One change from a maker's value: Egger Black (U999) is drawn #141416, not its swatch's
 * #040406, which shows as a hole in the 3D picture.
 *   Melamine board: Egger's Decorative Collection 26+, a range UK joiners widely use.
 *   Hand-painted MDF: Farrow & Ball, a paint clients often ask for by name.
 *   Sprayed MDF: RAL classics a sprayer matches, and paint colours clients bring.
 *   Oak veneer: Rubio Monocoat Oil Plus 2C, shown as it looks on oak.
 * Hex values are the makers' on-screen swatches (Egger and Rubio sampled from their
 * swatch pictures; F&B from its own colour pages; RAL from published values): close,
 * never exact, and the page says so. Hand-painted and sprayed also take ANY colour on
 * the wheel (ANY_COLOUR).
 * THE ORDER IS FIXED: a saved design keeps the POSITION of its colour, so the first five
 * of each list stay in the families they had before 18 Dec (each is now its nearest real
 * colour) and new colours only ever go on the END. Index 0 is each finish's default.
 */
export const COLOURS = [
  // Melamine board (Egger)
  [
    { name: "Premium White", maker: "Egger", code: "W1000", hex: "#FBFCF4" },
    { name: "Light Grey", maker: "Egger", code: "U708", hex: "#D3CEC8" },
    { name: "Cashmere Grey", maker: "Egger", code: "U702", hex: "#D8CABD" },
    { name: "Graphite Grey", maker: "Egger", code: "U961", hex: "#403B38" },
    { name: "Natural Hamilton Oak", maker: "Egger", code: "H3303", hex: "#C09E71", grain: true },
    { name: "Porcelain White", maker: "Egger", code: "W1200", hex: "#F7F1E5" },
    { name: "Soft Beige", maker: "Egger", code: "U220", hex: "#EFE5DB" },
    { name: "Cubanit Grey", maker: "Egger", code: "U767", hex: "#897F75" },
    { name: "Dust Grey", maker: "Egger", code: "U732", hex: "#848683" },
    { name: "Black", maker: "Egger", code: "U999", hex: "#141416" },
    { name: "Sage Green", maker: "Egger", code: "U638", hex: "#C1BBA3" },
    { name: "Stone Green", maker: "Egger", code: "U665", hex: "#526261" },
    { name: "Indigo Blue", maker: "Egger", code: "U599", hex: "#282E3A" },
    { name: "White Halifax Oak", maker: "Egger", code: "H1176", hex: "#C7B49D", grain: true },
    { name: "Natural Halifax Oak", maker: "Egger", code: "H1180", hex: "#B79671", grain: true },
    { name: "Tobacco Halifax Oak", maker: "Egger", code: "H1181", hex: "#8B6E52", grain: true },
    { name: "Brown Warmia Walnut", maker: "Egger", code: "H1307", hex: "#63422E", grain: true },
  ],
  // Hand-painted MDF (Farrow & Ball)
  [
    { name: "Studio Green", maker: "Farrow & Ball", code: "No. 93", hex: "#464D4A" },
    { name: "Mizzle", maker: "Farrow & Ball", code: "No. 266", hex: "#BEC1B3" },
    { name: "Wimborne White", maker: "Farrow & Ball", code: "No. 239", hex: "#F4F2E7" },
    { name: "Elephant's Breath", maker: "Farrow & Ball", code: "No. 229", hex: "#C7BEB3" },
    { name: "Hague Blue", maker: "Farrow & Ball", code: "No. 30", hex: "#3F4D57" },
    { name: "All White", maker: "Farrow & Ball", code: "No. 2005", hex: "#F6F6F2" },
    { name: "Dimity", maker: "Farrow & Ball", code: "No. 2008", hex: "#EAE1D3" },
    { name: "Skimming Stone", maker: "Farrow & Ball", code: "No. 241", hex: "#DBD5CA" },
    { name: "Cornforth White", maker: "Farrow & Ball", code: "No. 228", hex: "#CFCBC4" },
    { name: "Jitney", maker: "Farrow & Ball", code: "No. 293", hex: "#C1B2A2" },
    { name: "Down Pipe", maker: "Farrow & Ball", code: "No. 26", hex: "#606565" },
    { name: "Treron", maker: "Farrow & Ball", code: "No. 292", hex: "#8C8C7A" },
    { name: "Green Smoke", maker: "Farrow & Ball", code: "No. 47", hex: "#6F7B71" },
    { name: "Stiffkey Blue", maker: "Farrow & Ball", code: "No. 281", hex: "#4A5B6B" },
    { name: "Inchyra Blue", maker: "Farrow & Ball", code: "No. 289", hex: "#58686A" },
    { name: "Setting Plaster", maker: "Farrow & Ball", code: "No. 231", hex: "#D9C0AE" },
    { name: "Calamine", maker: "Farrow & Ball", code: "No. 230", hex: "#E2D0CA" },
    { name: "Sulking Room Pink", maker: "Farrow & Ball", code: "No. 295", hex: "#AA8D87" },
    { name: "Off-Black", maker: "Farrow & Ball", code: "No. 57", hex: "#454749" },
  ],
  // Professionally sprayed MDF (RAL, and paint colours clients bring to a sprayer)
  [
    { name: "Pure White", maker: "RAL", code: "9010", hex: "#F4F4ED" },
    { name: "Mizzle", maker: "Farrow & Ball", code: "No. 266", hex: "#BEC1B3" },
    { name: "Fir Green", maker: "RAL", code: "6009", hex: "#213529" },
    { name: "Steel Blue", maker: "RAL", code: "5011", hex: "#1A2740" },
    { name: "Anthracite Grey", maker: "RAL", code: "7016", hex: "#363D43" },
    { name: "Traffic White", maker: "RAL", code: "9016", hex: "#F3F6F6" },
    { name: "Cream", maker: "RAL", code: "9001", hex: "#EEE9DA" },
    { name: "Telegrey 4", maker: "RAL", code: "7047", hex: "#CFD0CF" },
    { name: "Light Grey", maker: "RAL", code: "7035", hex: "#C4CACA" },
    { name: "Silk Grey", maker: "RAL", code: "7044", hex: "#BDBDB2" },
    { name: "Quartz Grey", maker: "RAL", code: "7039", hex: "#6D6B64" },
    { name: "Black Grey", maker: "RAL", code: "7021", hex: "#2E3236" },
    { name: "Jet Black", maker: "RAL", code: "9005", hex: "#151619" },
    { name: "Cornforth White", maker: "Farrow & Ball", code: "No. 228", hex: "#CFCBC4" },
    { name: "Pavilion Gray", maker: "Farrow & Ball", code: "No. 242", hex: "#C8C3BC" },
    { name: "Railings", maker: "Farrow & Ball", code: "No. 31", hex: "#45484B" },
    { name: "Hague Blue", maker: "Farrow & Ball", code: "No. 30", hex: "#3F4D57" },
    { name: "Obsidian Green", maker: "Little Greene", code: "No. 216", hex: "#3A413E" },
  ],
  // Oak veneer, stained and lacquered (Rubio Monocoat Oil Plus 2C, as it looks on oak)
  [
    { name: "Pure", maker: "Rubio Monocoat", code: "Oil Plus 2C", hex: "#BF945E", grain: true },
    { name: "Cotton White", maker: "Rubio Monocoat", code: "Oil Plus 2C", hex: "#D2B49B", grain: true },
    { name: "Walnut", maker: "Rubio Monocoat", code: "Oil Plus 2C", hex: "#A87F52", grain: true },
    { name: "Chocolate", maker: "Rubio Monocoat", code: "Oil Plus 2C", hex: "#6E4C3B", grain: true },
    { name: "Charcoal", maker: "Rubio Monocoat", code: "Oil Plus 2C", hex: "#453A31", grain: true },
    { name: "Linen", maker: "Rubio Monocoat", code: "Oil Plus 2C", hex: "#BE977A", grain: true },
    { name: "Honey", maker: "Rubio Monocoat", code: "Oil Plus 2C", hex: "#A8733A", grain: true },
    { name: "Fern", maker: "Rubio Monocoat", code: "Oil Plus 2C", hex: "#3E463D", grain: true },
    { name: "Midnight Sky", maker: "Rubio Monocoat", code: "Oil Plus 2C", hex: "#384F5C", grain: true },
  ],
];

/** "Hague Blue, Farrow & Ball No. 30": a colour as the page names it. */
export const colourLabel = (c) => (c.own
  ? c.name.replace(/^./, (x) => x.toUpperCase())
  : [c.name, [c.maker, c.code].filter(Boolean).join(" ")].filter(Boolean).join(", "));

/**
 * The finishes a visitor may also pick ANY colour for, on a colour wheel (Denis, 18 Dec
 * 2026: he paints and sprays whatever colour the client wants). Hand-painted and sprayed
 * only: melamine board and stained veneer come in a maker's range, so a wheel there
 * would promise a colour nobody sells.
 */
export const ANY_COLOUR = new Set([1, 2]);
const HEX = /^#[0-9A-F]{6}$/;
/** One mirror a door at most, and a run has eight doors at most (doorsFor). */
const MIRRORS_MAX = 8;
/** Small counts as words in what is written down (the S&S copy rules spell out one to nine). */
const COUNT_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
/** The mirror extra in words for its count: one keeps the extra's own words, more say how many. */
function mirrorWords(x, n, key) {
  if (x.id !== "mirror" || !(n > 1)) return x[key];
  const words = `${COUNT_WORDS[n] ?? n} mirrors inside doors`;
  return key === "label" ? words.replace(/^./, (c) => c.toUpperCase()) : words;
}

/**
 * The colour a design is shown in: one from the list, or the visitor's own from the
 * wheel ({ name, hex, own: true }). Everything that draws or describes a colour asks here.
 */
export function colourOf(input) {
  const s = normalise(input);
  if (s.custom) return { name: "your own colour", hex: s.custom, own: true };
  return COLOURS[s.finish][s.colour];
}

/** "Hague Blue (Farrow & Ball No. 30)", "white", or "your own colour (#7A8B6F on screen)": for the enquiry. */
export function colourWords(input) {
  const c = colourOf(input);
  if (c.own) return `${c.name} (${c.hex} on screen)`;
  const maker = [c.maker, c.code].filter(Boolean).join(" ");
  return maker ? `${c.name} (${maker})` : c.name;
}

/**
 * The designs the page opens on. LIGHTING IS ON IN BOTH (a founder, 19 Nov
 * 2026, reviewing the first build: the inside should be shown "with leds").
 * It is an extra, so its guide price is in the opening figure, on its own
 * line. A design made from anything else
 * (a link, a saved project, a part-filled form) gets only the extras it names:
 * normalise() adds none.
 */
export const DEFAULTS = {
  wardrobe: {
    unit: "wardrobe", w: 2400, h: 2400, d: 600, fit: "both", finish: 1, colour: 0, custom: "",
    door: "shaker", handle: "bar", handleFinish: "brass", insideFinish: "white", inside: ["hang", "hang-shelves"], extras: ["lighting"],
    mirrors: 0,
  },
  alcove: {
    unit: "alcove", count: 2, wl: 900, wr: 900, h: 2400, d: 350, breast: 1400, base: 850, shelves: 3,
    finish: 1, colour: 0, custom: "", door: "shaker", handle: "knob", handleFinish: "brass", insideFinish: "white", extras: ["lighting"],
  },
};

const clampInt = (value, [min, max], fallback) => {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};
const oneOf = (value, list, fallback) => (list.some((x) => x.id === value) ? value : fallback);

/** Doors for a run of this width, on his published steps, then one per 600mm. */
export function doorsFor(w) {
  if (w <= 1200) return 2;
  if (w <= 1800) return 3;
  if (w <= 2400) return 4;
  return Math.min(8, Math.ceil(w / 600));
}

/** Doors grouped into sections: pairs, with one single door when the count is odd. */
export function sectionsFor(doors) {
  const out = [];
  for (let left = doors; left > 0; left -= 2) out.push(left >= 2 ? 2 : 1);
  return out;
}

/**
 * Any input (a form, a link someone was sent, a saved project) becomes a
 * complete, valid design. Nothing that reaches the picture, the price or the
 * enquiry has skipped this.
 */
export function normalise(input = {}) {
  const src = input && typeof input === "object" ? input : {};
  const unit = src.unit === "alcove" ? "alcove" : "wardrobe";
  const base = DEFAULTS[unit];
  const finish = clampInt(src.finish, [0, COLOURS.length - 1], base.finish);
  const colour = clampInt(src.colour, [0, COLOURS[finish].length - 1], 0);
  // A colour from the wheel, kept only where that finish takes any colour (ANY_COLOUR).
  const picked = typeof src.custom === "string" ? src.custom.trim().toUpperCase() : "";
  const custom = HEX.test(picked) && ANY_COLOUR.has(finish) ? picked : "";
  const door = FLAT_ONLY.has(finish) ? "flat" : oneOf(src.door, DOORS, base.door);
  const handle = oneOf(src.handle, HANDLES, base.handle);
  const handleFinish = oneOf(src.handleFinish, HANDLE_FINISHES, base.handleFinish);
  const insideFinish = oneOf(src.insideFinish, INSIDE_FINISHES, base.insideFinish);
  const allowed = EXTRAS[unit].map((x) => x.id);
  // "pullouts" was one extra until 19 Nov 2026, drawn and priced as a trouser rail.
  const asked = Array.isArray(src.extras) ? src.extras.map((id) => (id === "pullouts" ? "trousers" : id)) : [];
  const extras = allowed.filter((id) => asked.includes(id));

  if (unit === "alcove") {
    const L = LIMITS.alcove;
    return {
      unit,
      count: Number(src.count) === 1 ? 1 : 2,
      wl: clampInt(src.wl, L.w, base.wl),
      wr: clampInt(src.wr, L.w, base.wr),
      h: clampInt(src.h, L.h, base.h),
      d: clampInt(src.d, L.d, base.d),
      breast: clampInt(src.breast, L.breast, base.breast),
      base: clampInt(src.base, L.base, base.base),
      shelves: clampInt(src.shelves, L.shelves, base.shelves),
      finish, colour, custom, door, handle, handleFinish, insideFinish, extras,
    };
  }

  const L = LIMITS.wardrobe;
  const w = clampInt(src.w, L.w, base.w);
  const doors = doorsFor(w);
  const count = sectionsFor(doors).length;
  // Mirrors inside doors, as a count (Denis, 18 Dec 2026: "+- for how many mirrors they want,
  // max 1 per door"). The extra named means one at least (a link or project from before the
  // count had the extra alone); the count alone turns the extra on (the page's minus and plus).
  // Narrowing the run takes the count down with the doors.
  const given = clampInt(src.mirrors, [0, MIRRORS_MAX], 0);
  const mirrors = Math.min(doors, asked.includes("mirror") ? Math.max(1, given) : given);
  const withMirror = allowed.filter((id) => (id === "mirror" ? mirrors > 0 : extras.includes(id)));
  const layout = Array.isArray(src.inside) ? src.inside : [];
  // A wider run has more sections than the layout it was given: the new ones
  // repeat the last choice, so widening never resets what was already picked.
  const inside = Array.from({ length: count }, (_, i) =>
    oneOf(layout[i] ?? layout[layout.length - 1], INSIDES, i % 2 ? "hang-shelves" : "hang"));
  return {
    unit, w,
    h: clampInt(src.h, L.h, base.h),
    d: clampInt(src.d, L.d, base.d),
    fit: oneOf(src.fit, FITS, base.fit),
    finish, colour, custom, door, handle, handleFinish, insideFinish, inside, extras: withMirror, mirrors,
  };
}

/** The facts the picture, the summary and the price all need about a design. */
export function describe(input) {
  const s = normalise(input);
  if (s.unit === "alcove") {
    const widths = s.count === 2 ? [s.wl, s.wr] : [s.wl];
    return { ...s, widths, doors: s.count * 2 };
  }
  const doors = doorsFor(s.w);
  return { ...s, doors, sections: sectionsFor(doors) };
}

/** The extras chosen for this design, in words, in the order the form lists them. */
export function extrasChosen(input) {
  const s = describe(input);
  return EXTRAS[s.unit].filter((x) => s.extras.includes(x.id)).map((x) => mirrorWords(x, s.mirrors, "text"));
}

export const money = (n) => "£" + Math.round(n).toLocaleString("en-GB");
const metres = (mm) => (mm / 1000).toFixed(mm % 100 ? 2 : 1).replace(/\.?0+$/, (m) => (m.includes(".") ? "" : m)) + "m";
/** Each price book is indexed once, however often a visitor changes the design. */
const ready = new WeakMap();
const prepared = (book) => {
  if (!ready.has(book)) ready.set(book, prepare(book));
  return ready.get(book);
};

/**
 * How many hinges each door has, as the price counts them: one figure per wardrobe section
 * or per alcove, in order. Null with no price book handed in; the picture then draws two.
 */
export function hingeCounts(input, prices) {
  if (!prices?.book) return null;
  return hingesPerDoor(describe(input), prepared(prices.book));
}

/** Each section's or alcove's doors as priced: { hinges, midrail }. Null with no price book. */
export function doorCounts(input, prices) {
  if (!prices?.book) return null;
  return doorsAsPriced(describe(input), prepared(prices.book));
}

/**
 * A Shaker door taller than this, in mm, has a midrail: the price book's MIDRAIL_OVER (the market
 * check, 18 Dec 2026: recommended above 1700mm). The flat drawing reads it here; the 3D view
 * asks the price (doorCounts). tests/builder-costing.test.mjs checks the two agree.
 */
export const MIDRAIL_OVER_MM = 1700;

/**
 * The guide price of a design, worked out part by part (a founder, 19 Nov
 * 2026) from the price book the page carries: `prices.book`, the selling
 * rates (src/data/builder.ts, costing.mjs). Size, finish, door style,
 * handles, the inside of every section, every shelf and every extra all move
 * it, because each changes the parts, the finishing or the fitting time.
 *
 * Returns { from, basis, lines }: the first line is the design without its
 * extras (marked `from`, a starting price), then one line per extra chosen,
 * each what adding it costs. The lines always add up to `from`. With no price
 * book handed in, `from` is null: never a guess.
 */
export function guidePrice(input, prices) {
  const s = describe(input);
  if (!prices?.book) return { from: null, basis: "", lines: [] };
  const P = prepared(prices.book);
  const at = (extras) => priceDesign({ ...s, extras }, P).price;
  const label = s.unit === "wardrobe"
    ? `Fitted wardrobe, ${metres(s.w)} wide, ${s.doors} doors`
    : s.count === 2 ? "A pair of alcove units" : "One alcove unit";
  let running = at([]);
  const lines = [{ text: label, amount: running, from: true }];
  const chosen = [];
  for (const x of EXTRAS[s.unit]) {
    if (!s.extras.includes(x.id)) continue;
    chosen.push(x.id);
    const next = at([...chosen]);
    lines.push({ text: mirrorWords(x, s.mirrors, "label"), amount: next - running });
    running = next;
  }
  return { from: running, basis: "parts", lines };
}

/** The figure line by line, for the enquiry: "(fitted wardrobe ..., from £4,500; integrated lighting, 2 sections, £300)". */
export function priceWords(p) {
  if (!p?.from || p.lines.length < 2) return "";
  return `(${p.lines.map((l) => `${l.text.replace(/^./, (c) => c.toLowerCase())}, ${l.from ? "from " : ""}${money(l.amount)}`).join("; ")})`;
}

/** One line for a list: "Fitted wardrobe, 2.4m wide, 4 doors, hand-painted MDF". */
export function title(input, finishes) {
  const s = describe(input);
  const finish = (finishes?.[s.finish] ?? "").replace(/^./, (c) => c.toLowerCase());
  if (s.unit === "alcove") {
    return (s.count === 2 ? "A pair of alcove units" : "One alcove unit") + (finish ? ", " + finish : "");
  }
  return `Fitted wardrobe, ${metres(s.w)} wide, ${s.doors} doors` + (finish ? ", " + finish : "");
}

/**
 * The design in words, for the enquiry's job box and for anyone who cannot
 * see the picture. Plain lines, no link: the caller adds that.
 */
export function specLines(input, finishes) {
  const s = describe(input);
  const finish = (finishes?.[s.finish] ?? "").replace(/^./, (c) => c.toLowerCase());
  const colour = colourWords(s);
  const door = DOORS.find((x) => x.id === s.door).text;
  // "long bar handles in matt black"; push to open and routed pulls have no metal to name.
  const handle = HANDLES.find((x) => x.id === s.handle).text +
    (NO_METAL.has(s.handle) ? "" : ` in ${HANDLE_FINISHES.find((x) => x.id === s.handleFinish).text}`);
  const insideFinish = INSIDE_FINISHES.find((x) => x.id === s.insideFinish).text;
  const lines = [];
  if (s.unit === "wardrobe") {
    const fit = FITS.find((x) => x.id === s.fit).text;
    lines.push(`Fitted wardrobe: ${s.w} wide x ${s.h} high x ${s.d} deep (mm), ${fit}.`);
    lines.push(`${s.doors} doors, ${door}, ${handle}. Finish: ${finish}, shown in ${colour}.`);
    const inside = s.inside.map((id) => INSIDES.find((x) => x.id === id).text);
    lines.push(`Inside, left to right: ${inside.join("; ")}. Inside finish: ${insideFinish}.`);
  } else {
    const sizes = s.count === 2
      ? `left alcove ${s.wl} wide, right alcove ${s.wr} wide`
      : `one alcove ${s.wl} wide`;
    lines.push(`Alcove units: ${sizes}, ${s.d} deep, ceiling ${s.h} high (mm).`);
    lines.push(`In each alcove: a base cupboard ${s.base} high with two ${door.replace(" doors", "")} doors, ${handle}, and ${s.shelves} open ${s.shelves === 1 ? "shelf" : "shelves"} above. Finish: ${finish}, shown in ${colour}. Inside the cupboards: ${insideFinish}.`);
  }
  const extras = extrasChosen(s);
  if (extras.length) lines.push(`Extras: ${extras.join(", ")}.`);
  return lines;
}

/* ---- A design in a link ---------------------------------------------------
   Short keys and a version number, so a link someone saved still opens after
   the builder changes. Whatever comes back out goes through normalise(), so a
   hand-edited link can only ever produce a valid design. A new key only ever
   goes on the END of a list: a link made before it simply lacks it, and
   normalise() fills in the default (handleFinish and insideFinish, 19 Nov 2026). */

const KEYS = {
  // "custom" (a colour from the wheel, 18 Dec 2026) on the end, so every older link still opens,
  // then "mirrors" (how many, 18 Dec 2026): a link without it opens with one if it had the extra.
  wardrobe: ["w", "h", "d", "fit", "finish", "colour", "door", "handle", "inside", "extras", "handleFinish", "insideFinish", "custom", "mirrors"],
  alcove: ["count", "wl", "wr", "h", "d", "breast", "base", "shelves", "finish", "colour", "door", "handle", "extras", "handleFinish", "insideFinish", "custom"],
};

const toBase64Url = (text) => {
  const b64 = typeof btoa === "function" ? btoa(text) : Buffer.from(text, "binary").toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromBase64Url = (code) => {
  const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
  return typeof atob === "function" ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
};

export function encode(input) {
  const s = normalise(input);
  const row = [1, s.unit === "alcove" ? "a" : "w", ...KEYS[s.unit].map((k) => s[k])];
  return toBase64Url(JSON.stringify(row));
}

/** A design from a link, or null when the code is not one of ours. */
export function decode(code) {
  try {
    const row = JSON.parse(fromBase64Url(String(code || "").trim()));
    if (!Array.isArray(row) || row[0] !== 1) return null;
    const unit = row[1] === "a" ? "alcove" : row[1] === "w" ? "wardrobe" : null;
    if (!unit) return null;
    const out = { unit };
    KEYS[unit].forEach((k, i) => { out[k] = row[i + 2]; });
    return normalise(out);
  } catch {
    return null;
  }
}

/* ---- A project: several designs and other services, one enquiry --------- */

/**
 * The words that go in the enquiry's job box. `items` are designs, `others`
 * the other services ticked, `linkFor` turns a design into its address.
 * Kept under the form's own limit of five web links: one link per design for
 * the first four, then none.
 */
export function projectText({ items = [], others = [], prices, finishes, linkFor }) {
  const out = ["Designed on the website:"];
  let known = 0;
  let unpriced = 0;
  items.forEach((item, i) => {
    const s = normalise(item);
    const p = guidePrice(s, prices);
    if (p.from) known += p.from; else unpriced += 1;
    out.push("");
    out.push(`${items.length > 1 ? `${i + 1}. ` : ""}${specLines(s, finishes).join(" ")}`);
    const parts = priceWords(p);
    out.push(p.from ? `Guide price shown: from ${money(p.from)}${parts ? ` ${parts}` : ""}.` : "No guide price shown: priced in the quotation.");
    if (linkFor && i < 4) out.push(`Open the design: ${linkFor(s)}`);
  });
  if (others.length) {
    out.push("");
    out.push(`Also wanted for the same visit: ${others.join(", ")}.`);
  }
  if (items.length > 1 && known) {
    out.push("");
    out.push(`Guide starting prices shown add up to ${money(known)}${unpriced ? ", with the rest priced in the quotation" : ""}.`);
  }
  return out.join("\n");
}

/**
 * The form's service ticks for a project. `labels` are the enquiry form's own
 * card values for the two units (the page reads them from the form's choices
 * and fails the build if either has gone), so a tick always matches a card.
 */
export function servicesFor({ items = [], others = [] }, labels) {
  const out = new Set();
  for (const item of items) out.add(labels[normalise(item).unit]);
  for (const other of others) out.add(other);
  return [...out];
}
