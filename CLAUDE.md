# Address Flow — Digikala Jet address picker prototype

A single-file HTML prototype of a **map-first, full-page address picker** for the Digikala Jet q-commerce app. It sits on top of an embedded copy of the Jet home page: tapping «تحویل به …» on the home opens the picker.

- **Live:** GitHub Pages from this repo (`index.html`) and doclib: https://doclib.alamut.digikala.com/@k.yazdanpanah/address-fdu2ua37/raw
- **Owner:** Kamyar, the product designer. He writes in **Persian**. Reply in Persian, keep it short, and end each change with a suggested **Persian commit message**.
- **He commits and pushes himself** (GitHub Desktop). Don't commit or push unless he asks.
- He checks on **desktop Safari** and on his **phone**. Things that only break in Safari have bitten us several times (see Gotchas).

## Layout

```
index.html                 ← BUILD OUTPUT (≈2.7 MB, everything inlined). Never edit by hand.
src/
  src.html                 markup + all CSS (placeholders: __FONT__ __STATUS__ __FAV_SVG__ __ICON192__ __ICON180__ __MANIFEST__ __JS__)
  app.js                   all logic (contains __HOME__ — only runs once built)
  figicons/fig_icons.js    icon set (P map); app.js adds more icons to P
  home/ask.js + ask.css     the home's «تحویل به …؟» card; build.py injects them into HOME_BRIDGE (`__ASK__`), so plain ES5, no `$`
  assets/                  Digikala font, status-bar svg, favicon + touch/manifest icons
  vendor/jet-home/         prebuilt Jet home prototype by bitarafsajad (github.com/bitarafsajad/dk-prototyping, folder jet-home)
  tools/vendor_home.py     packs vendor/jet-home into one HTML string (CSS inline, assets → data URIs, JS chunks → blob: ES modules)
  build.py                 builds ../index.html
  tests/                   Playwright scripts + motion QA tools
```

## Build & test

```bash
python3 src/build.py                 # → index.html
cd src/tests && npm i && npx playwright install chromium   # once
node flow7.js                        # each test prints [] (= no page errors) at the end
```

- **Every change:** edit `src/…`, run `python3 src/build.py`, then run the relevant tests.
- `node --check src/app.js` catches syntax errors, but only the built `index.html` actually runs (`__HOME__`).
- **Tests open `index.html?open`.** `?open` is a test/demo hook that auto-opens the picker; the real page starts on the home.

### Main suite

