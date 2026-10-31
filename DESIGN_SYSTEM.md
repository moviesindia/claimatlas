# ClaimAtlas — Interface System

## Product direction

**Product role:** an evidence intelligence workspace for decisions that depend on scattered public information.

**Interface principle:** the user should understand what the system checked, what it found, where each finding came from and what remains unresolved.

The visual language is intentionally restrained: clear hierarchy, generous whitespace, neutral surfaces, precise borders and a muted blue action colour. The appearance selector exposes both Light and Dark modes at all times. Dark is the first-visit default, matching the product identity; the choice is remembered locally. Neither theme changes the meaning of evidence statuses.

## Appearance tokens

The Light theme uses a near-white canvas with white working surfaces. The Dark theme uses charcoal and slate surfaces, not pure black. Both modes share the same semantic status palette.

| Token | Light | Dark | Purpose |
|---|---|---|---|
| App background | `#F5F7FA` | `#10141C` | Global canvas |
| Main surface | `#FFFFFF` | `#171D28` | Cards and working panels |
| Secondary surface | `#F7F9FC` | `#171E2A` | Inputs and supporting regions |
| Main text | `#1C2738` | `#E8EDF5` | Primary content |
| Secondary text | `#576579` | `#A6B1C1` | Descriptions |
| Quiet text | `#7F8C9E` | `#778497` | Metadata |
| Action | `#4E69C2` | `#8499E0` | Primary actions and focus |
| Border | `#E3E8EF` | `#2A3444` | Component separation |

Typography uses Manrope for display headings, DM Sans for general interface text and IBM Plex Mono for IDs and compact metadata. System fallbacks are provided.

## Experience structure

- **Landing page:** explains the product through a concise promise, a clearly labelled workspace preview, a four-step workflow, capability summaries and an explicit statement of system limits.
- **Research desk:** asks for a review template, a topic, a precise question and source material. Automatic search is only offered as available when a provider is configured. PDF and URL inputs remain supported.
- **Progress:** reports only real events received from the analysis service. It does not simulate completion.
- **Review workspace:** provides a summary, source inventory, extracted statements, possible differences, missing information, source dates, topic coverage, evidence relationships, evidence quality, a follow-up plan and exports.

## Component rules

1. Use the same surface, border, radius and spacing tokens across every page.
2. Keep colour semantic. Pair status colour with clear labels and never use colour as the only signal.
3. Keep evidence quotations and source references adjacent to the finding they support.
4. Use compact metadata sparingly; explanatory copy should use normal readable sentence case.
5. Do not add decorative 3D or glow effects to routine data tables and forms. The relationship map is the dedicated spatial exploration view.
6. Label sample data and inferred findings visibly.
7. Keep empty, loading, error and partial-result states designed rather than treating them as exceptions.

## Relationship map interaction contract

The spatial canvas uses deterministic 3D coordinates and perspective projection in Canvas 2D. It is a lightweight spatial renderer, not a WebGL or Three.js scene. Nodes and edges are derived from the API relationship graph and represent actual source, claim and gap records.

- Drag to rotate the view.
- Wheel or zoom controls to change scale.
- Select a node to inspect the same source or claim record used elsewhere in the workspace.
- Reset to restore the initial view.
- Filter relationships and switch to the React Flow 2D representation.

## Accuracy and uncertainty conventions

- “Not located in the reviewed sources” does not mean that the information does not exist.
- A possible difference is not a verdict that one source is false.
- Publication date is not replaced with retrieval time.
- Undated, unavailable and unknown dates remain distinct.
- Review completeness is not factual accuracy.
- Fictional demo records stay visibly labelled as examples.
- Live AI, rules-based fallback and demo modes remain distinguishable.

## Accessibility and responsive behaviour

- Both Light and Dark choices remain visible in the header; the selected mode is announced with `aria-pressed`.
- Theme preference is persisted locally when browser storage is available.
- The sidebar becomes a compact navigation surface on smaller screens. Coverage summaries and date sequences reflow without relying on fixed dark surfaces.
- Focus outlines remain visible.
- Reduced-motion preferences are respected.
- Relationship details remain inspectable outside the spatial canvas through the 2D view and node details.
