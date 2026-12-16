# Glossary

The shared vocabulary of this portfolio. One meaning per word. When a term is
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

**Case**:
One project from work history, stored as one entry in the cases
collection. Its file name is its **slug**.
_Avoid_: Project, case study, work item

**Team**:
Metrics about the people on a Case, in the same shape as the Business case.

**Key figures**:
Up to four headline numbers about a Case (value plus label). Stored as `stats`.
_Avoid_: Stats (in prose), KPIs

**Tech**:
Short statements of notable engineering on a Case, shown as **Tech highlights**.
Not a list of technologies.
_Avoid_: Tech stack

## Pages and places

**Start page**:
The home page: Intro, Latest Work, Focus areas, About, Footer.
_Avoid_: Landing page, index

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

## Interaction

**Accent**:
The colour of a Focus area, applied to a UI element. Set with
`.accent-architecture` or `.accent-ui-engineering` on the element or an
ancestor, or with an `accent` prop. Without one, an element uses its default
colours.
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

- **"Archive" vs. Status Archived.** The Archive page lists every Case, not only
  those with Status Archived. Keep "Archive" for the page; say "archived Cases"
  for the status.
- **"Panel".** It means the hardware-faceplate container, but also the ARIA
  `tabpanel` in Latest Work and the content blocks on the Detail page (Brief,
  Team, …). In prose, "Panel" means the faceplate only.
- **"Hero".** It is used for the Start page Intro (`Hero.astro`) and for the
  Case hero. Say "Intro" for the first and "Case hero" for the second.
- **"Cases" vs. "Latest Work".** The Start page component is `Cases.astro`, but
  the visitor-facing section is titled Latest Work.
- **"Progress".** It is both a Status value (work in progress) and the 0–100
  reading on Business case and Team metrics.
- **Key figures vs. `stats`.** Same thing. The data field is `stats`, the
  visible name is Key figures.