| Tests | What they cover |
|---|---|
| `flow7`, `flow8`, `flow9`, `del`, `ff`, `pins3`, `lst`, `sr` | main flows |
| `st`, `st2` | search sheet |
| `lm`, `lc`, `chipreset` | chip choreography / scroll reset |
| `fk`, `kbbug4`, `kbn` | keyboard (in-app; `kbn` = phones' own keyboard) |
| `v29`, `fit` | frame sizing |
| `home` | home → picker → title written back |
| `ask` | home «تحویل به …؟» card: start, chip pick, Replay, ＋, «آدرس‌های من», collapsed header, ✕, confirm, every way back, state B line → card again (also scrolled), a chosen address closes straight into the line (no card frame) |
| `srow` | search rows' ⋮ (edit / delete) |
| `jank` | mobile drags / resize / ✕ |
| `mgr`, `mgr2`, `empty` | «آدرس‌های من» |
| `form2` | address details |
| `flags` | usability flags (`recv`, `quick`) |
| `boot`, `early` | splash / first paint |
| `drop`, `ring` | pin landing |
| `icons` | optical icon sizes |
| `blur`, `exp` | blur band / expanded screenshots |

### Sandboxed host check (doclib)

1. Run `python3 sbserve.py &`. It serves the repo root with `Content-Security-Policy: sandbox …`.
2. Run `node sb.js`.
3. Stop the server.

### Motion QA

- `SLOW=10 N=24 node film.js mob open [tag]` films a transition in slow motion.
  - Actions: `open`, `close`, `search`, `unsearch`, `form`, `unform`, `chip`, `mgr`, `unmgr`, `pan` (drags the map), `ask` (taps a chip on the home card), `askin` (Replay → the card's entrance), `reask` (state B line → the card again), `pickclose` (picker opened from the card, address chosen, confirm → straight into the line; use `N=110`, the close starts 520 ms after the tap).
  - It patches `performance.now` / `setTimeout` and slows CSS/WAAPI animations through CDP.
- Then:
  - `python3 sheet.py mob_open[tag]` makes a contact sheet;
  - `python3 glitch.py mob_open[tag]` auto-detects one-frame flashes.
- `openperf.js` gives frame times for open/close (iPhone 13, CPU ×4). It clicks in-page; Playwright `tap()` adds its own main-thread work.

## Usability-test flags

`FEAT` at the top of `app.js`. Change the default there, or per link: `?recv=1`, `?quick=1` (`=0` turns one off). **`recv` is on by default**, `quick` is off.
On the desktop stage there is also a «Usability flags» panel under «GPS jamming» (`#ffs`, `setFeat()`) that flips them live. It's hidden on phones, where the link is the switch.

| Flag | URL | What it does |
|---|---|---|
| `FEAT.recipient` | `recv` | Address details: «گیرنده شخص دیگری است» checkbox with required name + mobile |
| `FEAT.quickChip` | `quick` | Tapping an address chip (or an address row in search) picks it and closes the picker at once, with no «تایید آدرس». The map catches up while it's hidden (`quickPick`, `S.afterClose`). |

`flags.js` tests both.

## Product rules (accumulated — keep them)

- **Never mention delivery time anywhere.** No vendors on the map. No coverage concept.
- **Map pins:** only saved addresses and places delivered to before («ارسال‌های قبلی»).
- **Icons** (Figma «Assets» set, outline in chips/lists):
  - خانه = house, محل کار = briefcase, باشگاه = dumbbell, other saved = star;
  - history = clock-arrow-counterclockwise (regular weight).
  - Optical sizing in the same 24 px box (`svg.ic-homeO` .9, `ic-histO` .94, `ic-starO` 1.03, `ic-workO`/`ic-gymO` 1.06).
- **Home address card («تحویل به …؟», Figma 1029:5489):** shown on **every app start** (and on Replay) under the home's search field, in place of the «تحویل به» line:
  - map-thumbnail card (`assets/home_map.jpg` → `__HOMEMAP__`), pin icon + «تحویل به {first address's title}؟», a round **＋ button** (Assets `plus-fill`; opens the picker titled **«افزودن آدرس جدید»**, `openModal(add)` / `pickTitle()`; every other way in says «انتخاب آدرس»), and a row of **the picker's chips**: the same ≤5 addresses and content (outline icon + title + «(neighbourhood)») and the same size (`chipW()` is sent as the width, 6 px apart), but **the selected address always comes first** (then the rest in `ALL()` order). The first one is the selected one (red fill, white text/icon).
  - **The chip row always returns to its start:** at once after any action on the card (＋ / «آدرس‌های من» reset it once the picker covers the card; every rebuild starts at 0), and with a soft glide once a hand scroll has rested for 5 s (`rowHome` / `rowIdle`).
  - **«آدرس‌های من» at the row end**, after a divider (6 + 4 + 1 + 4 + 6 px): the picker's own DS elevated pill, 40 px tall here, icons concentric (pin 8 px, chevron 10 px from the ends). Tap → `{t:'mgr'}` → the picker opens, then its list. The card never shows more than 5 address chips; the rest live in «آدرس‌های من».
  - **Scrolled home:** the header collapses and its «تحویل به» line shows the **default address** (`line: homeLabel(first)` in the `ask` message) and opens the picker. Only the open header hides the line while the card is up (`html.ask .sh:not(.is-collapsed) .sh__loc`).
  - Look: 132 px tall, **radius 24, like the home's own large cards** (full-width banners and product cards are 24, small tiles and the narrow banner 16; an earlier radius 36 concentric with the chips was replaced to match the home); border = the search field's (`inset 0 0 0 1px #d6d6d6`, on `.aq__edge` above the content) plus a soft inner shadow, **light at the top, faintly dark at the bottom**; map + Figma wash −30.9°. **No blur anywhere on the card** (tried on the map edges and the chips, rejected); a **soft, slow shimmer** sweeps right → left over the map (`.aq__shim`: a 2.2 s sweep every 6 s; a wide (~70 % of a 120 % layer), soft white band with eased stops, peak 42 %, pin 30 %, no dark or hard edges; 1.7 s / 95 % was too fast and too bright, 2.8 s too slow, a narrow band with dark edges too harsh) — it passes under the title, chips and buttons, and only the title's location pin catches it (`.aq__pshim`, the same sweep masked to the pin, same keyframes so they stay in step; off with reduced motion); a quiet map pin (14 px, 60 % opacity, faint ring ripple) like a low-importance place; ＋ button = «Action – Elevated».
  - Chips: the picker's data and widths, but **40 px tall and white** (`#fff`, 1 px #d6d6d6); selected = red with a faint glow. **Only the left edge fades**, and not with a mask (a mask made the chips see-through, so the map showed in them): `.aq__veil`, a light gradient (44 px, .8 → 0) in the card's own #f5f5f5, sits over the left of the chip band and goes at the row end (`.aq.e`). The right edge just clips at the card.
  - **The card's open and fold follow the home → picker vertical expand:** Material «standard» `cubic-bezier(.4,0,.2,1)`, **open 500 ms (`GO`), fold 400 ms (`FD`)**. Open (`{t:'askIn'}`, sent when the splash goes, on Replay and on the line's re-ask): a vertical window out of the line's spot, 52 → 132 with `overflow:hidden` (content revealed in place, never squashed; the home below slides down), fading in over the first 30 %; no separate title/chip entrances; the quiet map pin lands at 300 ms like the picker's pin. On re-ask the line fades out in 100 ms first.
  - **Card → address** (`askFold`): the question turns into the answer. The card's content clears (90 ms), «تحویل به» from its title shrinks into the line's small grey label, and the picked chip's title flies into the address (bold 15, same size, so it lands pixel-identical); the card folds away underneath (`FD` = 400 ms, standard curve, the emptied card fading over the last 45 % like the picker's close; the pick starts it after 70 ms — about 0.5 s from tap to done). The real line fades in under the ghosts, then they go. It falls back to a plain fold + roll if the chip is out of view or the home is scrolled. The state-B line is always «title، neighbourhood» (`homeLabel`), so it starts with the chip's title. Every step is guarded and a 1.4 s watchdog finishes the fold, so **the line always comes back**; keyframes are always complete (Safari throws on partial ones).
  - Title and chips stay in sync with the address flow: `buildItems()` → `window.__sendAsk` re-sends them while the card is up (rename, add, delete, reorder), and closing the picker with ✕ re-sends too.
  - **Choosing an address in the picker closes it straight into the «تحویل به» line, never back into the card first** (confirm, a saved form, the quick chip, a «آدرس‌های من» row): `closeModal(a)` sends `{t:'drop', title}` — the card goes at once behind the still-full picker and the line already reads the new address — and the window shrinks into the line's own rect (`homeLine`, the bridge's `rect().ln`, measured even while the card hides the line), then the line bumps. Only ✕ closes back into the card.
  - Tapping a chip picks it **at once** (no picker): the chip turns red, then the card folds away and the usual «تحویل به / {title}، {neighbourhood}» line (state B, Figma 899:12612) rolls in. Confirming in the picker does the same. ✕ in the picker keeps the card.
  - The picker opens on the suggested address; tapping the chip already under the pin still counts as a choice (ends the pan hint, CTA shows).
  - **State B → card again:** tapping the «تحویل به» line (open or collapsed header) **doesn't open the picker; it brings the card back** (`reAsk()` → `{t:'reask'}` → `askAgain()`), on the **current** address: its title «تحویل به {current}؟», its chip selected and first in the row. If the home is scrolled it first scrolls smoothly to the top (the card lives there; inserting it under a scrolled page made the content jump), then the line fades out and the card grows open with its usual entrance. From there a chip answers it, ＋ opens the picker, ✕ in the picker keeps the card on that address (`ASKSEL`; Replay resets it to the first address). With no addresses, the line opens the picker directly.
  - With no addresses at all there is no card.
