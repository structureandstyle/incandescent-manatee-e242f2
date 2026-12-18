/**
 * The builder's costing engine (19 Nov 2026, src/scripts/builder/costing.mjs).
 *
 * The proof that the code and the S&S pricing workbook are one set of
 * formulas: fed the workbook's own worked example and its 14 Nov figures
 * (tests/fixtures, extracted from the workbook's source), the engine returns
 * the workbook's sections and its £9,150, to the pound.
 *
 * Then the builder's side: every design gets a price; every choice moves it;
 * the selling rates the page carries give exactly the same price as the
 * private book while carrying none of his costs, day rate or margin; and the
 * page cannot go live until Kaspar has confirmed the book.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prepare, priceDesign, priceUnits, sellBook } from "../src/scripts/builder/costing.mjs";
import { elevationSvg } from "../src/scripts/builder/elevation.mjs";
import { DEFAULTS, DOORS, EXTRAS, FLAT_ONLY, HANDLE_FINISHES, HANDLES, INSIDES, MIDRAIL_OVER_MM, WALL_FILLER_MM, accessoryPlaces, describe, doorCounts, guidePrice, hingeCounts } from "../src/scripts/builder/model.mjs";

const json = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const V0 = json("tests/fixtures/price-book-v0.json");
const EXAMPLE = json("tests/fixtures/workbook-v0-example.json");
const BOOK = json("src/data/price-book.json");
const P = prepare(BOOK);
const SELL = { book: sellBook(BOOK) };
const price = (design, p = P) => priceDesign(describe(design), p).price;

test("fed the workbook's own worked example, the engine gives the workbook's figures", () => {
  const q = priceUnits(EXAMPLE.units, prepare(V0), EXAMPLE.priming);
  const r = (n) => Math.round(n);
  // The workbook's README, "The worked example": A 945, B 385, C 104, D 137, contingency 79,
  // labour 4,535, job costs 1,420, total cost 7,604, company 1,521, quote 9,150.
  assert.deepEqual(
    { A: r(q.sections.A), B: r(q.sections.B), C: r(q.sections.C), D: r(q.sections.D), E: r(q.sections.E), F: r(q.sections.F) },
    { A: 945, B: 385, C: 104, D: 137, E: 4535, F: 1420 },
  );
  assert.equal(r(q.matCont), 79);
  assert.equal(r(q.totalCost), 7604);
  assert.equal(r(q.company), 1521);
  assert.equal(q.price, 9150);
  // And the counts the README quotes: about 30 m2 of board, 77 m of prep tape, 51 m2 painted, 20 hinges, 11.2 m of LED, 14.2 days.
  assert.equal(r(q.counts.AREA_BOARD), 30);
  assert.equal(r(q.lines.find((l) => l.label === "Edging: Prep tape 0.3mm").qty), 77);
  assert.equal(r(q.counts.AREA_HAND), 51);
  assert.equal(q.counts.CNT_HINGES, 20);
  assert.equal(q.counts.LED_M, 11.2);
  assert.equal(q.labour.days.toFixed(1), "14.2");
});

test("every board and item the engine and the builder's rules name is in the price book", () => {
  const boards = new Set(BOOK.boards.map((b) => b.name));
  for (const f of BOOK.builder.finishes) {
    for (const key of ["front", "carcass", "alcoveCarcass", "top", "shelf"]) assert.ok(boards.has(f[key]), `${f.name}: ${key} board "${f[key]}"`);
    if (f.decor !== undefined) assert.ok(boards.has(f.decor), `${f.name}: decor board "${f.decor}"`);
  }
  const items = new Set(BOOK.items.map((x) => x.code));
  const used = readFileSync(new URL("../src/scripts/builder/costing.mjs", import.meta.url), "utf8").match(/itemEach\(P, "([A-Z_0-9]+)"\)/g)
    .map((m) => m.match(/"([A-Z_0-9]+)"/)[1]);
  for (const code of new Set(used)) assert.ok(items.has(code), `price book item ${code}`);
  for (const id of INSIDES.map((x) => x.id)) assert.ok(BOOK.builder.wardrobe.insides[id], `inside layout ${id}`);
  // Every labour task's quantity names a count the engine makes.
  const made = priceDesign(describe(DEFAULTS.wardrobe), P).counts;
  for (const t of BOOK.labour) {
    assert.ok(t.hours >= 0, t.code);
    if (typeof t.qty !== "string" || t.code === "L_TRAVEL") continue;
    for (const name of t.qty.replace(/^IF:/, "").split("+").map((x) => x.trim())) assert.ok(name in made, `${t.code} counts ${name}`);
  }
});

test("every door style, handle and handle finish is priced, each on its own line", () => {
  const base = { ...DEFAULTS.wardrobe, extras: [] };
  const at = (change) => priceDesign(describe({ ...base, ...change }), P);
  const line = (q, label) => q.lines.find((l) => l.label === label);
  for (const d of DOORS) assert.ok(at({ door: d.id }).price > 0, d.id);
  for (const h of HANDLES) assert.ok(at({ handle: h.id }).price > 0, h.id);
  // Slim Shaker is priced as Shaker; grooves and a fluted board each cost more than a plain door.
  assert.equal(at({ door: "slim" }).price, at({ door: "shaker" }).price);
  assert.ok(at({ door: "tg" }).price > at({ door: "flat" }).price, "tongue and groove over flat");
  assert.ok(at({ door: "fluted" }).price > at({ door: "flat" }).price, "fluted over flat");
  const tg = at({ door: "tg" });
  assert.ok(line(tg, "V-grooving, tongue and groove doors").qty > 3, "about 4 m2 of door");
  assert.ok(tg.labour.tasks.find((t) => t.code === "L_TG_FINISH").q > 0);
  const fluted = at({ door: "fluted" });
  assert.ok(line(fluted, "Fluted MDF over plain, fluted doors").cost > 0);
  assert.ok(fluted.labour.tasks.find((t) => t.code === "L_FLUTED_FINISH").q > 0);
  // Melamine is not painted, so no finishing time into the reeds.
  assert.equal(at({ door: "fluted", finish: 0 }).labour.tasks.find((t) => t.code === "L_FLUTED_FINISH").q, 0);
  // Long bars and edge pulls: one per door, at their own price; long bars cost more than bars.
  assert.equal(line(at({ handle: "longbar" }), "Long bar handles").qty, 4);
  assert.equal(line(at({ handle: "edge" }), "Edge pulls").qty, 4);
  assert.ok(at({ handle: "longbar" }).price > at({ handle: "bar" }).price);
  // Drawers behind the doors take an ordinary bar, not a long one.
  const drawers = at({ handle: "longbar", inside: ["hang-drawers", "hang"] });
  assert.equal(line(drawers, "Long bar handles").qty, 4);
  assert.equal(line(drawers, "Bar handles").qty, 3);
  // The metal never moves the price.
  const metals = HANDLE_FINISHES.map((f) => at({ handleFinish: f.id }).price);
  assert.ok(metals.every((p) => p === metals[0]), metals.join(", "));
  // Routed pulls: one routed recess a door, no handle bought.
  const routed = at({ handle: "routed" });
  assert.equal(line(routed, "Routed finger pulls").qty, 4);
  assert.equal(line(routed, "Bar handles"), undefined);
});

test("a founder's review, 19 Nov 2026: the inside finish, the accessories and the light round the inside are all priced", () => {
  const base = { ...DEFAULTS.wardrobe, extras: [] };
  const at = (change) => priceDesign(describe({ ...base, ...change }), P);
  const line = (q, label) => q.lines.find((l) => l.label === label);
  // Inside finish: white melamine is the standard. Oak-effect melamine is its own board (in this book
  // no dearer a square metre than white, its larger sheet spreading the cutting); lacquered oak veneer
  // and the outside's own painted finish each cost more, oak veneer lacquered by the finisher.
  const white = at({ insideFinish: "white" }).price;
  assert.equal(white, at({}).price);
  assert.ok(line(at({ insideFinish: "oakeffect" }), "MFC Egger decor 18mm"), "oak-effect board inside");
  for (const f of ["oak", "match"]) assert.ok(at({ insideFinish: f }).price > white, f);
  const oak = at({ finish: 2, insideFinish: "oak" });
  assert.ok(oak.counts.AREA_LACQUER_OUT > 0, "oak inside is lacquered");
  assert.ok(oak.counts.AREA_SPRAY_OUT > 0, "the outside is still sprayed");
  assert.ok(at({ unit: "alcove", count: 2, insideFinish: "oak" }).price > at({ unit: "alcove", count: 2 }).price, "alcove cupboards too");
  // The accessories: each its own line, each moving the price.
  const all = at({ extras: ["jewellery", "ties", "trousers"] });
  assert.equal(line(all, "Jewellery and watch drawer").qty, 1);
  assert.equal(line(all, "Tie and belt rack").qty, 1);
  assert.equal(line(all, "Pull-out trouser rail").qty, 1);
  // The light round the inside: the default's two sections both have hanging, so each has a strip
  // down both sides as well as the top, and the hanging-over-shelves one a strip under each shelf.
  const lit = at({ extras: ["lighting"] });
  const top = (2400 - 2 * 40 - 2 * 18) / 1000; // both sections' top strips, about the run's inside width
  assert.ok(lit.counts.LED_M > top + 4 * 2, `${lit.counts.LED_M} m of LED`);
  assert.equal(at({ extras: ["lighting"], inside: ["shelves", "shelves"] }).counts.LED_M > top, true);
});

test("Denis, 18 Dec 2026: the picture and the price count the same parts", () => {
  const base = { ...DEFAULTS.wardrobe, extras: [] };
  const at = (change) => priceDesign(describe({ ...base, ...change }), P);
  const sum = (q, key) => q.units.reduce((n, u) => n + (Number(u[key]) || 0), 0);
  // 1. Shoes, trouser rail, tie rack and jewellery drawer: one of each wherever the insides are,
  // in a section that exists, and priced in that same section (accessoryPlaces), never in every one.
  const ACCESSORIES = [["shoes", "shoeRacks"], ["trousers", "trouserRails"], ["ties", "tieRacks"], ["jewellery", "jewelleryDrawers"]];
  const kinds = INSIDES.map((x) => x.id);
  for (const a of kinds) for (const b of kinds) for (const c of kinds) {
    const design = describe({ ...base, w: 3600, inside: [a, b, c], extras: ACCESSORIES.map(([id]) => id) });
    const place = accessoryPlaces(design);
    const q = priceDesign(design, P);
    for (const [id, key] of ACCESSORIES) {
      assert.ok(place[id] >= 0 && place[id] < design.sections.length, `${a}/${b}/${c}: ${id} has a section`);
      assert.equal(sum(q, key), 1, `${a}/${b}/${c}: one ${id}`);
      assert.equal(Number(q.units[place[id]][key]), 1, `${a}/${b}/${c}: ${id} priced where drawn`);
    }
  }
  // Shoes and the trouser rail go under hanging when there is any, apart when two sections hang.
  assert.deepEqual(accessoryPlaces(describe({ ...base, w: 3600, inside: ["shelves", "hang", "double"], extras: ["shoes", "trousers"] })),
    { shoes: 1, trousers: 2, jewellery: -1, ties: -1 });
  assert.deepEqual(accessoryPlaces(describe({ ...base, inside: ["hang", "hang-shelves"], extras: ["shoes", "trousers", "ties"] })),
    { shoes: 0, trousers: 0, jewellery: -1, ties: 0 });
  // Stacked only under long hanging, where there is room for both; otherwise apart.
  assert.deepEqual(accessoryPlaces(describe({ ...base, inside: ["double", "shelves"], extras: ["shoes", "trousers"] })),
    { shoes: 0, trousers: 1, jewellery: -1, ties: -1 });
  assert.deepEqual(accessoryPlaces(describe({ ...base, inside: ["hang-shelves", "shelves"], extras: ["shoes", "trousers"] })),
    { shoes: 0, trousers: 1, jewellery: -1, ties: -1 });
  // Not chosen, not drawn and not priced.
  assert.deepEqual(accessoryPlaces(describe(base)), { shoes: -1, trousers: -1, jewellery: -1, ties: -1 });
  // 2. Hinges: the picture draws the count the price uses, per section and per alcove (hingeCounts).
  for (const design of [DEFAULTS.wardrobe, { ...DEFAULTS.wardrobe, h: 1900, w: 1500 }, DEFAULTS.alcove, { ...DEFAULTS.alcove, count: 1, base: 1100 }]) {
    const s = describe(design);
    const per = hingeCounts(design, SELL);
    const q = priceDesign(s, P);
    const doors = s.unit === "wardrobe" ? s.sections : per.map(() => 2);
    assert.equal(per.length, doors.length, `${s.unit}: one figure a section`);
    assert.equal(per.reduce((n, k, i) => n + k * doors[i], 0), q.counts.CNT_HINGES, `${s.unit}: drawn = priced`);
    assert.ok(per.every((k) => k >= 2), "two at least");
  }
  assert.equal(hingeCounts(DEFAULTS.wardrobe, {}), null, "no book, no count");
  // 3. Melamine: flat doors only, and every colour but white cut from Egger decor board.
  assert.equal(describe({ ...base, finish: 0, door: "shaker" }).door, "flat");
  assert.equal(describe({ ...base, finish: 1, door: "shaker" }).door, "shaker");
  assert.ok(FLAT_ONLY.has(0) && !FLAT_ONLY.has(1));
  const shaker = at({ finish: 0, door: "shaker" });
  assert.equal(shaker.lines.find((l) => l.label === "Shaker doors"), undefined, "no Shaker door in melamine");
  const boardOf = (q, part) => q.parts.find((r) => r.part === part)?.mat;
  const white = at({ finish: 0, colour: 0 }), black = at({ finish: 0, colour: 9 });
  assert.equal(boardOf(white, "Door"), "MFC white 18mm");
  assert.equal(boardOf(black, "Door"), "MFC Egger decor 18mm");
  assert.equal(boardOf(black, "Side"), "MFC white 18mm", "the carcass inside stays white");
  assert.equal(black.units.find((u) => u.name === "Top scribe strip").carcassBoard, "MFC Egger decor 18mm");
  const alcove = priceDesign(describe({ ...DEFAULTS.alcove, finish: 0, colour: 3 }), P);
  assert.ok(alcove.units.filter((u) => /top|shelves/.test(u.name)).every((u) => u.carcassBoard === "MFC Egger decor 18mm"), "alcove top and shelves");
  assert.equal(at({ finish: 1, colour: 3 }).parts.find((r) => r.part === "Door").mat, at({ finish: 1, colour: 0 }).parts.find((r) => r.part === "Door").mat, "painted colours share one board");
  // 4. The filler drawn is the width the run loses to it, full height; the top strip fits between.
  assert.equal(WALL_FILLER_MM, BOOK.builder.wardrobe.fillerTakes);
  const q = at({});
  assert.equal(q.parts.find((r) => r.part === "Filler").L, 2400);
  assert.equal(q.units.find((u) => u.name === "Top scribe strip").width, 2400 - 2 * WALL_FILLER_MM);
});

test("the market check of 18 Dec 2026: each new line counts what the market says it should", () => {
  const base = { ...DEFAULTS.wardrobe, extras: [] };
  const at = (change) => priceDesign(describe({ ...base, ...change }), P);
  const line = (q, label) => q.lines.find((l) => l.label === label);
  const R = P.R;
  // Hinges by weight: 4 on the default 2.2m door, one more on a door wider than 600mm (an alcove door).
  assert.deepEqual(hingeCounts(DEFAULTS.wardrobe, SELL), [4, 4]);
  const wide = describe({ ...DEFAULTS.alcove, wl: 1500, wr: 1500 });
  assert.ok(priceDesign(wide, P).parts.find((r) => r.part === "Door").W > 600);
  assert.ok(hingeCounts(wide, SELL).every((k) => k === 3), "a 0.7m alcove door: 2, plus 1 for its width");
  // Midrails on Shaker doors over 1700mm, priced and drawn alike (doorCounts); none on flat doors.
  assert.equal(MIDRAIL_OVER_MM, R.MIDRAIL_OVER);
  assert.equal(line(at({}), "Shaker door midrails").qty, 4);
  assert.equal(line(at({ door: "flat" }), "Shaker door midrails"), undefined);
  assert.equal(line(at({ h: 1800 }), "Shaker door midrails"), undefined, "a 1637mm door has none");
  assert.deepEqual(doorCounts(DEFAULTS.wardrobe, SELL).map((x) => x.midrail), [true, true]);
  // A Shaker door is never less than the least charged for one: four small alcove doors (about
  // 0.09 m2 each, under £20 by area) cost the least each; a big door still goes by its area.
  const least = P.items.get("SHAKER_DOOR_MIN").each;
  assert.equal(least, 24, "£20 a door plus VAT he pays");
  const small = priceDesign(describe({ ...DEFAULTS.alcove, wl: 400, wr: 400, base: 600, door: "shaker" }), P);
  assert.ok(small.parts.filter((r) => r.tab === "Shaker doors").every((r) => (r.areaTotal / r.Q) * P.items.get("CW_SHAKER_M2").each < least));
  assert.ok(Math.abs(line(small, "Shaker doors").cost - 4 * least) < 1e-9);
  const big = line(at({}), "Shaker doors");
  assert.ok(Math.abs(big.cost - big.qty * P.items.get("CW_SHAKER_M2").each) < 1e-6, "tall doors by area");
  // Bought-in Shaker doors arrive bare: hand painting primes them though the boards come primed.
  const painted = at({});
  assert.ok(painted.counts.AREA_HAND_UNPRIMED > 0 && line(painted, "Hand paint: primer").qty > 0, "Shaker doors primed by hand");
  assert.equal(line(at({ door: "flat" }), "Hand paint: primer").qty, 0, "flat doors come primed from the cutting shop");
  // Sprayed: shaped doors at their own rate, and the finishing shop's least charge for a job.
  const sprayed = at({ finish: 2 });
  assert.ok(line(sprayed, "Outsourced spraying, shaped doors").qty > 8, "4 Shaker doors, both faces");
  assert.equal(line(at({ finish: 2, door: "flat" }), "Outsourced spraying, shaped doors"), undefined);
  const oneShelf = priceDesign(describe({ ...DEFAULTS.alcove, count: 1, finish: 2, door: "flat", shelves: 0 }), P);
  const shop = oneShelf.lines.filter((l) => l.section === "D" && /^(Outsourced|Finishing shop)/.test(l.label)).reduce((s, l) => s + l.cost, 0);
  assert.ok(shop >= P.items.get("SPRAY_OUT_MIN").each - 1e-6, "never under the least a job");
  // LED: whole reels and lengths, drivers sized by watts, a sensor on every lit door.
  const lit = at({ extras: ["lighting"] });
  const m = lit.counts.LED_M;
  assert.equal(line(lit, "LED strip, 5 m reels").qty, Math.ceil(m / 5));
  assert.equal(line(lit, "LED profile, 2 m lengths").qty, Math.ceil(m / 2));
  const drivers = lit.lines.filter((l) => l.label.startsWith("LED drivers"));
  const watts = drivers.reduce((s, l) => s + l.qty * Number(/(\d+) W/.exec(l.label)[1]), 0);
  assert.ok(watts * R.LED_DRIVER_LOAD >= m * R.LED_W_PER_M, `${watts} W carries ${m.toFixed(1)} m`);
  assert.ok(drivers.reduce((s, l) => s + l.qty, 0) >= lit.counts.LED_RUNS, "a driver for every lit run at least");
  const alcoveLit = priceDesign(describe({ ...DEFAULTS.alcove, extras: ["lighting"] }), P);
  assert.equal(alcoveLit.lines.filter((l) => l.label.startsWith("LED drivers")).reduce((s, l) => s + l.qty, 0), 2, "two alcoves, two runs, two drivers");
  assert.equal(line(lit, "LED switch / door sensor and connectors").qty, 4, "one a lit door");
  assert.equal(line(lit, "LED distributors").qty, lit.counts.LED_RUNS, "one a lit run");
  assert.equal(line(at({}), "LED distributors"), undefined, "no lighting, no LED parts");
  // The electrician's mains connection is in the book, off until Kaspar answers.
  assert.equal(line(lit, "Electrician: connecting the lighting"), undefined);
  const wired = prepare({ ...BOOK, rules: BOOK.rules.map((r) => (r.code === "LED_ELECTRICIAN" ? { ...r, value: "Y" } : r)) });
  assert.ok(line(priceDesign(describe({ ...base, extras: ["lighting"] }), wired), "Electrician: connecting the lighting").cost > 0);
  // Sprayed fluted doors at the fluted rate, Shaker at the shaped rate, flat at the base rate.
  const fl = at({ finish: 2, door: "fluted" });
  assert.ok(line(fl, "Outsourced spraying, fluted doors").qty > 8);
  assert.equal(line(fl, "Outsourced spraying, shaped doors"), undefined);
  // Rails over 900mm get a centre support; carcasses side by side are bolted; every hinge plate is screwed.
  assert.equal(line(at({}), "Rail centre supports").qty, 2, "the default's two 1.1m rails");
  assert.equal(line(at({}), "Connecting bolts between carcasses").qty, 2);
  const hinges = at({}).counts.CNT_HINGES;
  assert.equal(line(at({}), "Wood screws 4 x 40").qty, at({}).counts.CNT_CARCASS * R.USE_SCREWS + hinges * R.SCREWS_PER_HINGE);
  // Full-height carcasses take more wall fixings than alcove bases.
  assert.equal(line(at({}), "Wall fixings").qty, 2 * R.WALL_FIX_TALL);
  assert.equal(line(priceDesign(describe(DEFAULTS.alcove), P), "Wall fixings").qty, 2 * R.WALL_FIX_PER_CARCASS);
  // Edging: the metres plus what trimming loses, and the set-up once.
  assert.equal(line(at({}), "Edge banding set-up").qty, 1);
  // A tall alcove base is still a low carcass for wall fixings (its height above the plinth).
  assert.equal(line(priceDesign(describe({ ...DEFAULTS.alcove, base: 1100 }), P), "Wall fixings").qty, 2 * R.WALL_FIX_PER_CARCASS);
  // The flat drawing draws a midrail exactly where the price counts one, near the threshold too,
  // with the price book handed in and without it.
  const panels = (svg) => (svg.match(/opacity="\.55"/g) || []).length;
  for (let h = 1855; h <= 1870; h++) {
    const d = { ...DEFAULTS.wardrobe, w: 1200, h };
    const mids = priceDesign(describe(d), P).counts.CNT_MIDRAILS;
    const want = mids > 0 ? 4 : 2; // two doors, one panel each or two each
    assert.equal(panels(elevationSvg(d, { prices: SELL })), want, `h ${h} with the book`);
    assert.equal(panels(elevationSvg(d)), want, `h ${h} without it`);
    assert.equal(doorCounts(d, SELL)[0].midrail, mids > 0);
  }
  // The page's selling rates still give exactly the private book's price with all of this in.
  for (const d of [DEFAULTS.wardrobe, { ...DEFAULTS.wardrobe, finish: 2, extras: ["lighting", "mirror"] }, { ...DEFAULTS.alcove, extras: ["lighting", "drawers"] }]) {
    assert.equal(guidePrice(d, SELL).from, priceDesign(describe(d), P).price);
  }
});

test("the selling rates give the same price as the private book, and carry none of his costs", () => {
  const designs = [
    DEFAULTS.wardrobe, DEFAULTS.alcove,
    { unit: "wardrobe", w: 4800, h: 3000, d: 700, fit: "none", finish: 3, door: "shaker", handle: "none", inside: ["hang-drawers", "double", "shelves", "shelves-drawers"], extras: ["lighting", "mirror", "shoes", "pullouts"] },
    { unit: "wardrobe", w: 1300, h: 2100, d: 500, fit: "left", finish: 2, door: "flat", handle: "knob", inside: ["shelves"], extras: [] },
    { unit: "alcove", count: 1, wl: 1400, h: 2900, d: 450, base: 1000, shelves: 6, finish: 0, handle: "bar", extras: ["drawers", "lighting"] },
  ];
  const sellP = prepare(SELL.book);
  for (const d of designs) assert.equal(price(d, sellP), price(d), JSON.stringify(d));
  const rule = (code) => SELL.book.rules.find((x) => x.code === code).value;
  assert.equal(rule("COMPANY_PCT"), 0);
  assert.equal(rule("CONT_MATERIALS"), 0);
  assert.equal(rule("MATERIAL_MARKUP"), 0);
  assert.notEqual(rule("DAY_RATE"), BOOK.rules.find((x) => x.code === "DAY_RATE").value);
  const text = JSON.stringify(SELL.book);
  for (const word of ["source", "Kaspar", "kaspar", "label", "basis"]) assert.ok(!text.includes(`"${word}"`), `no ${word} on the page`);
});

test("every design the builder can make gets a price, and a wider run never costs less", () => {
  for (let finish = 0; finish < 4; finish++) {
    let last = 0;
    for (let w = 600; w <= 4800; w += 150) {
      const p = price({ unit: "wardrobe", w, finish, extras: [] });
      assert.ok(Number.isFinite(p) && p > 0, `${w}mm, finish ${finish}`);
      assert.ok(p >= last, `${w}mm costs ${p}, less than ${last}`);
      last = p;
    }
    for (const count of [1, 2]) {
      for (const wl of [400, 900, 1500]) assert.ok(price({ unit: "alcove", count, wl, wr: wl, finish }) > 0);
    }
  }
});

test("every choice moves the price: size, finish, inside, shelves, handles and each extra", () => {
  const base = { unit: "wardrobe", w: 2400, finish: 1, inside: ["hang", "hang-shelves"], extras: [] };
  const p0 = price(base);
  assert.ok(price({ ...base, h: 3000 }) > p0, "taller");
  assert.ok(price({ ...base, finish: 3 }) > p0, "oak veneer over hand-painted");
  assert.ok(price({ ...base, inside: ["hang-drawers", "hang-shelves"] }) > p0, "drawers");
  for (const x of EXTRAS.wardrobe) assert.ok(price({ ...base, extras: [x.id] }) > p0, `extra: ${x.id}`);
  const alcove = { unit: "alcove", count: 2, wl: 900, wr: 900, shelves: 3, finish: 1, extras: [] };
  assert.ok(price({ ...alcove, shelves: 5 }) > price(alcove), "two more shelves");
  for (const x of EXTRAS.alcove) assert.ok(price({ ...alcove, extras: [x.id] }) > price(alcove), `alcove extra: ${x.id}`);
});

test("the page's figure: the design, then what each extra adds, always adding up", () => {
  const p = guidePrice({ ...DEFAULTS.wardrobe, extras: ["lighting", "mirror", "shoes"] }, SELL);
  assert.equal(p.lines.length, 4);
  assert.equal(p.lines[0].from, true);
  assert.equal(p.lines.reduce((s, l) => s + l.amount, 0), p.from);
  for (const l of p.lines.slice(1)) assert.ok(l.amount > 0, l.text);
  assert.equal(p.from, price({ ...DEFAULTS.wardrobe, extras: ["lighting", "mirror", "shoes"] }));
  // No price book: no figure, never a guess.
  assert.equal(guidePrice(DEFAULTS.wardrobe, undefined).from, null);
});

test("his own figure wins over ours", () => {
  const book = structuredClone(BOOK);
  const hinge = book.items.find((x) => x.code === "HINGE");
  hinge.kaspar = hinge.price * 3;
  assert.ok(price(DEFAULTS.wardrobe, prepare(book)) > price(DEFAULTS.wardrobe));
  const rate = book.rules.find((x) => x.code === "DAY_RATE");
  rate.kaspar = rate.value + 100;
  assert.ok(price(DEFAULTS.wardrobe, prepare(book)) > price(DEFAULTS.wardrobe));
});

test("the price book is not his until he confirms it, and the page cannot go live before", () => {
  assert.equal(typeof BOOK.confirmedByKaspar, "boolean");
  const live = /export const DESIGN_YOUR_OWN_LIVE = true;/.test(readFileSync(new URL("../src/data/design-your-own-gate.ts", import.meta.url), "utf8"));
  assert.ok(!live || BOOK.confirmedByKaspar, "turn the page live only once confirmedByKaspar is true");
  assert.match(readFileSync(new URL("../src/data/builder.ts", import.meta.url), "utf8"), /DESIGN_YOUR_OWN_LIVE && !PRICE_BOOK\.confirmedByKaspar/);
});
