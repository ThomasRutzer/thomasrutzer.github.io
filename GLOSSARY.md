# Glossary

The shared vocabulary of this portfolio. One meaning per word. Use these names
in code, file names, routes, UI copy, docs and conversation. When a term is
settled, add it here; when a word is used two ways, flag it below until it is
resolved.

## Identity

**Architecture**:
The structural half of Thomas' work: systems, team alignment, "the backend of
the frontend". Always shown in purple.
_Avoid_: Backend, systems design

**UI Engineering**:
The execution half of Thomas' work: detail-rich interfaces and interactions.
Always shown in yellow.
_Avoid_: Frontend, design, UX

**Focus area**:
One of the two halves, Architecture or UI Engineering. Also the home section
that presents both side by side. A UI element shows its Focus area through an
Accent.

## Content

**Catalog**:
The history of every Entry, at page `/catalog`. Named after a record label's _back
catalogue_, where every release has a catalog number; the listing keeps that
metaphor.
_Avoid_: Archive, overview (_archived_ is reserved for the Status value)

**Catalog Entry**:
One item in the Catalog. Today every Entry is a Case; later, Posts join them.
In code: `CatalogEntry`.

**Case**:
A piece of client or personal work, stored as one entry in the `cases` content
collection. Its file name (the collection `id`) is its **slug**. Each Case has
its own Detail page. See `src/features/cases/cases.ts`.
_Avoid_: Project, case study, work item

**Post**:
A blog entry. Planned, not built yet. It will appear in the Catalog next to
Cases.

## The instrument metaphor

The interface borrows from modular synths and studio hardware. These words name
UI parts, not music.

**Panel**:
A framed hardware faceplate: noise texture, inset well, optional name and
revision in its header. The basic container for content.
_Avoid_: Card (a Card contains a Panel), box

**Patch cable**:
A draggable cable between Jacks. In **select** mode, plugging it into a Jack
chooses something (a Case in Latest Work). In **tether** mode it only connects
two points. An Accent colours its cable, Plug and Spark; without one, the cable
is foreground-coloured.

**Jack**:
A socket a Patch cable plugs into. A cable has one **origin** and one or more
**targets**.

**Plug**:
The draggable end of a Patch cable.

**Spark**:
The glow that runs along a cable when it connects. Yellow by default, purple
on a cable with the Architecture Accent.

**Section connector**:
A tethered Patch cable drawn between page sections, purely decorative.

**Signal**:
A small pulsing dot in an Accent colour, like an LED on a device.

**Dial**:
A rotary knob that shows a 0–1 value.

**Waveform**:
A sampled audio wave used as a timeline, with labelled points along it.

**Track**:
One Catalog Entry as a row: catalog number, type, title, years and duration.
The Catalog lists Tracks, each followed by a "More +" link; the same Track,
without the link, is the header of its Detail page, so the two morph into each
other. See `src/features/catalog/views/Track.astro`.
_Avoid_: Card, Case hero

**Muted**:
A track in the catalog that does not match the current search and filters.
It keeps its place in the list, with its text pulled back, like a muted
channel on a desk. Matching tracks are **playing**.
_Avoid_: Hidden, disabled, filtered out

## Interaction

**Accent**:
The colour of a Focus area, applied to a UI element. Set with
`.accent-architecture` or `.accent-ui-engineering` on the element or an
ancestor, or with an `accent` prop or a respective `data-acent`. Without one, an element uses its default colours.
_Avoid_: Theme (that is the whole site's look, e.g. dark mode)

**SFX**:
The short interface sounds on hover, focus and click. Hover and keyboard focus
always play the same sound; a mouse click's focus stays silent. The visitor can turn them off with the SFX toggle.
_Avoid_: Audio, sound design, music

**Haptics**:
An SFX cue played together with the vibration that belongs to it, e.g.
`haptics("select")`. Cues without a vibration (hover, focus) only play their
sound. Haptics follow the SFX toggle.
_Avoid_: Vibration (that is only the tactile half), feedback

## Flagged ambiguities

- **"Card" vs. Track.** Older docs (`docs/catalog-plan.md`) call an Entry in
  the Catalog a "card". The Catalog renders Tracks; say "Track".
- **"Panel".** It means the hardware-faceplate container, but also the ARIA
  `tabpanel` in Latest Work and the content blocks on the Detail page (Brief,
  Team, …). In prose, "Panel" means the faceplate only.
- **"Hero".** It names the Start page Intro (`Hero.astro`); say "Intro". The
  former Case hero is gone: the Detail page header is the Track.
