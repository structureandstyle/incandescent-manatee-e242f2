/**
 * Wave-one page bodies: fitted wardrobes, walk-in wardrobes, alcove units and
 * the cost guide. Written 30 Aug 2026 against SS_COPY_TONE_PROTOCOL_v1.4 (ops
 * repo root) and sourced ONLY from confirmed facts:
 *
 *   - the client's questionnaire answers (`answers.ts`, ingested 30 Aug 2026,
 *     transcription in the ops repo at docs/content-questionnaire-answers.md)
 *   - `site.ts` service definitions and the Business Profile facts
 *
 * Nothing here asserts a specific past job, a figure, or a capability the
 * answers do not support: the Truth gate blocked ten invented case claims on
 * 24 Aug and nothing of that kind is written again. Case-study material waits
 * on Q44 to Q49.
 *
 * Prices appear ONLY in the priceTables and priceNotes of the cost guide,
 * transcribed from the client's pricing document of 31 Aug 2026, and in the
 * per-service price lines in site.ts from the same source. No other string
 * carries a figure beyond the confirmed £2,000 general minimum, with one
 * exception since 5 Dec 2026: the walk-in page's cost answer (£2,300 and
 * £5,000), a People also ask answer repeating figures from those same
 * sources.
 *
 * The manufacturing FAQ line appears exactly once on the site, on the fitted
 * wardrobes page, in the protocol's fixed wording. Do not repeat it anywhere
 * (protocol section 10: one FAQ entry is the whole allocation).
 *
 * Service-specific entries are added only after their copy has been reviewed.
 * A missing entry keeps that service noindexed rather than publishing a thin
 * version of the shared template.
 */

import type { QuestionKey } from "./answers";

/**
 * A paragraph or answer that needs more than plain words (5 Dec 2026, the
 * alcove units page): plain runs, an inline link, or an open question that
 * renders through <Value>, so it shows in <Ask> brackets until the client's
 * answer lands in answers.ts. The key must also be in the page's gate
 * (page-gates.ts), or verify fails the build. A plain string renders exactly
 * as before, so pages that use none of this are unchanged.
 */
export type CopyPart = string | { href: string; text: string } | { ask: QuestionKey };
export type CopyText = string | CopyPart[];

export type ServiceCopy = {
  /** Body paragraphs rendered after the photography, before the spec sections. */
  intro: string[];
  /**
   * Per-service lead lines for the shared spec sections, keyed by section id
   * (cost, how-long, made-from, fitting, after). The spec-table FACTS are
   * identical across pages by design; these leads are what stops the five
   * sections reading as the same page seven times. A missing key falls back
   * to the template's generic lead.
   */
  leads?: Record<string, string>;
  /** Extra sections. Set `after` to place one after a named shared section. */
  /* `key` names a section for `photos` and `photosNeeded` below (6 Dec 2026). */
  sections: { meta: string; heading: string; body: CopyText[]; after?: string; key?: string }[];
  /* PHOTOS BESIDE THE SECTIONS, 6 December 2026, alcove only (opt-in: a page
     without these renders exactly as before). His real photographs, one beside
     each section it suits, keyed by the template section id ("cost",
     "fitting", "after") or a copy section's `key` ("work"). No visible
     description under a picture, a caption naming the service only, alt text
     from work-gallery.ts in the area pages' shape (plate-services.ts; ops
     SS_KASPAR_REVIEW_RULES.md K20). `photoSubject` is that caption. */
  photos?: Partial<Record<string, { file: string; ratio?: string; alt?: string }>>;
  photoSubject?: string;
  /* PREVIEW ONLY: a grey box saying which photo is still needed from him.
     Rendered only when the build runs with SS_PREVIEW_PHOTO_SLOTS=1, so a
     release build carries none and the section simply shows no picture
     (scripts/verify-build.mjs fails a release build that carries one). */
  photosNeeded?: Partial<Record<string, string>>;
  /* The first screen with his photograph and a facts strip in place of the
     summary line (6 Dec 2026). `layout`: "a" the photo first, large, the
     strip under the H1 (Denis's pick for the alcove page, 6 Dec 2026); "b"
     the H1 and strip beside the photo on a desktop, stacked on a phone. */
  /* A fact's text may carry an open question (CopyText, 8 Dec 2026: the
     walk-in page's starting price); a plain string renders as before. */
  hero?: { photo: { file: string; ratio?: string; alt?: string }; layout: "a" | "b"; facts: { label: string; text: CopyText }[] };
  /* The guide price row as a list (ours, so bulleted freely) and the lines
     kept under it. Every figure must also be in the service's own price line
     (site.ts), or the build stops. */
  priceList?: { items: string[]; notes: string[] };
  /* His q11 answer ("What moves it") as a list: the same words, only the
     commas and the last "and" go. Split from answers.ts at render time, so
     the words cannot drift from his. */
  moversAsList?: boolean;
  /* The made-from sentence (his, with the page's subject) as a list: the same
     words, only the commas and the "or" go (Denis on demo A, 6 Dec 2026). */
  madeFromAsList?: boolean;
  /* On a phone, each spec row's label sits above its text instead of in a
     narrow column beside it (Denis, 6 Dec: "align the text left side"). */
  stackRowsOnPhones?: boolean;
  /* A line drawing beside a section's lead, by section id, from
     service-drawings.ts. */
  drawings?: Partial<Record<string, string>>;
  /* Small material samples beside a section's lead, by section id. A tile
     with `needed` and no `file` is a preview-only grey box, like photosNeeded. */
  /* `illustration`: a generated image, not a photograph. Its <img> carries
     data-illustration and the page gains the illustrations line
     (IllustrationNote.astro), which verify-build.mjs checks (K23). */
  swatches?: Partial<Record<string, { label: string; file?: string; alt?: string; needed?: string; illustration?: boolean }[]>>;
  /**
   * Guide-price tables, rendered directly after the cost section. Source:
   * the client's pricing document, 31 Aug 2026 (ops repo,
   * Structure_and_Style_Guide_Pricing_Wardrobes_Alcoves.pdf). Figures are
   * transcribed, never invented; the board brand named in the source stays
   * off the page pending a ruling (see the ops notes).
   */
  priceTables?: { title: string; note: string; columns: string[]; rows: string[][] }[];
  /** Paragraphs rendered under the price tables. A CopyText since 5 Dec 2026
   *  (the cost guide's link to the walk-in page); plain strings render as
   *  before. */
  priceNotes?: CopyText[];
  /** Question-and-answer block. First sentence of every answer answers. */
  faqs: { q: string; a: CopyText }[];
};

