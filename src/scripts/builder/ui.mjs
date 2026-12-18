/**
 * THE BUILDER ON THE PAGE (19 Nov 2026, src/pages/design-your-own.astro).
 *
 * Reads the form, asks model.mjs what that design is, and shows the answer in
 * four places: the picture, the guide price, the design in words, and the
 * address bar (so a link reopens it). The rules live in model.mjs; nothing
 * here decides a price or a door count.
 *
 * WHAT THE PAGE NEVER WAITS FOR. The flat drawing (elevation.mjs) is on the
 * page from the first paint. The 3D view (scene.mjs, and the 3D library with
 * it) is fetched only once the builder is on screen, and if it cannot run the
 * drawing stays. Sending never depends on either.
 *
 * SENDING. One form per page (site PR #41), so the builder has none of its
 * own: it opens the site's Get a quote pop-up with the services ticked and the
 * job box filled in. Same form, same field names, so the email, Make and the
 * shared enquiry log see an ordinary enquiry with a fuller description.
 */
import {
  DEFAULTS,
  FLAT_ONLY,
  INSIDES,
  colourLabel,
  colourOf,
  LIMITS,
  NO_METAL,
  decode,
  describe,
  encode,
  guidePrice,
  money,
  normalise,
  projectText,
  servicesFor,
  specLines,
  title,
} from "./model.mjs";
import { elevationSvg } from "./elevation.mjs";

const STORE = "ss-dyo-project-v1";
const $ = (root, sel) => root.querySelector(sel);
const $$ = (root, sel) => [...root.querySelectorAll(sel)];

/** Which form field holds each number, per unit. Alcove depth and height have their own fields. */
const NUMBERS = {
  wardrobe: { w: "w", h: "h", d: "d" },
  alcove: { wl: "wl", wr: "wr", d: "ad", breast: "breast", h: "ah", base: "base", shelves: "shelves" },
};
const RANGE = {
  w: LIMITS.wardrobe.w, h: LIMITS.wardrobe.h, d: LIMITS.wardrobe.d,
  wl: LIMITS.alcove.w, wr: LIMITS.alcove.w, ad: LIMITS.alcove.d, breast: LIMITS.alcove.breast,
  ah: LIMITS.alcove.h, base: LIMITS.alcove.base, shelves: LIMITS.alcove.shelves,
};

