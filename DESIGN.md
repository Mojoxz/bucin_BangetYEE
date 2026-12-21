# DESIGN.md - Our Little Universe (Velvet Rose Cosmos)

## Identity & Mood
- **Concept:** "Our Little Universe" for a couple, combining a dreamy pink-toned 3D solar system voyage with 15 personal memory photographs.
- **Owner Direction Update (R-37):** Shifted the cosmic background and 3D planets into a romantic pink universe because pink is her favorite color, preserving editorial restraint, museum-grade photography framing, and WCAG AA readability.
- **Visual Language:** Twilight sakura-rose cosmos meets astronomical observatory. Soft, dreamy, warm, and personal without cheesy clipart clutter.
- **Dial:** `ENERGY 3 / RHYTHM 3 / MOTION 3`

## Color Palette (2 core colors + 1 accent + neutrals)
- **Neutrals:**
  - Deep Rose Cosmos (page & 3D void base): `#170914`
  - Pearl Rose-White (primary text): `#FDF5F8` (18.05:1 on `#170914`)
  - Soft Dusty Blush (secondary text): `#E6C9D8` (12.63:1 on `#170914`, 11.79:1 on `#240F1F`)
  - Blush Polaroid Paper: `#FDF5F8` with dark plum ink `#2B1224` (16.13:1) and secondary ink `#69445D` (7.58:1)
- **Core Colors:**
  - Velvet Mauve-Rose (elevated surfaces & frame mats): `#240F1F` / `#31142A`
  - Sakura Rose Pink (orbital guides, chapter accents, rose borders `#A36B88` >= 4.3:1): `#F4A9C8` (10.46:1 on `#170914`)
- **Deliberate Single Bright Accent:**
  - Petal Blush Pink: `#F9C6DA` (13.00:1 on `#170914`, 13.00:1 inverted `#170914` on `#F9C6DA`) reserved for focal CTAs, active orbit filters, audio-on state, and the finale heart constellation.
- **3D Scene Light & Nebula Only:**
  - Rose-Gold Sun `#FFD8C2` / `#F8A8C0`, swirling dusky-rose nebula dome `#3D1831` / `#5A2143`, and 6 distinct pink-palette planets (rose-clay, sakura-marbled, berry-oceanic, cotton-candy ringed giant, champagne-peach, frosted orchid-pink).

## Typography
- **Display & Poetic Headings:** `Cormorant Garamond` (weights 300, 400, 500, italic 400).
- **UI & Body:** `Plus Jakarta Sans` (weights 400, 500, 600).
- **Fluid Scale:** All headings and section spacing scale via `clamp()` across phone, tablet, and desktop breakpoints.

## Layout & Rhythm (RHYTHM 3)
- **Identity Motif:** Slender orbital index markers (`01 / 15`), rose orbital hairline arcs, and italic serif numerals unifying every section.
- **Scroll Voyage (15 Photos):** 3 balanced chapters of 5 memories (`Orbit I`, `Orbit II`, `Orbit III`) alternating orbital iris reveal, tilted blush-paper polaroids, asymmetric floating frames, staggered diptychs, full-bleed cinema frame with verified scrim, and vertical monolith.
- **Our Memories:** Interactive 15-frame constellation mosaic wall with chapter filters (`All 15`, `Orbit I`, `Orbit II`, `Orbit III`) and native accessible `<dialog>` lightbox.

## Guardrails & Dose Caps
- **Em Dash (R-02 / R-37 owner decision):** No em dashes (`—`); use clean typographic index separator (`01 /`).
- **Glassmorphism (R-10):** Strictly capped to 2 surfaces (the floating Audio/Motion dock and Lightbox bar).
- **Glow (R-13):** Strictly capped to 2 focal elements (the 3D rose-gold Sun corona and the subtle finale heart constellation).
- **Accessibility & Motion (R-25, R-32, R-39):** All color pairs and worst-case Sun scrim overlays verified via `contrast-check.py` (all >= 6.8:1 for text, >= 4.3:1 for non-text borders), full keyboard + Escape + focus visibility, `cursor: pointer` base layer, `prefers-reduced-motion`, and visible `Pause orbit` control.