export const SERVICE_COPY: Partial<Record<string, ServiceCopy>> = {
  "fitted-wardrobes": {
    /* Kaspar's own opening, 6 September 2026, replacing ours. His em dash
       became a colon; nothing else in the first paragraph is changed.

       THE SECOND PARAGRAPH IS HIS WITH THREE WORDS ADDED. He wrote "with much
       of our work in Hampstead, Belsize Park, Kentish Town, Camden and
       surrounding areas", which is the claim about where most of the work
       happens that the 5 Sep note below this used to say had no source. It has
       one now: him, in writing. What his sentence lost is the phrase "north
       London", which is the target sheet's standout term for this page
       (difficulty 7, the highest CPC on the sheet, a top-three floor at month
       12) and appeared nowhere on the site until 5 Sep. So it ends "...and
       surrounding areas of north London", which is true of all four districts
       and keeps the term in body copy. Told, not asked.
       ISLINGTON ADDED, 10 November 2026, at a founder's request. Four of the
       first nine real enquiries came from Islington, Angel, EC1V and N19, and
       Search Console (UK, 11 Oct to 8 Nov) shows "bespoke wardrobes islington"
       at 36 impressions and "fitted wardrobes islington" at 9. Islington is on
       his Where we work list and his Business Profile service area. Kaspar's
       own sentence stays as he wrote it; the new one follows it. */
    intro: [
      "A fitted wardrobe is designed and made specifically for your room, taking into account the available space, the proportions of the room and what you need to store. The interior is planned around how you use it, from hanging space and shelving to drawers and other storage. You don't need to have everything worked out before getting in touch: understanding what you need and helping develop the right layout is part of the service.",
      "We design and fit wardrobes across north London, with much of our work in Hampstead, Belsize Park, Kentish Town, Camden and surrounding areas of north London. We also fit wardrobes in Islington.",
    ],
    /* THE COST AND MADE-FROM LEADS NAME THE WARDROBE THE WAY IT IS SEARCHED,
       27 September 2026. Search Console, 18 Aug to 25 Sep: 45 wardrobe
       queries, 411 impressions, average position 45, and the commonest shape
       is "bespoke wardrobes <area>". Neither "bespoke wardrobe" nor "built-in
       wardrobe" appeared in any visible text on the site. Protocol section 5
       allows "bespoke" as the category word ("Bespoke wardrobes" is its own
       example). Both leads are ours; his lines on this page are untouched. */
    /* THREE OF OUR LEADS PLAINER, 8 December 2026 (the alcove pattern: "our
       stiff lines plain"; ops research ss-money-pages-2026-12-05,
       alcove-pattern-2026-12-06.md). They were ours from 31 Aug and 27 Sep:
       "For a bespoke wardrobe, the honest answer is a range until the room is
       measured, and one visit turns it into a firm number."; "The lead time
       runs in weeks, and the fitting itself takes days rather than weeks.";
       "Ceilings, floors and walls are rarely straight, and a wardrobe wall
       meets all three at once." The facts stay: the itemised quotation after
       the survey (q20, site.ts), and the wall, floor and ceiling a wardrobe
       meets (his Scribing row, q31). The how-long lead is the pattern's own,
       as on the alcove page, and does not repeat "4 to 8 weeks". The
       made-from lead was already plain and stays. */
    leads: {
      "cost": "After we've measured the room, we'll give you a firm, itemised price for your bespoke wardrobe.",
      "how-long": "Here's how the weeks split between booking, drawings and fitting.",
      "made-from": "Which board suits a built-in wardrobe depends on the room, the finish you want and the budget.",
      "fitting": "A wardrobe often meets the floor, the walls and the ceiling, so we'll fit it to each of them.",
      /* His, 6 September 2026. The guarantee and adjustment rows under it
         are Q35 and Q36, reworded the same day: see answers.ts. */
      /* His sentence, 7 September 2026 at 21:22, placed here by Denis on
         8 September: the screenshot showed the heading and a generic lead with
         no page in the crop. It replaces ours. */
      "after": "Fitted furniture can require minor adjustments as it settles into the room. What matters is knowing we'll come back and put it right.",
    },
    /* TWO SECTIONS CAME OFF ON 6 SEPTEMBER 2026: "What a fitted wardrobe run
       includes" ("id remove this") and "Cut to the wall as it actually is"
       ("remove please"), each under a screenshot of the section it named.
       What they carried is now elsewhere on the page in his own words: the
       starting specification is the "What's included" row of the cost table,
       the days on site are the "On site" row, and scribing is the fitting
       section. The page is shorter by two headings and says the same things
       once. */
    sections: [
      /* NEW, 5 December 2026 (ops research ss-money-pages-2026-12-05, PLAN.md
         section 3 item 2), waiting for his yes on the preview. One section,
         three short paragraphs, each pointing to the page that covers that room
         in full (K12: one sentence and a link where another page explains it).
         It sits straight after the price, as the walk-in page's rooms section
         does.

         His facts only, in this page's own sentences (K11), each kept to the
         fact that says we fit it and a link, because the same detail already
         sits on four or five other pages (the independent check of 5 Dec):
           - Alcoves: wardrobes "fit into alcoves" (Camden, 23 Nov); the two
             alcoves may differ in width and matching details connect them
             (his built-in wardrobe guide, 24 Oct); "base cupboards with
             shelving above" is his live alcove page's own phrase, so the link
             sentence is true of the live page. Put in his "If you have X,
             we'll Y" shape with "we" and "you" (K25), at the planning
             session's request after the copy check of 5 Dec. It keeps "a
             matching pair" and "even when one alcove is wider", so it is not
             the alcove page's proposed bedroom sentence (#88), "If your
             bedroom has a chimney breast, we'll design and fit a wardrobe
             into each alcove beside it."
           - Loft rooms: wardrobes fit "under sloping ceilings" (Camden,
             23 Nov). Where the hanging and the drawers go under a slope is
             already on Camden, Islington, the walk-in page (#89), the walk-in
             guide (#90) and his wardrobe guide, so it is left to the guide.
           - Walk-ins: he designs and fits them (his walk-in page). "Spare
             bedroom" is not used: it is an open card on the walk-in page.
             "Dressing rooms" is not in the heading: he has not used the word
             himself and the paragraph does not need it.
         No link to /loft-wardrobes/ (not cleared by him) or the unpublished
         walk-in guide. Nothing on over-bed wardrobes or sliding doors: he has
         not said he fits them. */
      {
        meta: "Rooms",
        key: "rooms",
        heading: "Fitted wardrobes for alcoves, loft rooms and walk-ins in north London",
        after: "cost",
        body: [
          [
            "If you have a chimney breast, we'll fit a matching pair of wardrobes into the alcoves either side, even when one alcove is wider. If you'd rather have cupboards with shelving above, our ",
            { href: "/alcove-units/", text: "alcove units" },
            " page covers those.",
          ],
          [
            "We can also fit wardrobes under the sloping ceiling of a loft room. Our ",
            { href: "/journal/built-in-wardrobe-ideas/", text: "built-in wardrobe ideas" },
            " guide shows how the hanging space and drawers are arranged under a slope.",
          ],
          [
            "If you can give a whole room to your clothes, we also design and fit ",
            { href: "/walk-in-wardrobes/", text: "walk-in wardrobes" },
            ".",
          ],
        ],
      },
    ],
    /* Three questions, his answers, 6 September 2026. The fourth, on the
       guarantee, came off: it repeated the "What happens afterwards" section
       word for word, and he wrote the new set as three. "Will you come back
       if a door moves?" is now asked the way he phrased it.

       THE LAST THREE ARE OURS, 5 December 2026, waiting for his yes on the
       preview. Each is a People also ask question Google showed on 5 Dec
       (DataForSEO, desktop and mobile, from Belsize Park NW3; ops research
       ss-money-pages-2026-12-05/serps-raw/), word for word:
         - "How long do fitted wardrobes last?": "bespoke fitted wardrobes
           london", desktop, 15:47 UTC.
         - "What is a bespoke wardrobe?": "bespoke wardrobes london", desktop,
           15:50 UTC, and "bespoke fitted wardrobes london", mobile, 16:06 UTC.
         - "Who is the best for fitted wardrobes?": "fitted wardrobes", desktop,
           15:52 UTC.
       Left out: the IKEA, John Lewis, Wickes, B&Q and Howdens questions (about
       other firms), and the depth and cost questions, which the walk-in page
       (#89) already answers.

       Lifespan: his own Camden sentence word for word (23 Nov; K4), "We
       expect our fitted wardrobes to last well beyond 10 years with normal
       use and care", then the 10-year structural guarantee, which he put in
       the same answer himself (K12 allows a trust fact the question invites;
       K16 wants two or three sentences). The copy check of 5 Dec found our
       "should last" softer than his "We expect" and the guarantee passive, so
       the planning session asked for his sentence and the guarantee in "we".
       The guarantee is in his own later words for this page, "the structural
       integrity of the joinery" (Q35, reworded by him on 6 Sep to replace
       "the structure and joinery", which the home page FAQ and the cost guide
       still carry). Camden asks the same question with
       the same first sentence; it stays here as this page's main search
       question (planning session, 5 Dec).
       Bespoke: he has not given a one-line definition of a bespoke wardrobe
       (his Camden answer to "What are bespoke fitted wardrobes?" is live there
       and is not reused whole), so this is our two-sentence draft from two of
       his Camden phrases, "made to measure for your room" and the door style
       and finish being the customer's choice (23 Nov): the definition, then
       the choice (K16), asked on a card. The second sentence matches no
       other page: the alcove page (#88, e06d485) now ends its bedroom line
       "The door style and finish are your choice.", and Camden says "You can
       choose the door style and finish". The page's opening already says how the
       inside is planned, so the answer stops there. Our Camden line "designed for one room rather
       than bought in standard sizes" is not used: he replaced it.
       Best: answered as how to choose, from his Islington answer of 26 Nov
       (photos of completed projects, customer reviews, what the quote and
       guarantee include, public liability insurance), in new sentences so the
       live Islington answer and Hampstead's "What should I check before
       hiring a carpenter?" are not repeated, and asked on a card. "Guarantee",
       the word this page uses; he wrote "warranty" there, and that card is
       open on the Islington link. No figures he left out (five million
       pounds, the 2-year term). No comparison with other firms (Q29, Q59).
       Its last sentence says what ours includes: his own closing line from
       that Islington answer, "We offer a 10-year structural warranty on our
       fitted joinery", with "guarantee", this page's word, for "warranty".
       Added at the planning session's request on 5 Dec so the answer does
       not only send the reader to check others. It is a different sentence
       from the lifespan answer's guarantee line. */
    faqs: [
      {
        q: "Where is the furniture made?",
        a: "Each project is made to the approved drawings and specification. Depending on the design and finish, components may be prepared off-site or made and finished as part of the installation.",
      },
      {
        q: "What happens if something needs adjusting after installation?",
        a: "If doors, drawers or other moving parts require adjustment in the 2-year aftercare period, we will come back and put them right.",
      },
      {
        q: "How do I look after the finish?",
        a: "Care depends on the material and finish. We provide advice on how to clean and maintain your furniture, including which products to use and what to avoid.",
      },
      {
        q: "How long do fitted wardrobes last?",
        a: "We expect our fitted wardrobes to last well beyond 10 years with normal use and care. We guarantee the structural integrity of the joinery for 10 years.",
      },
      {
        q: "What is a bespoke wardrobe?",
        a: "A bespoke wardrobe is made to measure for your room. You choose its door style and finish.",
      },
      {
        q: "Who is the best for fitted wardrobes?",
        a: "The best one for you is a company whose finished wardrobes and customer reviews you've seen for yourself. Before you choose, ask what its quote and guarantee include and whether it holds public liability insurance. We offer a 10-year structural guarantee on our fitted joinery.",
      },
    ],
    /* THE ALCOVE PATTERN, 8 December 2026 (the planning session, after Denis
       locked the alcove page on 6 Dec and the walk-in page on 8 Dec; ops
       research ss-money-pages-2026-12-05, alcove-pattern-2026-12-06.md): his
       photos beside the sections, a facts strip on the first screen, his
       lists as lists, our three-step diagram, the three material samples.
       Every piece is opt-in and other pages build byte-identical.

       Photos, each checked by eye on 8 Dec, one room per section, never the
       same room twice. Where else each is live on the released site:
       - first screen, fitted-wardrobes-08: tall white handleless doors floor
         to ceiling along two walls, his strongest fitted wardrobe photo and
         landscape, so it takes the 16:9 first screen; also on the home page,
         Hampstead and Recent work
       - cost, 12: the Islington wardrobe with its four doors open on a
         hanging rail and shelves, the "straightforward internal layout,
         standard shelving and hanging space" his What's included row
         describes; a 4-door run, which the price list's 4-door figure covers
         (K22); Recent work only
       - rooms, 03: navy panelled doors under a sloping loft ceiling (the
         planning session's suggestion); Recent work, and the held Primrose
         Hill page
       - fitting, 02: a white Shaker run fitted wall to wall up to the cornice;
         Recent work only (its blurred patch is site PR #13's)
       - after, 04: a wardrobe open on its doors and drawers, the moving parts
         his Adjustments row names; Recent work only
       Reordered the same day after an independent check: 04 first stood
       beside the cost section, straight after 08, and both are from the
       green-walled house (04 is likely the inside of the 08 run), so the same
       room came twice in a row. 12 and 04 swapped. Two alt texts are this
       page's own (K20: one short sentence about the joinery; /work/'s for 12
       runs to 40 words and 03's names the roof window).
       Left out: 10, the loft unit of 03 before its doors went on (same room,
       floor sheeting and a paint tin in view); 11, the same Islington
       wardrobe as 12, closed, and portrait, which the 16:9 first screen would
       crop hard; 09, which leads the live Islington page; 01, 05, 06 and 07,
       on area pages only; the small photo from his old website, which suits
       no section and whose job is unconfirmed. Every section has a photo, so
       there is no grey box on this page. No caption under any photo (Denis,
       6 Dec). */
    photoSubject: "Fitted wardrobes",
    photos: {
      cost: {
        file: "/images/fitted-wardrobes/fitted-wardrobes-12.webp",
        ratio: "3 / 4",
        alt: "Fitted wardrobe with its four white doors open: a hanging rail and shelves, lined in grey and softly lit",
      },
      rooms: {
        file: "/images/fitted-wardrobes/fitted-wardrobes-03.webp",
        alt: "Fitted wardrobes under a sloping ceiling: navy panelled doors, with lit open shelves at the end",
      },
      fitting: { file: "/images/fitted-wardrobes/fitted-wardrobes-02.webp" },
      after: { file: "/images/fitted-wardrobes/fitted-wardrobes-04.webp", ratio: "3 / 4" },
    },
    /* How long's three rows as three steps, as on the alcove and walk-in
       pages, with this page's own row words (service-drawings.ts). */
    drawings: { "how-long": "fitted-three-steps" },
    /* The same three samples as the alcove and walk-in pages (see the alcove
       page's note). */
    swatches: {
      "made-from": [
        { label: "painted MR MDF", file: "/images/journal/painted-shaker-door-sample-sage.webp", alt: "Painted MR MDF sample: a sage green painted door panel with a Shaker edge", illustration: true },
        { label: "melamine and decorative boards", file: "/images/materials/decorative-board.webp", alt: "A wood-effect decorative board, edge banded" },
        { label: "natural wood veneer", file: "/images/materials/veneered-board.webp", alt: "Natural wood veneer with a strong, dark grain" },
      ],
    },
    madeFromAsList: true,
    moversAsList: true,
    stackRowsOnPhones: true,
    /* The guide price as a list (ours). The 2-door starting prices are his,
       from the cost guide's 2-door column (his pricing document): melamine
       £2,300, hand-painted £2,500, professionally sprayed £3,200, oak veneer
       £3,700. Only melamine was on this page before, so one card asks his
       yes for the other three. The 4-door figure was already here. */
    priceList: {
      items: [
        "Melamine, from £2,300",
        "Hand-painted, from £2,500",
        "Professionally sprayed, from £3,200",
        "Oak veneer, from £3,700",
      ],
      notes: [
        "Based on a 2-door wardrobe up to 1.2m wide.",
        "A 4-door wardrobe starts from £4,000 in melamine.",
      ],
    },
    /* The facts are his live words: the from-price (site.ts bandPrice, his
       pricing document), q07 ("Lead time typically 4 to 8 weeks"), q35 ("10
       years on the structural integrity of the joinery") and the area. The
       labels are ours. */
    hero: {
      photo: { file: "/images/fitted-wardrobes/fitted-wardrobes-08.webp" },
      layout: "a",
      facts: [
        { label: "Guide price", text: "From £2,300" },
        { label: "Lead time", text: "Typically 4 to 8 weeks" },
        { label: "Guarantee", text: "10 years on the structural integrity of the joinery" },
        { label: "Area", text: "North London" },
      ],
    },
  },

  "walk-in-wardrobes": {
    /* Kaspar's own opening, 6 September 2026, replacing ours. */
    intro: [
      "A walk-in wardrobe is designed around the room and how the storage will be used. Hanging space, drawers, shoe storage and shelving are planned together to make the best use of the available space.",
      "Loft rooms, box rooms and spaces under eaves can also work particularly well for fitted storage, with sloping ceilings and awkward angles incorporated into the design rather than simply boxed off.",
    ],
    leads: {
      /* OURS, reworded 7 Dec 2026 (the alcove pattern: our stiff lines plain).
         The cost, made-from, fitting and after leads are ours, from 31 Aug
         2026 (site b010483), before his 6 Sep review; only the how-long lead
         below is his. They were: "A whole room's fit-out sits behind a single
         itemised quotation for the agreed scope."; "In a walk-in the inside is
         on show, so interior finishes matter as much as fronts."; "A flat,
         square wall is the exception in these rooms rather than the rule.";
         "Rails, runners and hinges carry the daily traffic, and each carries
         its manufacturer's warranty." The facts stay: the itemised quotation
         (site.ts), the hardware warranty (q35), scribing (q31). Tightened the
         same day after an independent check: the quotation follows the survey
         for the agreed design (q20, site.ts), and "rails" left the warranty
         line because q35 names hinges, runners and other hardware only. */
      "cost": "After the survey, we'll prepare an itemised quotation for the agreed design.",
      /* Kaspar's own line, 6 September 2026, in place of ours about the design
         week. His says what a reader of this page is actually asking: a
         walk-in is a bigger job than a wardrobe run and the time follows the
         room. The design week is still on the page, in the row below.

         He read the materials and fitting sections on the same pass and wrote
         "same as for wardrobes" against both. Read as what it says, that the
         answers there are the wardrobe answers, which they already are: those
         rows are the shared Q22, Q24, Q28, Q43, Q31 and Q33, identical on
         every service page. Nothing was changed on the strength of it. */
      "how-long": "Walk-in wardrobes are larger projects, so installation time depends on the size of the room and the specification.",
      "made-from": "In a walk-in you see the inside every day, so its finish matters as much as the outside.",
      "fitting": "If your walls or ceiling aren't straight, we'll fit the walk-in to follow them, with no gaps.",
      "after": "You'll use the runners and hinges every day, and each comes with its manufacturer's warranty.",
    },
    sections: [
      /* NEW, 5 December 2026 (ops research ss-money-pages-2026-12-05, PLAN.md
         section 2, items 1 and 2), waiting for his yes on the preview. Both
         sit straight after the price (after: "cost"), whose "What moves it"
         row already names the size of the room and the number of fitted runs.

         The rooms: his own opening above names loft rooms, box rooms and
         eaves, and it stays as he wrote it; this says only what we do in
         them, one plain line each in his "If you have" shape (rule K25). The
         loft line carries one of his facts (hanging space where the ceiling
         is highest: Camden, 23 Nov; Islington, 26 Nov) and none of his area
         page sentences (rule K11); the drawer detail is left for the walk-in
         ideas guide. On the preview a closed card shows this section beside
         his opening and asks whether it may be added (planning session's
         call, 5 Dec). "Box room" and "dressing room" are his words; "spare
         bedroom" is not. ANSWERED 8 Dec 2026: Denis answered for him on the
         review link ("i already anwsered this question for him. i said yes,
         he does"), so "or a spare bedroom" stays and the card is gone. */
      {
        meta: "Rooms",
        key: "rooms",
        heading: "Walk-in wardrobes for loft rooms and box rooms in north London",
        after: "cost",
        body: [
          "If you have a loft room, we'll plan the walk-in around the sloping ceiling and can put hanging space where it's highest.",
          "If you have a box room or a spare bedroom, we can turn it into a dressing room.",
        ],
      },
      /* The layouts: people choosing a walk-in want to know how big a room
         each layout needs, and this page gave no size. Every size is his to
         give, so each is an open question (answers.ts, walkIn* keys) with a
         closed card on the preview that also asks whether he fits that
         layout at all. Sizes vary by room, so each paragraph says
         "normally" once (rule K9), and the layout names are not explained
         (rule K8). Nothing he has written says he fits a U-shape or an
         island; his wardrobe guide covers an L-shaped run, and its corner
         line ("the corner needs a planned access arrangement. Clothes,
         shelves and drawers must remain reachable") is the third sentence,
         with his "remain reachable" kept. */
      {
        meta: "Layouts",
        key: "layouts",
        heading: "Walk-in wardrobe layouts and room sizes in north London",
        after: "cost",
        body: [
          [
            "We'd normally plan a single-wall walk-in for a room from ",
            { ask: "walkInSingleWallRoom" },
            ", and an L-shape for a room from ",
            { ask: "walkInLShapeRoom" },
            ". We plan the corner so clothes, shelves and drawers remain reachable.",
          ],
          [
            "We'd normally plan a U-shape for a room from ",
            { ask: "walkInUShapeRoom" },
            ". For a walk-in with an island in the middle, we'd plan for a room from ",
            { ask: "walkInIslandRoom" },
            ".",
          ],
        ],
      },
      /* OURS, 30 Aug 2026 (site 8225494), from his questionnaire answers q15,
         q42 and q24; reworded 7 Dec 2026 in plain words (the alcove pattern),
         the facts unchanged. Headings were "Designed around what you keep" and
         "Matching what you already own" (now the product, then what it is
         planned around, rule K17). "So you do not need to arrive with a plan"
         went: his own answer to "Do you design it, or do I?" says it (K12).
         Bodies were: "Rail heights come from what hangs. Drawer and shelf
         splits come from what folds. We ask about all of it at the
         consultation, so you do not need to arrive with a plan." / "Mirrors,
         glass, metal details and specialist handles can be worked into the
         design, and integrated lighting is specified where the design calls
         for it." / "Finishes include spray-painted and hand-painted work,
         natural and stained veneers, and decorative boards. There is no single
         house finish: the right one depends on the design, how the room is
         used and what it needs to match." */
      {
        meta: "Planning",
        key: "planning",
        heading: "Walk-in wardrobes planned around what you keep",
        body: [
          "At the consultation we'll ask what you hang and what you fold, then plan the rails, drawers and shelves around it.",
          "We can add mirrors, glass, metal details, specialist handles and lighting where the design calls for them.",
        ],
      },
      {
        meta: "Finish",
        key: "finish",
        heading: "Walk-in wardrobe finishes to match your home",
        body: [
          "Painted finishes can be sprayed or hand-painted, and veneers can be natural or stained. We'll help you pick a finish that suits the design, how you use the room and what it needs to match.",
        ],
      },
    ],
    faqs: [
      {
        q: "How soon can a walk-in wardrobe be fitted?",
        a: "Lead time is typically 4 to 8 weeks, depending on the project and the current schedule. Installation dates are allocated when the deposit is paid and confirmed as the project progresses.",
      },
      {
        q: "Do you design it, or do I?",
        /* His answer, 6 September 2026. The screenshot it was read from ends
           at "the finish you want", which is a complete sentence; if there
           was a clause after it, it did not survive the crop. */
        a: "You do not need to arrive with a finished design. If you already have ideas, we can work from them; otherwise, we can develop the layout around the room, your storage requirements and the finish you want.",
      },
      /* His answer, 7 September 2026, under a screenshot of ours. The alcove
         page's sibling question got his answer on 6 September; this one he
         reached the following evening. */
      {
        q: "Can it match furniture we already have?",
        a: "We can select materials, colours and finishes to complement existing furniture, flooring and other finishes within your home.",
      },
      {
        q: "What do you need from us before fitting?",
        a: "Clear personal belongings from the area being fitted and make sure we can reach it. Anything project-specific is agreed before installation, and floors and the surrounding area are protected before work starts.",
      },
      /* THE LAST THREE ARE OURS, 5 December 2026, waiting for his yes on the
         preview. Each is a People also ask question Google showed for "walk in
         wardrobes london" on 5 Dec (mobile, from Belsize Park; ops research
         ss-money-pages-2026-12-05/serps-mobile-and-walkin.json), word for word.
         The fourth on that list, "Does Wickes do fitted wardrobes?", is about
         another firm and is left out.

         Depth: his figures and hedges from the built-in wardrobe guide's
         dimensions table (24 Oct): hinged, often around 600 to 650 mm overall;
         around 550 to 600 mm clear inside for hanging; around 350 to 400 mm for
         folded clothes; his "conventional hanging"; and his sentence "Final
         sizes depend on your clothing, reach, room and selected fittings",
         word for word and on its own, last (rule K4).

         Planning: his listed-home step from Islington (26 Nov: check whether
         the home is listed; if it is, ask the council before work starts
         whether the joinery needs listed building consent, "especially if
         fitting it involves removing or altering original skirting or wall
         panelling"), in his order and nothing wider: no general planning
         advice, and nothing speaks for the council (rule K18). 8 Dec 2026:
         HIS SENTENCE WORD FOR WORD, as he wrote it on the Islington page (32
         words: the 25-word limit is for our lines, not his). It had been split
         and reworded (7 Dec), which broke the standing rule that his words
         never change; the planning session put it back when Denis moved on
         without choosing. His first sentence there names conservation areas
         and Islington's own map, which do not fit a page covering several
         boroughs, so the line before his is ours: "Check whether your home is
         listed", linked to the national list. The card says which is his. He cut our "usually needs
         no planning permission" there, so nothing here says or implies it.
         This page covers several boroughs, so the one official link is the
         national list of listed buildings (Historic England, checked 5 Dec),
         not one council's page. Drafted from his words, so it is a card on
         the preview.

         Cost: the question asks about built-in wardrobes, so the first
         sentence answers with his fitted wardrobe start (pricing document,
         31 Aug: two doors up to 1.2m in melamine from £2,300, the cost
         guide's first row) and this page's walk-in start in his words (6 Sep:
         "typically start from around £5,000"). Then one thing that moves the
         price, his (Islington FAQ, 26 Nov: "Melamine is usually our most
         affordable option"), then the cost guide (rule K16).
         8 Dec 2026 (Denis on the review link: "the answer here has to say that
         the prices are for London not UK in general"): the first sentence is
         ours, built round his figures, so "In London," opens it; "wide" went
         to keep it under 25 words (his pricing document says "up to 1.2m").
         His "walk-in wardrobes typically start from around £5,000" and his
         melamine sentence are untouched, and the question stays Google's. */
      {
        q: "What is the depth of a built-in wardrobe?",
        a: [
          "A hinged built-in wardrobe is often around 600 to 650 mm deep overall, with around 550 to 600 mm clear inside for conventional hanging. Shelves for folded clothes can be around 350 to 400 mm deep, and our ",
          { href: "/journal/built-in-wardrobe-ideas/", text: "guide to built-in wardrobe ideas" },
          " lists the other starting sizes. Final sizes depend on your clothing, reach, room and selected fittings.",
        ],
      },
      {
        q: "Do you need planning permission for a walk-in wardrobe?",
        a: [
          { href: "https://historicengland.org.uk/listing/the-list/", text: "Check whether your home is listed" },
          ". If your home is listed, ask the council before work starts whether the proposed joinery needs listed building consent, especially if fitting it involves removing or altering original skirting or wall panelling.",
        ],
      },
      {
        q: "How much does a built-in wardrobe cost in the UK?",
        a: [
          "In London, our built-in wardrobes start from £2,300 for two doors up to 1.2m in melamine, and walk-in wardrobes typically start from around £5,000. Melamine is usually our most affordable option. Prices by size and finish are in our ",
          { href: "/fitted-wardrobe-cost/", text: "fitted wardrobe cost guide" },
          ".",
        ],
      },
    ],
    /* THE ALCOVE PATTERN, 7 December 2026 (Denis on the planning session:
       "Yes, do the walk in"; ops research ss-money-pages-2026-12-05,
       alcove-pattern-2026-12-06.md): his photos beside the sections, a facts
       strip on the first screen, his lists as lists, our drawings, the three
       material samples, grey boxes for the photos still needed from him.
       Every piece is opt-in and other pages build byte-identical.

       Photos, each checked by eye on 7 Dec. Where else each is live on the
       released site: the home page and Recent work for 01; Recent work for
       02. Both are also on held (noindexed) area pages: 01 Primrose Hill, 02
       Highgate.
       - first screen, walk-in-wardrobes-01: the white walk-in with lit
         shelving, rails and a stack of black-handled drawers, his best
       - cost, walk-in-wardrobes-02: an L-shaped walk-in in a wood-grain
         board, a modest specification beside "from around £5,000" (K22)
       - rooms: fitted-wardrobes-03 (a fitted wardrobe under a sloping loft
         ceiling) stood here on 7 Dec and came off on 8 Dec (Denis: "That's
         not an walk in wardrobe"). We hold no photo of a walk-in in a loft
         room or box room, so a grey box asks him for one; with none, an
         illustration goes there (Denis: "ask for one from Kas otherwise we
         might need to use generated"). Nothing generated yet.
       Left out: walk-in-wardrobes-03, the same white room as 01, which the
       photo register marks not publishable (a label on a shoe cubby, an item
       hanging from the door knob); fitted-wardrobes-10, the same loft unit as
       fitted-wardrobes-03 before its doors went on, with a paint tin and the
       floor sheeting in view. Five sections have no photo that suits them, so
       each has a preview-only grey box with its own card. No caption under
       any photo (Denis, 6 Dec). */
    photoSubject: "Walk-in wardrobes",
    photos: {
      cost: { file: "/images/walk-in-wardrobes/walk-in-wardrobes-02.webp", ratio: "3 / 4" },
    },
    photosNeeded: {
      rooms: "A walk-in you've fitted in a loft room or box room",
      /* Widened 8 Dec 2026 (Denis: "or a walk - in in the process, not
         finished product. This could work as well here"). */
      fitting: "A walk-in you've fitted where the walls or ceiling weren't straight, or one part way through fitting",
      after: "One of your walk-ins in daily use",
      planning: "The inside of one of your walk-ins: rails, drawers and shelves",
      finish: "A walk-in you've matched to furniture already in the room",
    },
    /* Our drawings (service-drawings.ts): the four layouts the words name, as
       plan views with no sizes, and How long's three rows as three steps, as
       on the alcove page, with this page's own row words. */
    drawings: { "how-long": "walk-in-three-steps", layouts: "walk-in-layouts" },
    /* The same three samples as the alcove page (see its note). */
    swatches: {
      "made-from": [
        { label: "painted MR MDF", file: "/images/journal/painted-shaker-door-sample-sage.webp", alt: "Painted MR MDF sample: a sage green painted door panel with a Shaker edge", illustration: true },
        { label: "melamine and decorative boards", file: "/images/materials/decorative-board.webp", alt: "A wood-effect decorative board, edge banded" },
        { label: "natural wood veneer", file: "/images/materials/veneered-board.webp", alt: "Natural wood veneer with a strong, dark grain" },
      ],
    },
    madeFromAsList: true,
    moversAsList: true,
    stackRowsOnPhones: true,
    /* The facts are his live words: q07 ("Lead time typically 4 to 8
       weeks"), q35 ("10 years on the structural integrity of the joinery")
       and the area. The labels are ours. The guide price is his starting
       figure, an open question since 8 Dec 2026 (answers.ts,
       walkInFromPrice; Denis: "i dont like from 'around 5000'. we need to ask
       Kas what is his baseline and use that number. e.g. From 5000."). His
       own "typically start from around £5,000" sentences stay as written. */
    hero: {
      photo: { file: "/images/walk-in-wardrobes/walk-in-wardrobes-01.webp" },
      layout: "a",
      facts: [
        { label: "Guide price", text: ["From £", { ask: "walkInFromPrice" }] },
        { label: "Lead time", text: "Typically 4 to 8 weeks" },
        { label: "Guarantee", text: "10 years on the structural integrity of the joinery" },
        { label: "Area", text: "North London" },
      ],
    },
  },

  "alcove-units": {
    /* Kaspar's own two paragraphs, 6 September 2026, replacing ours.
       ONE WORD IS NOT HIS: he wrote "the client's requirements" and this page
       says "you" and "your" throughout, so it reads "your own requirements".
       Told rather than asked, and easy to put back.

       What went with the old intro, and where it still lives: the scribing
       sentence is the fitting section and the first FAQ, and "alcove
       cupboards", the 2,400-a-month phrase this page was missing until 5 Sep,
       is the H2 below. Losing it from the prose is survivable; losing it from
       the heading is not, so check both before editing either. */
    intro: [
      "Alcove furniture is designed around the space and how it will be used. It can include fitted cupboards, floating or fitted shelving, full-height cabinetry, display storage, media units or a combination of these.",
      "The layout, proportions and internal storage are developed around the room and your own requirements, with a choice of painted, veneered and decorative finishes to suit the design.",
    ],
    leads: {
      /* Three of the five are his, 7 September 2026, each typed under a
         screenshot of its section: cost, made-from and after. How-long and
         fitting he did not raise, and they stay ours. */
      "cost": "Alcove units vary considerably depending on their size, finish and specification. The guide prices below are based on a typical pair of alcoves.",
      /* OURS, reworded 6 Dec 2026 from ops research
         ss-money-pages-2026-12-05/voice-rewrite/alcove-old-vs-new.md: it was
         "Alcove work follows the same two clocks as any commission, and a
         design week runs only where the project needs one." The weeks are his
         q07 ("how far ahead the work is booked"); the design week is q18 with
         q13's condition, as in the row beside it. */
      /* Reworded again 6 Dec (planning session): "4 to 8 weeks" already shows
         in the facts strip, his Booked ahead row and his FAQ (K12). */
      "how-long": "Here's how the weeks split between booking, drawings and fitting.",
      "made-from": "The material is selected according to the design, finish, use and budget of the project.",
      /* OURS, reworded 6 Dec 2026 (same file): it was "Chimney breasts lean
         and alcove walls bow, so the unit is cut to the wall it actually
         meets." */
      "fitting": "If your chimney breast leans or the alcove walls aren't straight, we'll fit the units to them so they sit flush.",
      "after": "Alcove furniture is built for everyday use, with the structure and joinery covered for 10 years.",
    },
    sections: [
      {
        meta: "The work",
        key: "work",
        /* The heading carries the phrase too, so it reaches an H2 rather than
           sitting in prose alone. Same edit as the intro, 5 Sep 2026. */
        heading: "Alcove cupboards, shelving and full-height runs",
        /* His, 6 September 2026, one paragraph in place of our two.
           THE SECOND PARAGRAPH IS OURS, 5 December 2026 (ops research
           ss-money-pages-2026-12-05, PLAN.md item 4), waiting for his yes on
           the preview: the in-content link to his guide. The anchor is the
           guide's own search, "alcove shelving ideas", so the guide answers
           ideas searches and this page "alcove units london" (Search Console,
           6 Nov to 3 Dec: Google preferred the guide for "alcove units"). */
        body: [
          "Alcove furniture can be designed in many different ways, from traditional base cupboards with shelving above to full-height cabinetry, open bookcases, display shelving and integrated media storage. Each design is tailored to the room and how the space will be used. Shelving, drawers, lighting and internal storage can all be incorporated, with painted, natural wood veneer and decorative finishes available to achieve anything from a traditional built-in look to a more contemporary design.",
          ["Our guide to ", { href: "/journal/alcove-units-guide/", text: "alcove shelving ideas" }, " covers layouts, styles, materials and lighting."],
        ],
      },
      /* NEW, 5 December 2026: ours. Shown as proposed until 6 Dec, when Denis
         confirmed on demo A that he fits alcove wardrobes ("he does. no need
         for this question"), so only the price card stays. Why: "alcove wardrobes" is about 140 London searches a month and
         "fitted alcove wardrobes" about 70 (Google Ads, 5 Dec), and Search
         Console already shows this page at 14.3 for "alcove wardrobes north
         london" with no wardrobe text on it. His facts only: wardrobes fit into
         alcoves, door style and finish are the customer's choice (Camden, 23
         Nov); the price movers are his fitted wardrobe line (6 Sep). The
         examples were Camden's "long coats and spare bedding" until the copy
         check of 5 Dec (rule K11): "shoes and bags" is from his built-in
         wardrobe guide, "winter coats" is ours. The second and third
         sentences were reworded the same day: Camden's wardrobe answer says
         "You can choose the door style and finish, and we'll plan the hanging
         space, shelves and drawers around what you need to store", and ours
         was too close to it (K11, K12). His price is the card. His Camden
         and Islington sentences are not reused (rule K11). */
      {
        meta: "Bedrooms",
        key: "bedrooms",
        heading: "Alcove wardrobes for bedrooms in north London",
        body: [
          "If your bedroom has a chimney breast, we'll design and fit a wardrobe into each alcove beside it. Inside, we lay out the space for what you keep, such as winter coats, shoes and bags. The door style and finish are your choice.",
          ["Alcove wardrobes start from ", { ask: "alcoveWardrobesPrice" }, ". Drawers, integrated lighting and the finish you choose move the price from there."],
        ],
      },
    ],
    /* The four questions stay; the four answers are his, 6 September 2026.
       THE LAST THREE ARE OURS, 5 December 2026, waiting for his yes on the
       preview. Each is a People also ask question Google showed for "alcove
       units london" on 5 Dec (desktop and mobile, from Belsize Park; ops
       research ss-money-pages-2026-12-05/serps-alcove.json). The fourth on
       that list, "How to make built-in alcove units?", is a DIY question and
       is left out. Figures are his: the ceiling and cornice finish and the
       cupboard height setting the split (drawing legend D), from his alcove
       guide (14 Oct). His guide gives no base cupboard height on purpose, so
       that figure is an open question; if he would rather not give one, the
       clause ", and is typically ..." comes out. The shelf openings are not
       repeated here: the built-in bookcases page carries them nearly word
       for word (rule K12), so the answer links the guide's depth and spacing
       section instead (copy check, 5 Dec). "Worth it" is drafted from his
       guide's layout section and asked on a card. The cost answer carries no
       figure, because the price row above has them all (copy check, 5 Dec):
       only what the row does not say, "delivered and fitted" and the
       two-door, three-shelf spec from his guide's price panel, and the fixed,
       itemised quotation after the survey (site.ts, "a measured survey ...
       gives a firm, itemised figure"). No drawings here: on a job that needs
       design, drawings follow once the quotation is accepted (q13). */
    faqs: [
      {
        q: "How are uneven walls and skirting handled?",
        a: "The furniture is scribed and fitted to follow the existing walls, floors and surrounding joinery, creating a clean, fitted finish without unnecessary gaps.",
      },
      {
        q: "Do you take small jobs?",
        a: "We generally work to a minimum project value of £2,000. If you are unsure whether your project falls within this, please get in touch.",
      },
      {
        q: "Can the units match our existing woodwork?",
        a: "Finishes can be selected to complement or closely match existing furniture, joinery, flooring or other finishes within the room.",
      },
      {
        q: "How long does it take from survey to fitting?",
        a: "Lead time is typically 4 to 8 weeks, depending on the scope of the project, design requirements, chosen materials and our current schedule. Installation dates are confirmed as the project progresses.",
      },
      {
        q: "How high should alcove units be?",
        a: [
          "Alcove units can run up to the ceiling, or stop beneath an existing cornice so the moulding stays visible. The base cupboard height sets the split between enclosed storage and open display, and is typically ",
          { ask: "alcoveCupboardHeight" },
          ". Our alcove guide gives ",
          { href: "/journal/alcove-units-guide/#sizes", text: "shelf spacing" },
          " for books and for larger display pieces.",
        ],
      },
      {
        q: "Are alcove cupboards worth it?",
        a: "Alcove cupboards are worth it when you want storage and display in the same alcove. The cupboards hide what you'd rather not show, and the shelves above take books and framed artwork.",
      },
      {
        q: "How much does alcove storage cost?",
        a: "Each starting price covers a pair, delivered and fitted, with a two-door cupboard and three open shelves above in each alcove. After the measured survey, we give you a fixed, itemised quotation.",
      },
    ],
    /* PHOTOS BESIDE THE SECTIONS, 6 December 2026: Denis picked these on
       demo A, then on the review link for Kaspar's yes (Denis: "use photos that are suitable for each
       section. If we don't have any, use a placeholder for Kas to provide
       one"). Each one checked by eye on 6 Dec:
       - first screen, 05: the professional white unit around a TV; also on
         Camden and /work/, and this page's share picture (a professional
         photo used elsewhere may lead, a founder, 25 Nov)
       - the work, 03: bookshelves in three bays over white cupboards; /work/
         only. Its customer's framed photos are blurred (site PR #13)
       - cost, 07: a pair either side of a fireplace, cupboards under open
         shelves, close to what the pair price buys (K22); /work/ only live
       - fitting, 09: a lit wall of shelving fitted wall to wall and to the
         ceiling; also leads /built-in-bookcases/ (live, not yet indexed)
       - after, 10: a full-height bookcase beside a window seat, in daily use;
         /work/ only
       No photo on Selected work, Where we work, the questions or the band. */
    photoSubject: "Alcove units",
    photos: {
      /* Alt texts here, not /work/'s, where /work/'s breaks K20 (05 names the
         TV) or reads singular (03). 10's two framed family photos are blurred
         in every size (6 Dec), as site PR #13 did for four others on 28 Oct. */
      work: {
        file: "/images/alcove-units/alcove-units-03.webp",
        alt: "Alcove units: built-in bookshelves in three bays above white cupboards with dark knobs",
      },
      cost: { file: "/images/alcove-units/alcove-units-07.webp" },
      /* Its /work/ alt opens "Alcove shelving filling...", which the area
         pages' shape would prefix with the service and a second colon. */
      fitting: {
        file: "/images/alcove-units/alcove-units-09.webp",
        ratio: "3 / 4",
        alt: "Alcove units filling a wall recess: lit white shelves at each side, a grey centre bay and cupboards along the bottom",
      },
      after: { file: "/images/alcove-units/alcove-units-10.webp", ratio: "3 / 4" },
    },
    /* How long has a diagram of its three rows, Book, Survey and On site
       (Denis on the review link, 6 Dec: "replace this drawing with a diagram
       ... Book - Survey - On site"; it replaced our pair-of-alcoves drawing).
       Made from has the material samples (Denis: "all the materials as small
       pictures"). Painted: an illustration, generated to the S&S render
       protocol (Denis, 6 Dec: "we need a different photo here. you can
       generate one"; prompt and source in the S&S ops alcove record), in
       /images/journal/ with the site's other illustrations, so this page
       carries the illustrations line. Melamine and decorative: his decorative-board swatch, from
       walk-in-wardrobes-02, restored from site 20c3acc^ (materials README).
       Veneer: veneered-board.webp, the veneer on his materials page (a sample
       from Denis's 2 Sep set, not his own work). Denis, 6 Dec 2026: "keep the
       veneer photo we have the ok" (S&S ops alcove record, not the public README). */
    drawings: { "how-long": "alcove-three-steps" },
    swatches: {
      "made-from": [
        { label: "painted MR MDF", file: "/images/journal/painted-shaker-door-sample-sage.webp", alt: "Painted MR MDF sample: a sage green painted door panel with a Shaker edge", illustration: true },
        { label: "melamine and decorative boards", file: "/images/materials/decorative-board.webp", alt: "A wood-effect decorative board, edge banded" },
        { label: "natural wood veneer", file: "/images/materials/veneered-board.webp", alt: "Natural wood veneer with a strong, dark grain" },
      ],
    },
    madeFromAsList: true,
    stackRowsOnPhones: true,
    photosNeeded: {
      bedrooms: "Wardrobes you've fitted in bedroom alcoves",
    },
    /* The facts are his live words: q07 ("Lead time typically 4 to 8
       weeks"), q35 ("10 years on the structural integrity of the joinery"),
       the pair price and the area. The labels are ours. */
    hero: {
      photo: {
        file: "/images/alcove-units/alcove-units-05.webp",
        alt: "Alcove units: white built-in shelving with glass shelves either side and Shaker-style cupboards below",
      },
      layout: "a",
      facts: [
        { label: "Guide price", text: "From £3,300 a pair" },
        { label: "Lead time", text: "Typically 4 to 8 weeks" },
        { label: "Guarantee", text: "10 years on the structural integrity of the joinery" },
        { label: "Area", text: "North London" },
      ],
    },
    priceList: {
      items: [
        "Melamine, from £3,300 a pair",
        "Hand-painted, from £3,600",
        "Professionally sprayed, from £4,000",
        "Oak veneer, from £6,000",
      ],
      notes: [
        "Based on base cupboards with shelving over, up to about 1m per alcove.",
        "Shelving detail, drawers and lighting move it further.",
      ],
    },
    moversAsList: true,
  },

  "media-walls": {
    intro: [
      "A media wall brings the screen, storage and surrounding furniture into one composition. The aim is a fitted piece that feels proportionate to the room rather than a collection of separate elements.",
      "Before a quotation is prepared, we establish what needs to be displayed, stored and kept within reach. That gives the design a clear brief without assuming every wall needs the same arrangement.",
    ],
    leads: {
      "cost": "There is no useful single price for every media wall. The measured room and agreed design turn the starting figure into an itemised quotation.",
      "how-long": "Lead time and time in the room are two different parts of the programme.",
      "made-from": "The visible finish is chosen for the room; the construction behind it is chosen for stability.",
      "fitting": "The final fit matters as much as the design on paper.",
      "after": "The guarantees and adjustment period begin once the installation is complete.",
    },
    sections: [
      {
        meta: "Planning",
        heading: "What is planned into a media wall?",
        after: "cost",
        body: [
          "The television position establishes the viewing height and the main proportions. Closed cupboards and open sections are then arranged around what should be hidden, displayed or reached often.",
          "The equipment list matters because consoles, speakers, boxes and routers may need cable routes, air circulation and access. Those requirements are agreed before the furniture design is approved.",
          "Integrated lighting can be included where specified, with its position agreed as part of the design.",
        ],
      },
    ],
    faqs: [
      {
        q: "Do I need to have chosen the television before enquiring?",
        a: "Send the television model if it is known. If not, the intended screen size is enough for the first conversation. The exact dimensions need to be settled before the final layout is agreed.",
      },
      {
        q: "Does the quotation include electrical and AV work?",
        a: "Electrical and AV work is not automatically part of the cabinetry. If either is required, it needs to be agreed and listed in the scope before work begins.",
      },
    ],
  },

  "bespoke-kitchens": {
    intro: [
      "A bespoke kitchen has to work as fitted furniture and as part of the room. The proportions of the cabinetry, the routes through the space and the storage needed every day all shape the layout.",
      "Cabinet runs, tall housings, islands and internal storage are resolved together, so the proportions remain consistent across the whole room.",
    ],
    leads: {
      "cost": "A kitchen quotation separates the cabinetry from the surfaces, appliances and related work agreed for that project.",
      "how-long": "A kitchen moves through design, specification, production and fitting. The programme is agreed once those decisions are clear.",
      "made-from": "Kitchen materials have to suit everyday use as well as the finish wanted for the room.",
      "fitting": "The final installation brings the cabinetry, panels and specified surrounding elements together in the room.",
      "after": "The handover starts the guarantee and adjustment periods set out below.",
    },
    sections: [
      {
        meta: "Planning",
        heading: "What is planned into a bespoke kitchen?",
        after: "cost",
        body: [
          "The layout is resolved before the cabinet sizes are fixed. Doorways, windows and routes through the room, together with the positions of sinks and appliances, affect where cabinet runs, tall units and islands can sit.",
          "Internal storage is planned around what is used and where it is needed. The balance of drawers, shelves and cupboards is considered alongside clear worktop space rather than added after the main layout is settled.",
          "Appliance models, dimensions and service requirements need to be confirmed before the final design is agreed. That keeps housings, door fronts and adjoining cabinetry aligned with the equipment they surround.",
        ],
      },
      {
        meta: "Surfaces and scope",
        heading: "Worktops, splashbacks and appliances",
        after: "made-from",
        body: [
          "A worktop decision affects more than colour. Material, thickness, edge detail, upstands and the cut-outs for a sink or hob all meet the cabinetry, so they are considered before the final drawings are approved.",
          "The splashback is planned at the same stage, whether the design uses an upstand, a full-height surface or a separate finish. Its junctions with the worktop, wall units and end panels should read as part of the same scheme.",
          "Appliances, worktops, splashbacks, plumbing and electrical work can be supplied or coordinated by Structure & Style, or arranged by the client. The itemised quotation assigns responsibility for each part, so nothing is assumed simply because it touches the kitchen.",
        ],
      },
    ],
    faqs: [
      {
        q: "Do I need a finished kitchen plan before enquiring?",
        a: "Rough dimensions, a photograph or drawing, and a sense of what is not working are enough to start. The consultation and measured survey establish the detail needed for the quotation and any drawings.",
      },
      {
        q: "How many design revisions are included?",
        a: "Up to two rounds of design revisions are included. Further rounds, or substantial changes to the agreed brief, may be chargeable.",
      },
    ],
  },

  "fitted-wardrobe-cost": {
    intro: [
      "Every fitted or built-in wardrobe is priced as a whole job, to its own room. The guide tables below give the honest starting points, and a firm number follows one visit.",
      "What follows is what actually moves the price, how the quotation works, and what it includes.",
    ],
    priceTables: [
      {
        title: "Fitted wardrobes, guide starting prices",
        note: "The starting specification: a made-to-measure fitted wardrobe with a straightforward internal layout, standard shelving and hanging space, soft-close hinges, delivery and professional installation.",
        columns: ["Finish", "2 doors, up to 1.2m", "3 doors, up to 1.8m", "4 doors, up to 2.4m"],
        rows: [
          ["Melamine board", "from £2,300", "from £3,200", "from £4,000"],
          ["Hand-painted MDF", "from £2,500", "from £3,500", "from £4,500"],
          ["Professionally sprayed MDF", "from £3,200", "from £4,300", "from £5,400"],
          ["Oak veneer, stained and lacquered", "from £3,700", "from £5,000", "from £6,300"],
        ],
      },
      {
        title: "Alcove units, guide starting prices for a pair",
        note: "Based on a pair of fitted alcove units either side of a chimney breast. Each is a base cupboard with two doors and three open shelves above, up to about 1m wide per alcove.",
        columns: ["Finish", "Pair of alcove units"],
        rows: [
          ["Melamine board", "from £3,300"],
          ["Hand-painted MDF", "from £3,600"],
          ["Professionally sprayed MDF", "from £4,000"],
          ["Oak veneer, stained and lacquered", "from £6,000"],
        ],
      },
    ],
    priceNotes: [
      "Drawers, integrated lighting, mirrors, shoe storage, pull-out accessories and extra shelving are priced separately to the specification. So are premium hardware, decorative door details, cornices, specialist backing panels, TV and media integration and other bespoke options.",
      "These are guide starting prices rather than fixed quotations. The final figure depends on exact dimensions, internal layout, materials and finish, design details, access and site conditions. A detailed, itemised quotation follows the measured survey.",
      /* Added 5 Sep 2026. The page offers walk-in wardrobes twice and never
         said whether these tables price them, which the 4 Sep read flagged and
         left. It also puts "walk-in wardrobe cost" on the page that targets
         it, where the phrase did not appear at all. */
      /* 8 Sep 2026, launch-day check: this sentence ended "and projects
         generally start at £2,000 of value", which put a £2,000 start beside a
         service whose own page says £5,000 (Kaspar, 6 Sep). Now the walk-in
         page's own figure. */
      /* 5 Dec 2026 (ops research ss-money-pages-2026-12-05, PLAN.md section 2
         item 4): a link on the words "walk-in wardrobes" to /walk-in-wardrobes/,
         which few of the site's pages link to in their text. Every word is
         unchanged. Kaspar sees it, with the before and after, as its own card
         on the walk-in page's review link; it waits for his yes there. */
      [
        "These tables cover fitted wardrobes and alcove units. Walk-in wardrobe cost is worked out per room instead, because a dressing room is priced by what goes into it rather than by door count; ",
        { href: "/walk-in-wardrobes/", text: "walk-in wardrobes" },
        " typically start from around £5,000.",
      ],
    ],
    leads: {
      "cost": "This page is the whole answer: the range, what moves it, and what the number includes.",
      "how-long": "The same complexity that moves the price also stretches or shortens the programme.",
      "made-from": "Premium veneers and specialist finishes sit higher in the range than painted board, as the factors below show.",
      "fitting": "This is where the days on site inside the figure actually come from.",
      "after": "What stands behind the number: the cover on the work after the invoice is paid.",
    },
    sections: [
      /* 19 Nov 2026, the CTR plan (ops research/ctr-2026-11-19): two sections
         straight after the price tables (after: "cost"). Written by a separate
         copy agent to protocol v1.4, checked adversarially and revised once;
         every price is the table's own, the fitting facts are Kas's (answers.ts
         q30, q32) and the table note. B's heading is a People also ask question
         on 7 of the 10 cost results pages checked live from NW3 on 19 Nov. B's
         days line repeats "How long does it take?" further down on purpose, so
         B answers the installation question on its own. */
      {
        meta: "By size",
        heading: "What a 3-door fitted wardrobe costs",
        after: "cost",
        body: [
          "Our guide price for a 3-door fitted wardrobe up to 1.8m wide starts from £3,200 in melamine board. The same size starts from £3,500 in hand-painted MDF, £4,300 in professionally sprayed MDF and £5,000 in oak veneer. From those starting points, the price moves with size, finish, the internal layout and lighting.",
          "One size up, a 4-door wardrobe up to 2.4m wide starts from £4,000 in melamine board. Each figure is a guide starting price for a straightforward internal layout, standard shelving and hanging space, and soft-close hinges. We price drawers, integrated lighting, mirrors and pull-out accessories separately to that specification.",
        ],
      },
      /* B rewritten 19 Nov 2026 on Arthur's preview comment: a price near
         £3,000 beside "2 to 3 days on site" reads as a lot for three days, so
         B now shows what the price pays for, first visit to guarantee, and the
         commission's lead time. Same copy agent process. His wish to say the
         wardrobes are pre-cut and assembled in a workshop is left out: the
         recorded facts are no workshop and no manufacturing (protocol section
         10), and Kas asked that the cutting arrangement is never explained
         (Q22). The boards sentence is Arthur's approved 11 Oct wording, put on
         this page at his comment (protocol section 16, 19 Nov 2026 row). */
      {
        meta: "Installation",
        heading: "How much does it cost to install built-in wardrobes?",
        after: "cost",
        body: [
          "Every guide price in the fitted wardrobe table includes delivery and installation. Before that come a visit, usually 45 to 60 minutes, and a measured survey of about an hour. Design, where needed, gets a week, with drawings at the end, up to two revision rounds and no separate fee.",
          "We specify the materials, finishes and internal layout before anything is ordered. The boards are cut to size for your room, then the wardrobe is put together and fitted in your home. Every edge is cut to follow the line of the room, and the area is protected before work starts and tidied each day.",
          "Afterwards, we guarantee installation and workmanship for 2 years, and the joinery's structural integrity for 10 years. A commission's lead time is typically 4 to 8 weeks, depending on size and complexity. A straightforward wardrobe wall typically takes 2 to 3 days on site, closer to a week if built up in the room or hand-painted.",
        ],
      },
      {
        meta: "The price",
        heading: "What moves a fitted wardrobe up its range",
        body: [
          "Size and complexity lead. A longer run, a difficult room shape or a sloping ceiling adds work at the survey, at the drawings and at the fitting.",
          "Premium materials and veneers cost more than painted board, and specialist finishes add finishing time. Hand-painting on site can add days to the installation itself.",
          "Bespoke internal layouts, integrated lighting, and complex hardware and detailing move the figure the same way: they add design time, parts and fitting time.",
        ],
      },
      {
        meta: "The process",
        heading: "How the quotation works",
        body: [
          "The first visit usually takes 45 to 60 minutes, and a measured survey takes about an hour. The quotation that follows is fixed and itemised for the agreed scope.",
          "There is no separate design fee: design costs sit inside the quotation. Drawings start once the quotation is accepted and the deposit paid, with up to two rounds of revisions included.",
          /* "Projects generally start at £2,000 of value." stood here as a third
             statement of the minimum on one page. Removed 8 Sep 2026; the FAQ
             below still answers the question once. */
        ],
      },
      {
        meta: "Reading a quote",
        heading: "What our quotation itemises",
        body: [
          "The quotation is itemised for the agreed scope: the design, the materials and finishes, and the internal layout are specified before anything is ordered. You can see what the number is made of.",
          "Two guarantees and a warranty sit behind the number. Installation and workmanship are covered for 2 years, the structure and joinery for 10 years, and moving hardware carries its manufacturer's warranty.",
        ],
      },
    ],
    faqs: [
      {
        q: "Why is there no single price for fitted wardrobes?",
        a: "Because the room decides it. Length, shape, materials, finish and the internal layout all move the figure, so the honest answer is a range, firmed up after one visit.",
      },
      {
        q: "Does the price include design?",
        a: "Any design work the project needs is included in the quotation, and there is no separate design fee.",
      },
      {
        q: "Is there a minimum job size?",
        a: "Projects generally start at £2,000 of value. If yours sits near that line, ask before ruling it out.",
      },
      {
        q: "Do fitted wardrobes add value to a house?",
        /* The homepage's answer, chosen by Denis on 7 Sep 2026 from the
           value-to-a-house research; this page carried an older draft of the
           same answer until 8 Sep. One question, one answer, both pages. */
        a: "They can, when they are planned properly. Fitted storage that makes the most of the space and is built to last is one of the things buyers notice at a viewing, and storage is high on the list of what they ask about. That helps a home sell and supports the asking price. What nobody can honestly do is put a figure on it, so we won't make one up.",
      },
    ],
  },
};