export function initBuilder(root) {
  if (!root || root.dataset.dyoReady) return;
  root.dataset.dyoReady = "1";
  const cfg = JSON.parse($(root, "[data-dyo-config]").textContent);
  const copy = cfg.copy;
  const form = $(root, "[data-dyo-form]");
  const drawing = $(root, "[data-dyo-drawing]");
  const canvas = $(root, "[data-dyo-canvas]");
  const status = $(root, "[data-dyo-status]");
  const toast = $(root, "[data-dyo-toast]");

  // The address this page is being read at, so a link made on a preview opens the preview.
  const linkFor = (design) => `${location.origin}${location.pathname}#d=${encode(design)}`;
  const fromHash = () => {
    const m = /[#&]d=([A-Za-z0-9_-]+)/.exec(location.hash);
    return m ? decode(m[1]) : null;
  };

  let design = fromHash() || normalise(DEFAULTS.wardrobe);
  /** The last design of each kind, so switching unit and back keeps the work. */
  const kept = { wardrobe: normalise(DEFAULTS.wardrobe), alcove: normalise(DEFAULTS.alcove) };
  kept[design.unit] = design;
  let open = false;
  // Off to start: the picture opens as a photograph would, and the tick shows the person for scale.
  let person = false;
  /** Night in the 3D picture: the room lit by a lamp behind the viewer (Denis, 18 Dec 2026). */
  let night = false;
  let mode = "drawing";
  let view = null;
  let loading3d = null;
  /** The picture the visitor last asked for with the 3D and Drawing buttons, if any. */
  let chosenMode = "";
  let editing = -1;
  let project = loadProject();
  /** Per finish, the colour picked on the wheel while it is the one in use (hand-painted, sprayed). */
  const ownColour = {};
  // Per unit (a wardrobe and an alcove are kept apart), the door style picked before a finish
  // made in flat doors only, to bring back after it.
  const doorBeforeFlat = { wardrobe: "", alcove: "" };
  let wheelFrame = 0;

  function loadProject() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || "null");
      const items = Array.isArray(saved?.items) ? saved.items.map(decode).filter(Boolean).slice(0, 12) : [];
      const known = cfg.others.map((o) => o.value);
      const others = Array.isArray(saved?.others) ? saved.others.filter((v) => known.includes(v)) : [];
      return { items, others };
    } catch {
      return { items: [], others: [] };
    }
  }
  function saveProject() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ items: project.items.map(encode), others: project.others }));
    } catch { /* private browsing: the project lasts as long as the page */ }
  }

  /* ---- The form ---------------------------------------------------------- */

  const field = (name) => form.elements.namedItem(name);
  const radio = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value;

  function readForm() {
    const unit = radio("dyo-unit") === "alcove" ? "alcove" : "wardrobe";
    const finish = Number(radio("dyo-finish") ?? 1);
    const out = {
      unit,
      finish,
      colour: Number(radio(`dyo-colour-${finish}`) ?? 0),
      // A colour from the wheel, while it is the one chosen for this finish (18 Dec 2026).
      custom: ownColour[finish] || "",
      // A finish made in flat doors only (FLAT_ONLY) shows the flat door alone; back on a finish
      // with every style, the style chosen before it comes back.
      door: !FLAT_ONLY.has(finish) && doorBeforeFlat[unit] && radio("dyo-door") === "flat" ? doorBeforeFlat[unit] : radio("dyo-door"),
      handle: radio("dyo-handle"),
      handleFinish: radio("dyo-handle-finish"),
      insideFinish: radio("dyo-inside-finish"),
      extras: $$(form, `input[name="dyo-extra-${unit}"]:checked`).map((el) => el.value),
    };
    for (const [key, name] of Object.entries(NUMBERS[unit])) out[key] = field(name).value;
    if (unit === "wardrobe") {
      out.fit = radio("dyo-fit");
      out.inside = $$(form, "[data-dyo-inside] select").map((el) => el.value);
      // Mirrors inside doors, a count (Denis, 18 Dec 2026): the extra goes with it (normalise).
      out.mirrors = Number(field("mirrors")?.value || 0);
    } else {
      out.count = radio("dyo-count");
    }
    return normalise(out);
  }

  const check = (name, value) => {
    const el = form.querySelector(`input[name="${name}"][value="${value}"]`);
    if (el) el.checked = true;
  };

  function writeForm(d) {
    check("dyo-unit", d.unit);
    check("dyo-finish", d.finish);
    check(`dyo-colour-${d.finish}`, d.colour);
    ownColour[d.finish] = d.custom || "";
    if (d.custom) {
      const wheel = form.querySelector(`[data-dyo-custom="${d.finish}"]`);
      if (wheel) wheel.value = d.custom.toLowerCase();
    }
    check("dyo-door", d.door);
    check("dyo-handle", d.handle);
    check("dyo-handle-finish", d.handleFinish);
    check("dyo-inside-finish", d.insideFinish);
    for (const el of $$(form, `input[name="dyo-extra-${d.unit}"]`)) el.checked = d.extras.includes(el.value);
    for (const [key, name] of Object.entries(NUMBERS[d.unit])) field(name).value = d[key];
    if (d.unit === "wardrobe") {
      check("dyo-fit", d.fit);
      const mirrors = field("mirrors");
      if (mirrors) mirrors.value = String(d.mirrors || 0);
    } else check("dyo-count", d.count);
  }

  /** The mirror count and its minus and plus: none below nought, one a door at most. */
  function drawMirrors(d) {
    const n = d.unit === "wardrobe" ? d.mirrors || 0 : 0;
    const max = d.unit === "wardrobe" ? describe(d).doors : 0;
    for (const el of $$(form, "[data-dyo-mirror-count]")) el.textContent = String(n);
    for (const b of $$(form, "[data-dyo-mirror]")) b.disabled = Number(b.dataset.dyoMirror) < 0 ? n <= 0 : n >= max;
    // The field keeps the count the visitor chose (minus and plus): narrowing the run shows fewer,
    // widening it again brings them back (an independent check, 18 Dec 2026).
  }

  /** One layout chooser per section. Rebuilt only when the number of sections changes. */
  function drawInside(d) {
    const box = $(form, "[data-dyo-inside]");
    const info = describe(d);
    const selects = $$(box, "select");
    if (selects.length !== info.sections.length) {
      box.textContent = "";
      info.sections.forEach((doors, i) => {
        const label = document.createElement("label");
        label.className = "dyo-select";
        const name = document.createElement("span");
        name.textContent = `${copy.section} ${i + 1}`;
        const select = document.createElement("select");
        select.setAttribute("aria-label", `${copy.section} ${i + 1}, ${doors === 2 ? "two doors" : "one door"}`);
        for (const x of INSIDES) {
          const o = document.createElement("option");
          o.value = x.id;
          o.textContent = x.label;
          select.append(o);
        }
        label.append(name, select);
        box.append(label);
      });
    }
    $$(box, "select").forEach((el, i) => { el.value = d.inside[i]; });
  }

  /* ---- What the visitor sees --------------------------------------------- */

  function drawPrice(d) {
    const p = guidePrice(d, cfg.prices);
    for (const el of $$(root, "[data-dyo-figure]")) {
      el.textContent = p.from ? `${copy.from} ${money(p.from)}` : copy.quoted;
      el.classList.toggle("is-quoted", !p.from);
    }
    // The figure line by line, once the design has an extra in it: the design, then what each extra adds.
    for (const box of $$(root, "[data-dyo-lines]")) {
      const list = $(box, "ul");
      list.textContent = "";
      for (const line of p.lines) {
        const li = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = line.text;
        const amount = document.createElement("span");
        amount.textContent = `${line.from ? `${copy.from} ` : "+ "}${money(line.amount)}`;
        li.append(name, amount);
        list.append(li);
      }
      box.hidden = p.lines.length < 2;
    }
    // Each finish shows what it would cost at this size, so the choice is a real one.
    for (const el of $$(form, "[data-dyo-finish-price]")) {
      const f = guidePrice({ ...d, finish: Number(el.dataset.dyoFinishPrice) }, cfg.prices);
      el.textContent = f.from ? `${copy.from} ${money(f.from)}` : copy.quoted;
    }
  }

  function drawWords(d) {
    const lines = specLines(d, cfg.finishes);
    const list = $(root, "[data-dyo-words]");
    list.textContent = "";
    for (const text of lines) {
      const li = document.createElement("li");
      li.textContent = text;
      list.append(li);
    }
    const label = `${title(d, cfg.finishes)}. ${lines.join(" ")}`;
    $(root, "[data-dyo-picture]").setAttribute("aria-label", label);
    const doors = describe(d).doors;
    for (const el of $$(root, "[data-dyo-doors-count]")) el.textContent = String(doors);
  }

  function drawPicture(d) {
    if (mode === "3d" && view) view.update(d, { open, person });
    else drawing.innerHTML = elevationSvg(d, { open, prices: cfg.prices });
  }

  let hashTimer = 0;
  function saveToAddress(d) {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      try { history.replaceState(history.state, "", `#d=${encode(d)}`); } catch { /* the design still works without it */ }
    }, 350);
  }

  function showPanels(d) {
    for (const el of $$(root, "[data-dyo-for]")) el.hidden = el.dataset.dyoFor !== d.unit;
    for (const el of $$(form, "[data-dyo-colours]")) el.hidden = Number(el.dataset.dyoColours) !== d.finish;
    // Melamine comes in flat doors only (model.mjs FLAT_ONLY): the other styles step out of sight,
    // and the one chosen is kept to come back with a finish that has them.
    const flatOnly = FLAT_ONLY.has(d.finish);
    if (flatOnly) {
      const was = radio("dyo-door");
      if (was && was !== "flat") doorBeforeFlat[d.unit] = was;
    } else doorBeforeFlat[d.unit] = "";
    for (const el of $$(form, "[data-dyo-door-style]")) el.hidden = flatOnly && el.dataset.dyoDoorStyle !== "flat";
    check("dyo-door", d.door);
    // Push to open and routed pulls have no metal, so no handle finish to choose.
    for (const el of $$(form, "[data-dyo-handle-finish]")) el.hidden = NO_METAL.has(d.handle);
    const one = d.unit === "alcove" && d.count === 1;
    for (const el of $$(form, "[data-dyo-right-alcove]")) el.hidden = one;
    for (const el of $$(form, "[data-dyo-left-label]")) el.textContent = one ? copy.oneWidth : copy.leftWidth;
    const name = colourLabel(colourOf(d));
    for (const el of $$(form, "[data-dyo-colour-name]")) el.textContent = name;
    // The wheel shows the colour picked on it, ringed while it is the one in use; the
    // list's own tick comes off meanwhile, so only one colour ever looks chosen.
    for (const box of $$(form, "[data-dyo-custom-box]")) {
      const f = Number(box.dataset.dyoCustomBox);
      const own = ownColour[f];
      box.classList.toggle("is-picked", Boolean(own));
      if (own) box.style.setProperty("--dyo-picked", own);
      box.classList.toggle("is-on", Boolean(own) && f === d.finish);
    }
    for (const el of $$(form, `input[name="dyo-colour-${d.finish}"]`)) {
      if (d.custom) el.checked = false;
      else el.checked = Number(el.value) === d.colour;
    }
  }

  function refresh({ fromForm = true } = {}) {
    if (fromForm) design = readForm();
    kept[design.unit] = design;
    showPanels(design);
    if (design.unit === "wardrobe") drawInside(design);
    drawMirrors(design);
    drawPrice(design);
    drawWords(design);
    drawPicture(design);
    saveToAddress(design);
    drawActions();
    drawTray();
  }

  /* ---- Numbers: typed freely, corrected when the field is left ------------ */

  function rangeNote(el) {
    const [min, max] = RANGE[el.name];
    const typed = Number(el.value);
    const note = form.querySelector(`[data-dyo-range="${el.name}"]`);
    const out = el.value !== "" && (!Number.isFinite(typed) || typed < min || typed > max);
    if (note) {
      note.textContent = out ? copy.outOfRange.replace("{min}", min).replace("{max}", max) : "";
      note.hidden = !out;
    }
    el.setAttribute("aria-invalid", out ? "true" : "false");
    return out;
  }

  form.addEventListener("input", (e) => {
    const el = e.target;
    if (el.matches?.('input[type="number"]')) rangeNote(el);
    // A colour from the wheel becomes this finish's colour; one from the list puts it aside.
    // While the wheel is dragged it fires on every move: the picture follows once a frame.
    if (el.dataset?.dyoCustom !== undefined) {
      ownColour[Number(el.dataset.dyoCustom)] = el.value.toUpperCase();
      askAnother(false);
      if (!wheelFrame) wheelFrame = requestAnimationFrame(() => { wheelFrame = 0; refresh(); });
      return;
    }
    if (/^dyo-colour-\d$/.test(el.name || "")) ownColour[Number(el.name.slice(-1))] = "";
    askAnother(false); // any change answers the "design another?" question
    // Everything a wardrobe extra adds is inside it: open the doors so the visitor sees it
    // (a founder's review, 19 Nov 2026: "nothing happens when i press it").
    if (el.name === "dyo-extra-wardrobe" && el.checked && !open) setOpen(true);
    if (el.name === "dyo-unit") {
      // Switching unit brings back the last design of that kind.
      const unit = el.value === "alcove" ? "alcove" : "wardrobe";
      design = kept[unit];
      editing = -1;
      writeForm(design);
      refresh({ fromForm: false });
      return;
    }
    refresh();
  });
  form.addEventListener("change", (e) => {
    const el = e.target;
    if (!el.matches?.('input[type="number"]')) return;
    // Leaving a field: show the size actually drawn, and clear the warning.
    const key = Object.entries(NUMBERS[design.unit]).find(([, name]) => name === el.name)?.[0];
    if (key) el.value = design[key];
    rangeNote(el);
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  // A tap on the wheel puts its colour on the doors at once (the one last picked there), then the picker opens.
  form.addEventListener("click", (e) => {
    const wheel = e.target.closest?.("[data-dyo-custom]");
    if (!wheel) return;
    const f = Number(wheel.dataset.dyoCustom);
    if (ownColour[f]) return;
    ownColour[f] = wheel.value.toUpperCase();
    refresh();
  });

  /* ---- The picture's controls --------------------------------------------- */

  function setStatus(text) {
    status.textContent = text || "";
    status.hidden = !text;
  }
  /** What to do with the picture, under it (18 Dec 2026: no longer on it): on the page, or in the larger view. */
  const hint = () => {
    // On a phone the page's one button says what to do, and the builder has no line under the picture.
    if (lifted === "build" || (app && !lifted)) return "";
    if (lifted) return mode === "3d" ? copy.dragLarge : "";
    // A browser with no native dialog has no larger view, so nothing to tap for (only very old ones).
    if (!canFocus) return "";
    return mode === "3d" ? copy.drag : copy.tapLarge;
  };
  /** The hint, unless the line is saying something that matters more (loading, no 3D, refining). */
  const showHint = () => {
    const now = status.textContent;
    if (!now || [copy.drag, copy.tapLarge, copy.dragLarge].includes(now)) setStatus(hint());
  };

  function setMode(next) {
    mode = next === "3d" && view ? "3d" : "drawing";
    canvas.hidden = mode !== "3d";
    drawing.hidden = mode === "3d";
    root.dataset.dyoMode = mode;
    for (const el of $$(root, "[data-dyo-mode]")) el.setAttribute("aria-pressed", String(el.dataset.dyoMode === mode));
    for (const el of $$(root, "[data-dyo-3d-only]")) el.hidden = mode !== "3d";
    setStatus(hint());
    drawPicture(design);
    if (mode === "3d") {
      view.setFocus(Boolean(lifted));
      view.resize();
    }
  }

  /* ---- The larger view, and the builder on a phone ---------------------------------
     The larger view (Denis, 18 Dec 2026): a tap or click on the picture (not a drag), or the
     Enlarge button, lifts the picture and its row into a dialog above the page; Close, Escape
     or a tap outside puts them back where they were. The same elements move, so the 3D view
     keeps its drawing context and nothing is drawn twice.

     The builder on a phone (Denis, 18 Dec 2026: "let's try Nike version", after the research in
     F2F ops research/2026-12-18-ss-builder-mobile-layout). On a phone the page shows the picture,
     one button and the price. The button, a tap on the picture, or the hero's Start designing
     opens the same dialog full screen, with this whole form moved in under the picture as a
     tray (the whole form, so every field stays in it and its listeners keep working). The tray
     shows one group of steps at a time, with tabs, the guide price and back and next. Done,
     Escape, the phone's back button or "See price" on the last step put everything back. */

  const stage = $(root, "[data-dyo-stage]");
  const focusBox = $(root, "[data-dyo-focus]");
  const closeButton = $(root, "[data-dyo-close]");
  const doneButton = $(root, "[data-dyo-done]");
  const buildButton = $(root, "[data-dyo-build]");
  const picture = $(root, "[data-dyo-picture]");
  const fullPrice = $(root, "[data-dyo-price]");
  const steps = $(root, "[data-dyo-steps]");
  const canFocus = Boolean(focusBox && typeof focusBox.showModal === "function");
  if (!canFocus) {
    for (const el of $$(root, "[data-dyo-enlarge]")) el.hidden = true;
    picture.style.cursor = "default";
  }
  const enlargedLabel = focusBox?.getAttribute("aria-label") || "";
  /** "focus" (the larger view), "build" (the builder on a phone) or null. */
  let lifted = null;
  /** Whether this is a phone with the builder (set below, from the screen's width). */
  let app = false;
  let holders = [];
  let opener = null;
  let scrollY = 0;
  let finishing = false;
  /** An entry in the browser's history for the builder, so a back gesture closes it, not the page. */
  let pushed = false;
  let restoreWas = "";
  /** Where the page goes once the builder's history entry is gone (see popstate). */
  let landing = null;
  /** The design came from a link, or the builder has been used: its button says Edit design. */
  let built = Boolean(fromHash());

  function holdPlace(node) {
    // Something the same height keeps the page behind from moving while the node is away.
    const parts = node === stage ? [...stage.children].filter((el) => el.getClientRects().length) : [node];
    const top = Math.min(...parts.map((el) => el.getBoundingClientRect().top));
    const bottom = Math.max(...parts.map((el) => el.getBoundingClientRect().bottom));
    const holder = document.createElement("div");
    holder.className = "dyo-stage-holder";
    holder.style.height = `${Math.max(1, Math.round(bottom - top))}px`;
    node.before(holder);
    holders.push([holder, node]);
  }

  /** The builder's height follows the visible part of the screen, so a phone's keyboard pushes the tray up. */
  function fitViewport() {
    const vv = window.visualViewport;
    if (!vv || lifted !== "build") return;
    focusBox.style.setProperty("--dyo-vvh", `${Math.round(vv.height)}px`);
    focusBox.style.transform = vv.offsetTop ? `translateY(${Math.round(vv.offsetTop)}px)` : "";
  }

  function lift(kind, from) {
    if (lifted || !canFocus) return;
    if (kind === "build" && !app) return;
    lifted = kind;
    const build = kind === "build";
    opener = from || (build ? buildButton : $(root, "[data-dyo-enlarge]"));
    scrollY = window.scrollY;
    holdPlace(stage);
    if (build) holdPlace(form);
    focusBox.append(stage);
    if (build) focusBox.append(form);
    focusBox.classList.toggle("is-build", build);
    focusBox.setAttribute("aria-label", build ? copy.builder.label : enlargedLabel);
    closeButton.hidden = build;
    doneButton.hidden = !build;
    for (const el of $$(root, "[data-dyo-tray]")) el.hidden = !build;
    focusBox.showModal();
    if (build) {
      fitViewport();
      window.visualViewport?.addEventListener("resize", fitViewport);
      window.visualViewport?.addEventListener("scroll", fitViewport);
      showGroup(group, { force: true });
      // A browser whose back button already closes a dialog (Chrome on Android) needs no entry.
      if (!("CloseWatcher" in window)) {
        try {
          history.pushState({ ...(history.state || {}), dyoBuild: true }, "");
          pushed = true;
          // The page is put back where it should be by the close below, not by the browser's
          // own memory of where the page was when the builder opened (an independent check).
          restoreWas = history.scrollRestoration;
          history.scrollRestoration = "manual";
        } catch { /* the back button leaves the page, as before */ }
      }
    }
    (build ? doneButton : closeButton).focus({ preventScroll: true });
    root.classList.remove("is-chip-shown");
    if (view) view.setFocus(true);
    else if (build) load3d();
    showHint();
  }

  function closeLift() {
    if (lifted && focusBox.open) focusBox.close(); // the close event below does the rest
  }
  focusBox?.addEventListener("close", () => {
    if (!lifted) return;
    const was = lifted;
    lifted = null;
    closeButton.hidden = true;
    doneButton.hidden = true;
    for (const el of $$(root, "[data-dyo-tray]")) el.hidden = true;
    for (const [holder, node] of holders) holder.replaceWith(node);
    holders = [];
    focusBox.classList.remove("is-build");
    focusBox.setAttribute("aria-label", enlargedLabel);
    focusBox.style.removeProperty("--dyo-vvh");
    focusBox.style.transform = "";
    window.visualViewport?.removeEventListener("resize", fitViewport);
    window.visualViewport?.removeEventListener("scroll", fitViewport);
    if (view) view.setFocus(false);
    showHint();
    if (was === "build") {
      built = true;
      drawBuildButton();
      // Back on the page: the picture and the price under it, or straight to the price. With a
      // history entry of the builder's own, that waits until the entry is gone (popstate).
      landing = { target: finishing ? fullPrice : stage, focus: finishing ? fullPrice.querySelector("[data-dyo-add]") : buildButton };
      finishing = false;
      if (pushed) history.back();
      else land();
    } else {
      window.scrollTo({ top: scrollY, behavior: "instant" });
      opener?.focus({ preventScroll: true });
    }
    queueChip();
  });
  // A tap on the faded page around the larger view closes it, as on any photo viewer.
  focusBox?.addEventListener("click", (e) => { if (e.target === focusBox && lifted === "focus") closeLift(); });
  // The back gesture while the builder is open closes it. The page's own entry still has the
  // address from before the builder opened, so it is brought up to the design as it is now.
  window.addEventListener("popstate", (e) => {
    // Forward into the builder's spent entry after it closed: straight back to the page.
    if (e.state?.dyoBuild && !lifted && !pushed) { history.back(); return; }
    if (!pushed) return;
    pushed = false;
    try { history.replaceState(history.state, "", `#d=${encode(design)}`); } catch { /* the design is still on the page */ }
    if (lifted === "build") closeLift(); // the close handler sets where to land, then land() below
    if (restoreWas) { history.scrollRestoration = restoreWas; restoreWas = ""; }
    requestAnimationFrame(land);
  });

  /** The page where the builder left it: the picture, or the price after "See price". */
  function land() {
    if (!landing) return;
    const { target, focus } = landing;
    landing = null;
    const top = parseFloat(getComputedStyle(root).getPropertyValue("--dyo-top")) || 0;
    window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - top - 8), behavior: "instant" });
    focus?.focus({ preventScroll: true });
  }

  // A tap or click, not the end of a drag that turned the picture.
  let press = null;
  picture.addEventListener("pointerdown", (e) => { press = { x: e.clientX, y: e.clientY, at: performance.now() }; });
  picture.addEventListener("click", (e) => {
    if (lifted || !press) return;
    const still = Math.hypot(e.clientX - press.x, e.clientY - press.y) < 8 && performance.now() - press.at < 600;
    press = null;
    if (still) lift(app ? "build" : "focus");
  });

  /* ---- The tray's steps -------------------------------------------------------
     Seven tabs over the form's steps (the research's Size, Walls, Finish, Colour, Doors, Inside,
     Extras): alcoves have no Walls, and the handle finish goes with handles that have no metal. */
  const GROUPS = ["size", "walls", "finish", "colour", "doors", "inside", "extras"];
  /** What is behind the doors is shown with them open; the rest with them shut. */
  const OPEN_FOR = new Set(["inside", "extras"]);
  let group = "size";
  const tabsBox = $(root, "[data-dyo-tabs]");
  const prevButton = $(root, "[data-dyo-prev]");
  const nextButton = $(root, "[data-dyo-next]");
  const groupsShown = () => GROUPS.filter((g) => $$(form, `fieldset[data-dyo-group="${g}"]`).some((el) => !el.hidden));

  function drawTray() {
    if (lifted !== "build") return;
    const list = groupsShown();
    let moved = false;
    if (!list.includes(group)) {
      const at = GROUPS.indexOf(group);
      group = list.find((g) => GROUPS.indexOf(g) > at) || list[list.length - 1];
      moved = true;
    }
    const key = list.join();
    if (tabsBox.dataset.key !== key) {
      tabsBox.textContent = "";
      list.forEach((g, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "dyo-tab";
        b.dataset.dyoTab = g;
        b.textContent = copy.builder.tabs[g];
        b.setAttribute("aria-label", `${copy.builder.tabs[g]}, ${copy.builder.count.replace("{n}", String(i + 1)).replace("{total}", String(list.length))}`);
        tabsBox.append(b);
      });
      tabsBox.dataset.key = key;
    }
    for (const b of $$(tabsBox, "[data-dyo-tab]")) {
      if (b.dataset.dyoTab === group) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    }
    for (const el of $$(form, "fieldset[data-dyo-group]")) el.classList.toggle("is-current", el.dataset.dyoGroup === group);
    const i = list.indexOf(group);
    const last = i === list.length - 1;
    prevButton.disabled = i <= 0;
    nextButton.classList.toggle("is-finish", last);
    nextButton.textContent = last ? copy.builder.finish : "\u2192";
    nextButton.setAttribute("aria-label", last ? copy.builder.finish : copy.builder.next);
    if (moved) syncGroup(true);
  }

  function showGroup(g, { force = false } = {}) {
    const changed = g !== group;
    group = g;
    drawTray();
    if (changed || force) syncGroup(force);
  }

  /** A new group on screen: its steps from the top, its tab in view, the doors as it needs them. */
  function syncGroup(instant) {
    if (steps) steps.scrollTop = 0;
    const tab = $(tabsBox, `[data-dyo-tab="${group}"]`);
    if (tab) tabsBox.scrollTo({ left: Math.max(0, tab.offsetLeft - (tabsBox.clientWidth - tab.offsetWidth) / 2), behavior: instant ? "instant" : "smooth" });
    // The picture follows the step: the doors open for what is inside them, shut for the rest.
    const wantOpen = OPEN_FOR.has(group);
    if (wantOpen !== open) {
      setOpen(wantOpen);
      drawPicture(design);
    }
  }

  function stepBy(n) {
    const list = groupsShown();
    const i = list.indexOf(group) + n;
    if (i >= list.length) {
      finishing = true;
      closeLift();
    } else if (i >= 0) {
      showGroup(list[i]);
    }
  }

  function drawBuildButton() {
    if (buildButton) buildButton.textContent = built ? copy.builder.reopen : copy.builder.open;
  }

  /** A phone (the site's own break at 940px) with a browser that has dialogs: the builder. */
  function setApp(on) {
    const next = Boolean(on) && canFocus;
    if (next === app) return;
    if (!next && lifted === "build") closeLift();
    app = next;
    root.classList.toggle("is-app", app);
    if (buildButton) buildButton.hidden = !app;
    drawBuildButton();
    showHint();
    queueChip();
  }

  // Whether the browser has 3D drawing at all. A browser that has it but cannot start it here
  // (a blocked graphics chip) fails in createView, caught below. No trial canvas (20 Nov 2026:
  // making one cost a laptop a fifth of a second, and it was never let go).
  function canRun3d() {
    return typeof window.WebGL2RenderingContext === "function" || typeof window.WebGLRenderingContext === "function";
  }

  function load3d() {
    if (view) return Promise.resolve(view);
    if (loading3d) return loading3d;
    if (!canRun3d()) {
      setStatus(copy.unavailable);
      for (const el of $$(root, '[data-dyo-mode="3d"]')) el.disabled = true;
      return Promise.resolve(null);
    }
    setStatus(copy.loading);
    loading3d = import("./scene.mjs")
      .then(({ createView }) => {
        canvas.hidden = false; // sized before the first frame
        view = createView(canvas, {
          // The price book, so the picture draws as many hinges on each door as the price counts.
          prices: cfg.prices,
          onLost: () => { setMode("drawing"); setStatus(copy.unavailable); },
          onRestored: () => setMode("3d"),
          // While the picture's lighting is being worked out, the note under it says how far it has got.
          onPhoto: (state, progress) => {
            if (mode !== "3d") return;
            const working = state === "tracing" || state === "photo";
            setStatus(working && copy.refining ? copy.refining.replace("{n}", String(Math.round(progress * 100))) : hint());
          },
        });
        view.setNight(night);
        setMode(chosenMode === "drawing" ? "drawing" : "3d");
        return view;
      })
      .catch((e) => {
        canvas.hidden = true;
        view = null;
        loading3d = null;
        setStatus(copy.unavailable);
        // A browser that could not start 3D drawing here will not on a second try either.
        if (/webgl/i.test(String(e?.message || e))) for (const el of $$(root, '[data-dyo-mode="3d"]')) el.disabled = true;
        return null;
      });
    return loading3d;
  }

  root.addEventListener("click", (e) => {
    const el = e.target.closest?.("button, a");
    if (!el || !root.contains(el)) return;
    if (el.dataset.dyoMode) {
      chosenMode = el.dataset.dyoMode;
      if (el.dataset.dyoMode === "3d") load3d().then((v) => v && setMode("3d"));
      else setMode("drawing");
    } else if (el.dataset.dyoDoors) {
      setOpen(el.dataset.dyoDoors === "open");
      drawPicture(design);
    } else if (el.dataset.dyoLight) {
      setNight(el.dataset.dyoLight === "night");
    } else if (el.hasAttribute("data-dyo-another-yes")) {
      // A fresh design of the same kind, the settings back to the start.
      design = normalise(DEFAULTS[design.unit]);
      kept[design.unit] = design;
      editing = -1;
      askAnother(false);
      writeForm(design);
      refresh({ fromForm: false });
      root.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (el.hasAttribute("data-dyo-another-no")) {
      askAnother(false);
    } else if (el.dataset.dyoMirror) {
      // One more or one fewer mirror; a new one opens the doors to show it.
      const step = Number(el.dataset.dyoMirror);
      const n = Math.max(0, Math.min(describe(design).doors, (design.mirrors || 0) + step));
      field("mirrors").value = String(n);
      askAnother(false);
      if (step > 0 && !open) setOpen(true);
      refresh();
    } else if (el.dataset.dyoTab) {
      showGroup(el.dataset.dyoTab);
    } else if (el.hasAttribute("data-dyo-prev")) {
      stepBy(-1);
    } else if (el.hasAttribute("data-dyo-next")) {
      stepBy(1);
    } else if (el.hasAttribute("data-dyo-build")) {
      lift("build", el);
    } else if (el.hasAttribute("data-dyo-done")) {
      closeLift();
    } else if (el.hasAttribute("data-dyo-enlarge")) {
      lift("focus", el);
    } else if (el.hasAttribute("data-dyo-close")) {
      closeLift();
    } else if (el.hasAttribute("data-dyo-chip")) {
      // To the full price and what makes it up, keeping the design's own address (#d=...).
      e.preventDefault();
      $(root, "[data-dyo-price]").scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (el.hasAttribute("data-dyo-add")) {
      addToProject();
    } else if (el.hasAttribute("data-dyo-send")) {
      openEnquiry([design], project.others);
    } else if (el.hasAttribute("data-dyo-send-project")) {
      openEnquiry(project.items, project.others);
    } else if (el.hasAttribute("data-dyo-copy")) {
      copyLink();
    } else if (el.dataset.dyoEdit) {
      editItem(Number(el.dataset.dyoEdit));
    } else if (el.dataset.dyoRemove) {
      removeItem(Number(el.dataset.dyoRemove));
    }
  });

  const personBox = $(root, "[data-dyo-person]");
  personBox?.addEventListener("change", () => { person = personBox.checked; drawPicture(design); });

  /* ---- A link to this design ---------------------------------------------- */

  let toastTimer = 0;
  function say(text) {
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
  }

  async function copyLink() {
    const link = linkFor(design);
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const input = document.createElement("input");
      input.value = link;
      document.body.append(input);
      input.select();
      try { document.execCommand("copy"); } catch { /* nothing more to try */ }
      input.remove();
    }
    say(copy.copied);
  }

  /* ---- My project ---------------------------------------------------------- */

  function addToProject() {
    if (editing >= 0 && editing < project.items.length) project.items[editing] = design;
    else if (project.items.length < 12) project.items.push(design);
    editing = -1;
    saveProject();
    drawProject();
    drawActions();
    say(copy.added);
    askAnother(true);
  }

  /** The "design another unit?" question under the actions, after a design is added. */
  function askAnother(show) {
    const box = $(root, "[data-dyo-another]");
    if (box) box.hidden = !show;
  }

  /** Doors open or shut in the picture, and the two buttons saying which. */
  function setOpen(next) {
    open = next;
    for (const b of $$(root, "[data-dyo-doors]")) b.setAttribute("aria-pressed", String((b.dataset.dyoDoors === "open") === open));
  }

  /** Day or night in the 3D picture, and the two buttons saying which. Only the lighting changes. */
  function setNight(next) {
    night = next;
    for (const b of $$(root, "[data-dyo-light]")) b.setAttribute("aria-pressed", String((b.dataset.dyoLight === "night") === night));
    root.dataset.dyoLight = night ? "night" : "day"; // the page's darker corners at night (the astro page's CSS)
    view?.setNight(night);
  }

  function editItem(i) {
    const item = project.items[i];
    if (!item) return;
    design = item;
    editing = i;
    writeForm(design);
    refresh({ fromForm: false });
    root.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function removeItem(i) {
    project.items.splice(i, 1);
    if (editing === i) editing = -1;
    else if (editing > i) editing -= 1;
    saveProject();
    drawProject();
    drawActions();
  }

  function drawActions() {
    const has = project.items.length > 0;
    for (const el of $$(root, "[data-dyo-add]")) el.textContent = editing >= 0 ? copy.update : copy.add;
    // With a project under way, sending happens from the project, all at once.
    for (const el of $$(root, "[data-dyo-send]")) el.hidden = has;
  }

  function drawProject() {
    const list = $(root, "[data-dyo-project]");
    const empty = $(root, "[data-dyo-project-empty]");
    list.textContent = "";
    let known = 0;
    let unpriced = 0;
    project.items.forEach((item, i) => {
      const p = guidePrice(item, cfg.prices);
      if (p.from) known += p.from; else unpriced += 1;
      const li = document.createElement("li");
      li.className = "dyo-item";
      const name = document.createElement("span");
      name.className = "dyo-item-name";
      name.textContent = title(item, cfg.finishes);
      const price = document.createElement("span");
      price.className = "dyo-item-price";
      price.textContent = p.from ? `${copy.from} ${money(p.from)}` : copy.quoted;
      const tools = document.createElement("span");
      tools.className = "dyo-item-tools";
      for (const [label, attr] of [[copy.edit, "dyoEdit"], [copy.remove, "dyoRemove"]]) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "dyo-text-button";
        b.textContent = label;
        b.dataset[attr] = String(i);
        b.setAttribute("aria-label", `${label}: ${name.textContent}`);
        tools.append(b);
      }
      li.append(name, price, tools);
      list.append(li);
    });
    empty.hidden = project.items.length > 0;
    const total = $(root, "[data-dyo-total]");
    total.hidden = project.items.length < 2 || !known;
    $(root, "[data-dyo-total-figure]").textContent = known ? money(known) : "";
    $(root, "[data-dyo-total-note]").hidden = !unpriced;
    const send = $(root, "[data-dyo-send-project]");
    send.disabled = !project.items.length && !project.others.length;
    for (const el of $$(root, "[data-dyo-count]")) {
      el.textContent = String(project.items.length);
      el.hidden = !project.items.length;
    }
  }

  for (const box of $$(root, 'input[name="dyo-other"]')) {
    box.checked = project.others.includes(box.value);
    box.addEventListener("change", () => {
      project.others = $$(root, 'input[name="dyo-other"]:checked').map((el) => el.value);
      saveProject();
      drawProject();
    });
  }

  /* ---- Sending: the site's own enquiry form, filled in --------------------- */

  function openEnquiry(items, others) {
    const modal = document.getElementById("enquiry-modal");
    const target = modal?.querySelector("form") || document.querySelector("form[data-ec-form]");
    const text = projectText({ items, others, prices: cfg.prices, finishes: cfg.finishes, linkFor });
    if (!target) {
      // No form on this page: carry the words to the contact page instead.
      try { sessionStorage.setItem("ss-dyo-enquiry", text); } catch { /* the visitor can still describe it */ }
      location.href = "/contact/";
      return;
    }
    const want = servicesFor({ items, others }, cfg.labels);
    // The form's script moves each card's name to data-field and sends one
    // joined line instead (site PR #46), so the cards are found either way.
    const cards = target.querySelectorAll('input[type="checkbox"][data-field="service"], input[type="checkbox"][name="service"]');
    for (const box of cards) {
      if (!box.value) continue; // the unlabelled first input that keeps the email heading
      const on = want.includes(box.value);
      if (box.checked !== on) {
        box.checked = on;
        box.dispatchEvent(new Event("input", { bubbles: true }));
        box.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    const detail = target.querySelector('textarea[name="detail"]');
    if (detail) {
      detail.value = text;
      detail.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (modal && typeof modal.showModal === "function") {
      if (!modal.open) modal.showModal();
      modal.scrollTop = 0;
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---- The picture sticks just under the site's header ---------------------- */

  // Wherever that header really ends: it is not the same height on every
  // screen, and on a preview link the comment bar pushes it down the page.
  const header = document.querySelector("[data-site-header]");
  let placing = 0;
  function placeStage() {
    placing = 0;
    if (!header) return;
    const pos = getComputedStyle(header).position;
    const stuck = pos === "sticky" || pos === "fixed";
    const bottom = stuck ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 0;
    root.style.setProperty("--dyo-top", `${bottom + (window.innerWidth >= 940 ? 16 : 0)}px`);
  }
  const queuePlace = () => { if (!placing) placing = requestAnimationFrame(placeStage); };
  window.addEventListener("scroll", queuePlace, { passive: true });
  window.addEventListener("resize", queuePlace);
  placeStage();

  /* ---- The price tab on a phone (Denis, 18 Dec 2026: "put the price bottom right") ----
     Shown while the choices are on screen and the full price under them is not, so
     the figure is always in sight as the design changes, and never twice. A computer
     shows it under the picture instead (CSS). */
  const choices = form;
  let chipping = 0;
  function placeChip() {
    chipping = 0;
    const vh = window.innerHeight;
    const a = choices.getBoundingClientRect();
    const b = fullPrice.getBoundingClientRect();
    const inChoices = a.top < vh * 0.85 && a.bottom > vh * 0.3;
    const priceSeen = b.top < vh - 40 && b.bottom > 60;
    root.classList.toggle("is-chip-shown", !lifted && !app && inChoices && !priceSeen);
  }
  function queueChip() { if (!chipping) chipping = requestAnimationFrame(placeChip); }
  window.addEventListener("scroll", queueChip, { passive: true });
  window.addEventListener("resize", queueChip);
  placeChip();

  /* ---- Start ---------------------------------------------------------------- */

  writeForm(design);
  for (const el of $$(root, "[data-dyo-3d-only]")) el.hidden = true;
  const phone = window.matchMedia?.("(max-width: 939px)");
  setApp(phone?.matches);
  phone?.addEventListener?.("change", (e) => setApp(e.matches));
  document.addEventListener("click", (e) => {
    const link = e.target.closest?.('a[href="#design"]');
    if (!app || !link || root.contains(link)) return;
    e.preventDefault();
    lift("build", link);
  });
  setStatus(hint());
  refresh({ fromForm: false });
  drawProject();
  root.classList.add("is-live");

  // The 3D view is fetched once the builder is on screen, unless the visitor
  // has asked their browser to save data: then it waits for the 3D button.
  const saver = navigator.connection?.saveData === true;
  if (!saver && "IntersectionObserver" in window) {
    const seen = new IntersectionObserver((entries) => {
      if (entries.some((x) => x.isIntersecting)) {
        seen.disconnect();
        load3d();
      }
    }, { rootMargin: "200px" });
    seen.observe($(root, "[data-dyo-picture]"));
  }

  window.addEventListener("hashchange", () => {
    if (history.state?.dyoBuild && !lifted) return; // passing through the builder's spent entry
    const next = fromHash();
    if (!next || encode(next) === encode(design)) return;
    design = next;
    editing = -1;
    writeForm(design);
    refresh({ fromForm: false });
  });
}
