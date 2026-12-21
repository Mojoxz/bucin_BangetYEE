# DESIGN.md — Our Little Universe

## Identity & Mood
- **Concept:** "Our Little Universe" — an intimate, cinematic romantic storytelling website for a couple, combining a 3D solar system voyage with 12 personal memory photographs.
- **Visual Language:** Celestial editorial photography meets astronomical observatory. Quiet, dreamy, restrained, and personal — never loud, cluttered, or saturated with generic heart ornaments.
- **Dial:** `ENERGY 3 / RHYTHM 3 / MOTION 3`

## Color Palette (2 core colors + 1 accent + neutrals)
- **Neutrals:**
  - Deep Space Void (page canvas): `#05070E`
  - Soft Starlight White (primary text): `#F4F2EE` (18.00:1 on `#05070E`)
  - Silver Slate (secondary text): `#B5B9CC` (10.33:1 on `#05070E`, 9.65:1 on `#0C1120`)
  - Interactive Border Slate: `#6B7394` (non-text boundary >= 3:1)
  - Warm Polaroid Paper (tactile photo variant): `#F2EFEA` with ink `#1A1D29` (14.63:1) and secondary ink `#4B4F63` (7.05:1)
- **Core Colors:**
  - Midnight Navy (elevated surfaces, frame mats): `#0C1120` / `#111933`
  - Celestial Lavender (orbital accents, secondary metadata): `#C8C2E8` (11.83:1 on `#05070E`)
- **Deliberate Single Accent:**
  - Subtle Rose Starlight: `#E8B4C4` (11.27:1 on `#05070E`) — reserved strictly for key focal moments (primary CTA highlight, active scroll milestone, audio-active state, subtle finale heart constellation).
- **3D Scene Light Only:**
  - Solar Warm Gold `#F6D298` for the 3D Sun and realistic planetary lighting.

## Typography
- **Display & Poetic Headings:** `Cormorant Garamond` (weights 300, 400, 500, italic 400) — literary editorial serif that brings warmth, quiet drama, and star-atlas poise.
- **UI & Body:** `Plus Jakarta Sans` (weights 400, 500, 600) — crisp humanist sans-serif for small controls, coordinates, and readable captions.
- **Fluid Scale:** All headings and section spacing scale via `clamp()` across phone, tablet, and desktop breakpoints.

## Layout & Rhythm (RHYTHM 3)
- **Identity Motif:** Slender orbital index markers (`01 / 12`), hairline orbital arcs, and italic serif numerals unifying every section.
- **Hero:** Full-viewport (`100dvh`) 3D solar system focal view with centered poetic statement and single action CTA (`Explore Our Universe`).
- **Scroll Voyage (12 Photos):** Non-monotonous editorial choreography matched to natural photo aspect ratios (orbital iris reveal, warm-paper 3D-tilted polaroids, staggered diptychs, asymmetric floating frames, full-bleed cinema frame with verified scrim, vertical monolith).
- **Our Memories:** Interactive constellation mosaic wall with orbital sightlines, chapter filters, and native accessible `<dialog>` lightbox.
- **Final Message:** Deep quiet space with distant solar system, subtle star-particle heart formation, progressive closing lines, and smooth return-to-top action.

## Guardrails & Dose Caps
- **Em Dash (R-02 / R-37 owner decision):** Drop em dash (`—`) in captions; use clean typographic index separator (`01 /`).
- **Glassmorphism (R-10):** Strictly capped to 2 surfaces (the floating Audio/Motion dock and the Lightbox info strip).
- **Glow (R-13):** Strictly capped to 2 focal elements (the 3D WebGL Sun and the subtle finale constellation heart).
- **Accessibility & Motion (R-25, R-32, R-39):** WCAG AA contrast verified via script, full keyboard navigation + Escape-closable dialogs, visible `:focus-visible` rings, `cursor: pointer` base layer, `prefers-reduced-motion` support, and an always-accessible Pause/Play Motion toggle for continuous 3D orbits.