- **Picker card title:** «انتخاب آدرس» (`#cTitle`) under the grabber, above the search (`TT` = 34 px pushes the search and chips down; the search sheet carries the same title and fades it as it opens).
- **Centre pin:** its red head widens into a capsule that holds the label **inside the pin** («ارسال به خانه» next to its icon; for a bare map point the street / alley / square name from `geocode().short`, like a past delivery, with no dot). While the map is moving it shrinks back to a circle. **Before the first pan** the pin is black, with no glyph, and its label is only «برای تغییر محل، نقشه را بکشید» (`#cpin.hint`, `S.panHint`); there is no separate hint toast. There is no separate bubble (`#bubble` is hidden). `#cpPill` / `#cpT` are written from `frame()` by the `pillS` spring, which widens evenly on both sides with a plain ease-out (critically damped, **no bounce**).
- **No CTA until the map has been moved once** (a pan, or a chip / search / ⌖ pick through `flyTo`) **and the spot is located**: hidden before the first move, while moving, and while geocoding (`S.geoPending`). It never shows disabled. While it's hidden (`ctaV` spring in `frame()`), the card's content slides down into its place (`S.cd`, up to `CTA_DROP` = 64 px; the sheet, ⌖ button and GPS banner follow). Everything comes back when the pin lands.
- **Picker card (collapsed):**
  - grabber → search field (address shown as placeholder text) → chips (title + «(neighbourhood)», single line, left fade that relaxes at the row end) → «آدرس‌های من» at the very end (only when something is saved) → CTA «تایید آدرس».
  - «آدرس‌های من» reads as a **link to its own page**, not an address: a thin divider before it (`MGR_GAP` = 21 px), then the design system's **Button, medium · elevated · pill** (Components file, «Hand Off» 41:564: #f5f5f5, 1 px #d6d6d6, `0 4px 8px #0000001a`, Medium 15 black) with a **bold black location pin** (Assets `map-pin-fill` → `P.pinB`, 24 px), label, black chevron ‹ (`chevL`, 20 px). The icons are **concentric** with the pill's ends: 10 px from the right edge = its top/bottom gap; chevron 12 px.
  - Chips follow Figma «Chip» medium (node 922:18552): 44 px tall, min 80, 15 px text, 24 px icon, 6 px apart, 24 px above the CTA. The search sheet's chips and the form's title chips use the same size.
  - **Chip scroll resets:** chips scrolled by hand glide back to the start after 5 s untouched (`armChipReset`, `CHIP_RESET_MS`), but never past the selected chip. A new touch restarts the timer.
  - **At most 5 address chips** (`CHIP_MAX`) in the card and in the search; «آدرس‌های من» lists them all.
  - With no addresses at all, the search sits 16 px above the CTA.
- **Search page (empty query):** «آدرس‌های من» as a link row (bold black pin `pinB`, «N آدرس», chevron, `.s-row.mgr`) with a divider under it, then «موقعیت فعلی من», then the card's addresses (the same ≤5 as the chips) as rows. No address chips in the search. Each address row (saved or past delivery) has **⋮ → ویرایش / حذف** (`#sMenu`, same menu as «آدرس‌های من»); delete keeps the search open, edit opens the details.
- **Dragging or wheeling the card up opens the expanded search**, same as tapping the field. There's no expanding list any more.
- **«آدرس‌های من»** is a full-page sheet opened only from the «آدرس‌های من» chip:
  - one single list (saved + past deliveries together, no sections, no hint text);
  - drag handle = two horizontal lines, on the right of the row's icon → reorder;
  - ⋮ → ویرایش (returns to the list) / حذف (toast with undo);
  - tapping a row selects it on the map;
  - footer «افزودن آدرس جدید».
- **Address details sheet** is **full page** (the card grows to the phone's edges):
  - **پلاک:** digits only, with a phone-style number pad; non-digits are stripped.
  - **طبقه** and **واحد:** two separate free-text fields, in one row with پلاک.
  - **عنوان:** chips خانه / محل کار / «سایر». Tapping «سایر» reveals a free-text field between the «عنوان» label and the chips (no icon), and **باشگاه takes «سایر»'s place**. Tapping the selected chip clears it.
  - **No placeholders** in the details fields (پلاک / طبقه / واحد / عنوان / recipient). Example values mean nothing; a field shows only what's really known (e.g. نشانی from the pin).
  - **Nothing is required** — except the recipient fields below, once their box is ticked.
  - **Recipient (flag `recv`, on by default):** checkbox «گیرنده شخص دیگری است» → «نام و نام خانوادگی گیرنده» + «شماره همراه گیرنده» (digits only, must be `09` + 9 digits). Both required: «تایید آدرس» shows inline errors and doesn't save until they're filled. Saved as `a.rcv = {name, tel}`.
- **Keyboard:**
  - **Phones (touch, iOS / Android): the phone's own keyboard** (`NATIVE_KB`, `body.nkb`). Inputs get real `inputmode`s (پلاک = `numeric`), focus happens inside the tap (iOS ignores later focus), and the CTA / search list ride above it using `visualViewport` (`VV_KB`). Enter moves to the next field.
  - **Desktop frame: the in-app keyboard** (`#kb`, inputs `inputmode="none"`). It only shows when the search sheet is really up, or a form field has focus. Its **suggestion bar opens only once typing has started** and there is something to suggest (`predSync`, `#kb.nopred`).
  - `?kb=app` forces the in-app keyboard on a phone (tests `form2`, `lc`, `kbbug4` use it; `kbn` covers the native path).
- **Motion:**
  - **Home ⇄ picker is a vertical expand** out of what was tapped (the «تحویل به …؟» card or the «تحویل به» line): a window grows from that rect up and down to the full page (and out from the 16 px margins), corners 24 → the phone's; the picker fades in over the first 30 %. **Open 500 ms, close 400 ms, both Material «standard» `cubic-bezier(.4,0,.2,1)`**: an ease-in-out spreads the motion over the whole run. Tried and rejected: 440 ms quick ease-out and 550 ms «emphasized» `(.2,0,0,1)` did most of the move in ~200 ms (too fast); 650 / 500 ms standard was too slow; the bottom edge and sides **dock at 90 %** while the top finishes (otherwise a strip of the home lingers at the bottom). Close is the reverse, back into the card / line, fading out over the last 45 %. The pin lands at 300 ms, `S.busy` clears at 530 ms.
  - «آدرس‌های من» still enters and leaves as a **bottom sheet with rounded top corners while moving**. The home behind only dims and **never scales**.
  - The pin landing is light (small bounce, almost no squash), with a small, **thin, solid** ring ripple (no blur).
  - Chips ⇄ search: the card grows to full page and shrinks back smoothly from every side.
- **Frame:**
  - Black stage; the desktop phone is 390 px wide, radius 48, and its height follows the window: `clamp(560, innerHeight − 48, 932)`.
  - Phones (≤ 600 px): fullscreen, app-like (standalone meta + manifest).
  - The phone ✕ sits 22 px from the top and side.
  - Splash (red + white smile) shows until the embedded home has rendered.

## Architecture notes

- **Map:** procedural, 6000×6000 (`EXT` = 1800 px around the original 2400 core, so old coordinates still hold).
  - 10 × 10 avenues (`VMAJ` / `HMAJ`), 25 neighbourhoods (`DISTRICTS`), parks / buildings (`ZONES`), metro stations (`METROS`), and 10 past deliveries spread across it. Search (`SIDX`) is built from all of them.
  - The `<svg>` is offset by `-EXT` inside `#world`. The camera is clamped in street-grid (`toL`) space, so the empty edge never shows.

- **`frame()`** is the single rAF loop that drives the sheet (`sy` spring), chips/rows (`rectFor`), the camera, pins and the keyboard lift.
  - Write per-frame styles through **`ss(style, key, value)`**, a cache that skips unchanged writes.
  - Springs come from `spr()`; one-shot tweens from `tween()`.
  - Use one clock: `performance.now()`.
- **Data:**
  - `ADDR` (saved) and `HIST` (past deliveries) both live in **`ALL()` = concat sorted by `ord`**; reordering renumbers `ord`.
  - **`S.sel` is an index into `ALL()`.**
  - `buildItems()` rebuilds the chips and re-renders the manager when it's open; `buildPins()` rebuilds the map pins.
- **Embedded home:** a `srcdoc` iframe, reached **only through `postMessage`**.
  - doclib serves pages sandboxed (opaque origin), so `contentDocument` is null there.
  - `HOME_BRIDGE` (injected into the home's `<head>`):
    - intercepts «تحویل به» → `{t:'open'}` (the app answers with `reask` in state B, or opens the picker while the card is up);
    - reports `ready` / `rect` / `shown`;
    - receives the title (+roll animation) and `bump`;
  - owns the «تحویل به …؟» card (`.aq`, `html.ask`): `{t:'ask', title, chips, sel}` builds it, `{t:'pick', id}` comes back from a chip, a `title` with `roll` folds it first. App side: `ASK`, `sendAsk()`, `homeLabel()`.
- **Home ⇄ picker:** `pageMorph(r, opening)` runs WAAPI animations on `#modal` — `clip-path: inset(… round …)` from the source rect (`locRect()`, i.e. the bridge's `rect()`: the card while it's up, else the line) to full, an opacity crossfade, and the home dim (`MORPH_IN` / `MORPH_OUT`, `EZ_EXP` / `EZ_COL`). **All of them are cancelled when it finishes.** Frame times match the old slide (`openperf.js`).
  - The picker stays painted while closed (`opacity:0` + `inert`), so opening never repaints the map from scratch.
- **Search:** a JS-driven sheet tween (`sheetTo` / `sheetTick`) from `cardBox()` to `fullBox`.
- **Manager:** `#mgr`, opened by `openMgr()` / `closeMgr()` and animated by `slideSheet()`. Rows are reordered by pointer-dragging the grip.
- **Test hooks:** `window.__app` (`S`, `sy`, `cam`, `YS()`, `openModal`, `openForm`, `selectSaved`, `csS`, `ADDR`, `HIST`, `buildItems`, `buildPins`, `cs`, `lm()`…) and `window.__P` (icons).

## Gotchas (learned the hard way)

- **Safari:**
  - Never leave `transform`, `will-change`, or `border-radius` + `overflow` on an ancestor of the backdrop-blur + mask elements (`#modal` → `#fabBg`) at rest. Safari drops the masks and you get a hard-edged blur band.
  - That's why `#fabBg` moves with `top` on desktop (and with `transform` only on phones, where there is no blur).
  - **Collapsible bits use `max-height`, not `grid-template-rows: 0fr`.** Safari kept the full height in a `0fr` track.
- **Flashes:** starting a CSS animation/transition near the card re-layers it and shows a blank frame. Pre-promote layers (`will-change` in CSS) or drive the effect from `frame()`.
- **Don't toggle `visibility` on `#modal`.**
- **Don't animate `clip-path`, `height` or `background` per frame on big layers.**
- **First paint:** the main script runs after ~2.7 MB of markup, so anything visible before it must be correct in pure CSS (phone centring and size, splash). The inline script right after `<body>` sets `body.mob`.
- **Never put a `// comment` inside a one-line `{ … }` block in `app.js`.** It has eaten closing braces before; use `/* */`.
- **TDZ:** functions that run early (e.g. `buildItems`) must reach late `const`s through `window.__MG` / `window.__mgrChip`, not `typeof X`.
- **Element order:**
  - `setModalLive` must stay defined right after `let morphA = [];`.
  - `homeTitle` is declared once, near the top.
- `ic(name)` returns a bare `<svg class="ic-name">`, so size it with `svg` selectors, not `i[data-ic]`.
- **The «آدرس‌های من» chip** (`.mgr-chip`) must not have a CSS `transition` on `transform`. Its transform is written every frame, and a running transition swallowed taps.
- **Never use `touch-action:none` on `body`** (it kills native scrolling in the form and search).
- **The home's search header (`.sh`, 128 px, in `.home__chrome` above the scroller) overlaps the top of the «تحویل به …؟» card.** While the card is up, `html.ask` turns its pointer-events off (except the search field and mic), or taps on the pencil hit the header. Tests must press real coordinates (`ask.js` `press()`), because `locator.click()` didn't catch this.
- **Hide the home's «تحویل به» line with `opacity`, never `visibility`** (`html.ask .sh__loc`). With `visibility:hidden` on the parent, the line's children stayed hidden after the class went (the address was blank after confirming in the picker). Since the line is only transparent, tests pick the pencil with `html:not(.ask) .sh__locBtn`, and the bridge's `btn()` skips it while `html.ask` is on.
- **`ask.js` runs Chrome with strict WAAPI** (partial keyframes throw, like Safari) and checks the line is really visible after every way back from the picker.
- **Mouse drag on the home's rows** is the bridge's own (end of `home/ask.js`): any native horizontal scroller except `.banner` (it has its own drag), with momentum; the click that ends a drag is swallowed. Picker chips have their own drag in `frame()`.
- **Never rely on same-origin access, localStorage or cookies:** doclib runs the page with an opaque origin.
