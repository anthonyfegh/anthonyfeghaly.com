# anthonyfeghaly.com (GitHub Pages)

`index.html` is the front page: the name (fourteen letters, each in one project's brand) and a wall of small live toys,
one per project (42), in eight categories: Products, AI, Teaching, Design, Sound and Hardware first, then Just for fun
and Games, because Anthony wants the serious work seen before anything that looks like a game. Plain HTML, CSS and JavaScript, no build step except `play/` (below): `assets/home.css`, `assets/home.js`, `assets/more.js`, `assets/titles.js`, `assets/stories.js`,
fonts, images and the globe's dots in `assets/`. Pages publishes `main` about a minute after a push.

- **Add a project:** one `<article>` in `index.html` (`id`, `data-name`, a size class `s11` to `s32` = columns by rows, and an
  `.about` block: one sentence, two or three facts, links), its story in `stories.js` (below), its colours in
  `home.css` (`--b`, `--f` for the tile, `--p`, `--q` for its page, and `--bb`, `--bf` if the tile's colours are hard to read
  behind a story), its lettering (`--ff --fw --ls --fst --fz`), and a toy that returns its draw
  function: `T.<id>` in `more.js` (the first 23 are `TOY.<id>` in `home.js`, which also runs the page). Each category is its own
  grid, 6 columns on a laptop and 2 on a phone: keep the sizes in it adding up to full rows on both (`m21` and `m22` change a
  tile's size on phones only).
- **An open project** is the toy on the whole screen with a bar under it, and the story when you scroll down. The bar has the
  name, The story (it says Play once you are reading), Share and Close. The story ends with the next project.
- **Stories:** `S.<id>` in `stories.js` returns `bt(heading, paragraphs)` for what happened, `band(thing, caption)` for something
  real from the project across the whole screen (a chart, a log, a drawing, a few lines of code) and `shot(caption, file)` for
  pictures from `assets/shots/` (put the size in `SIZE` if it isn't 1280 by 800). Every date, number and quote comes from the
  project's own files and commits, and anything invented says so. No client names, member data or private details.
- **Toys on the whole screen:** a toy is drawn at any size, from a small tile to a tall phone, so size things by the smaller side.
  Toys that use keys ask `isPlaying(id)`, so typing while reading does nothing. Toys you drag set `el.held = () => true` while
  something is in your hand, so a finger anywhere else still scrolls. `p.you` is true when a person moved the pointer lately.
- **Category titles:** `assets/titles.js` draws one moving title per category, over the real `<h2>` text: blocks you can look
  around (Products), a word that forms out of noise (AI), a red pen (Teaching), live outlines (Design), a waveform (Sound), a
  split-flap board (Hardware), hopping letters (Just for fun), a ball and bat (Games). With reduced motion they hold still.
- **Borders:** `assets/edges.js` draws one border per project, made of something from that project. It shows on hover, on
  keyboard focus, and on phones around the tile nearest the middle of the screen. A new project needs one there too.
- **Clicks:** on the wall a click opens the project, a drag or a long hold plays with the toy, and buttons with the class
  `act` (Play, Send) work in place.
- **Link to one project:** every project has its own page, `https://anthonyfeghaly.com/play/jammin/`. It is the whole site,
  opened on that project, with its own name, sentence and picture for link previews (WhatsApp, iMessage, LinkedIn). The
  Share button copies that link, or opens the phone's share sheet. Old `/#jammin` links still work.
- **`play/` is written by a script, don't edit it.** After any change to `index.html` run `python3 tools/play.py`
  (`--check` only says what is out of date). For a new project, or a new look, take its preview picture first:
  `NODE_OPTIONS=--experimental-websocket node tools/cards.mjs jammin` (needs Google Chrome; no name does all of them).

## The landing page (`/catalog/`)

`catalog/index.html` is the patio. The introduction leads into the social stickers, then Olivio Labs, then the section index. The stickers and featured project use `assets/catalog/catalog.css` and `catalog.js`. Switching to Immersive there opens the bedroom.

- **Site navigation.** The shared masthead pairs the fourteen project letters with Landing, Index and the experience switch.
  Landing opens `/catalog/` and Index opens `/catalog/contents/`. The unlabeled red pill opens Immersive and the blue pill opens Catalog. Each follows the current room or item.
  The links work as ordinary anchors on standalone pages. `assets/catalog/masthead.js` and `masthead.css` handle the letters,
  the folding overview and the compact phone layout. Use the same nav markup on new pages.
- **My favorite** features Olivio Labs with the same live toy and moving border as its project on the wall. A tap on the toy or on "Open the project" goes to its page; a drag or a press on a button inside the toy
  is play, and stays put. To add one, copy an `<article class="pj">` and give it the id of a project on the wall: that
  id picks its border from `assets/edges.js` and its link. Give it its colours in `catalog.css` (`--b` background,
  `--f` text, `--k` and `--kf` for the button). If its toy should move here too, copy `TOY.<id>` from `assets/home.js`
  into `catalog.js`, with any markup it needs inside `.toy`. The toys in `catalog.js` are copies: change them in
  `home.js` first.
- **Find me:** the socials as two big stickers, GitHub as a round one and LinkedIn as a square one, in their own
  colours. They drop in the first time you scroll to them; you can pick one up and throw it, and they bounce off the
  walls and each other. A circle rolls and rocks back upright, a square tips onto a side. A tap opens the profile, but
  a throw or a long press doesn't. With reduced motion they just stand there. To add one, copy an `<a class="stk">` in
  `.pit` and give it its own class and colours in `catalog.css`; add the class to the `sq` test in `catalog.js` if it's
  square.
- **Open the index** leads to `/catalog/contents/`. The five prints on the invitation reappear beside Projects, People, Resumé, Skills and Music. The patterns live in `assets/catalog/index-print.js`. Available sections are links in `catalog/contents/index.html`. The catalog masthead stays visible while browsing. The previous `/catalog/#pages` and `/catalog/bedroom/` addresses open the index.

## The Skills page (`/catalog/skills/`)

`catalog/skills/index.html`, with `assets/catalog/skills.css`, `skills.js` and `poster.js` (and `words.js` for the
title). 42 skills, in nine groups, as a poster of big words: each line of words is sized to run edge to edge, and the
lines are re-packed when the width changes. One word plays at a time, in reading order, among the words on screen;
pointing at a word plays it too. A word that plays takes its project's colour and fades back to white over about
half a minute; the word whose band is open stays in colour, and the group names are always in colour. Clicking a word opens a band under its line with the project that shows the skill
best: its picture (the left part of its `card.jpg`), its name, one line, and a link. `/catalog/skills/#python` opens
Python's band. Without JavaScript, the words are plain links to the projects.

- **Add a skill:** copy an `<li>` in `catalog/skills/index.html`. Its `id` is the address and picks the animation,
  `href` and `data-p` name the project, `data-name` is the project's name and `data-line` is the line in the band.
  Give the project its colours in `skills.css` if it doesn't have them yet (`.p-<id>`: `--b`, `--f` and `--c` copied
  from `assets/home.css`, and `--v`, the bright colour its word takes, one of the nine in the comment above them).
- **Its animation:** `W.<id>` in `poster.js`, with the same `draw(k, t, p)` as `words.js`, plus `k.e`, how far the
  word is through its turn (0 to 1). It must draw the plain word at 0 and at 1, in `k.ink` (the word's colour), and stay inside the word's own box.

## The AI for Founders workbooks

`/workbooks/` is the shelf (it was the front page until December 2026). Each `session-N/` has a small download page
(`index.html`) and the workbook itself as `workbook.bin`. The `.bin` extension is deliberate: GitHub Pages serves unknown
types as `application/octet-stream`, so the browser downloads it instead of rendering it, and the page's download button
renames it to its real name (`WorkbookSkills.html`, `WorkbookConnectors.html`). The workbook must run from the student's
computer: that is where it keeps the venture and the progress.

Update a workbook: copy the new build over `session-N/workbook.bin`, fix the size in `session-N/index.html` if it
changed a lot, commit, push. Pages rebuilds in about a minute.

- `session-3/`: the routines workbook (7 Oct 2026), downloads as WorkbookRoutines.html.
- `session-4/`: the build workbook (28 Oct 2026), downloads as WorkbookBuild.html (2.1 MB: seven published skills are embedded). No iPad copy: Codex and Claude Code need a laptop.

- `revive/`: Revive Wrapped 2026 demos for Revive (23 Oct 2026): after the password, a chooser between the member Wrapped and the coach Wrapped. Both pages (and the chooser labels) are one AES-GCM encrypted bundle (PBKDF2-SHA256, 600k rounds); the plain pages never enter this repo. Not linked from anywhere; `noindex`.

## The mental palace entrance

Serve the checkout with `python3 -m http.server 8000` and open the root page.
On a fresh landing, Anthony’s changing letters play as an opening credit. The screen fades to black and opens onto an interrogation table. The red pill starts the garden walk, with the mailbox in the left foreground. The blue pill opens the catalog landing page. The selected pill rises into the middle of the view before the blackout. Red opens the visitor’s eyes on the path. Blue dissolves the black screen into the catalog. The choice is saved in this browser. Ordinary reloads restore the current route and walk position. A hard reload on the hosted site can replay the opening when the browser bypasses its service worker. Open the landing with `#replay-intro` to replay it explicitly, including in the offline HTML. Shared catalog links and browser history navigation go straight to their destinations. On a desktop with WebGL, move the mouse to look around and click a patch of ground to walk there. Holding the cursor near either side of the scene continues the turn through 360°. Bringing it toward the middle steadies the view for picking a destination. A small arrow sits on the picked surface until arrival. A second click redirects the walk, and Escape stops it. Touch and filmed views retain their scroll-driven walk. The top-right switch dissolves the current
view into its catalog and opens like eyelids on the way back. Room destinations are mapped
in `assets/palace/catalog-location.js`. The patio opens `/catalog/`, the bedroom opens
`/catalog/contents/`, and the mailbox opens Find me. The Olivio rug opens its `/play/olivio/` story. A catalog page without a 3D counterpart
returns to the bedroom and remembers the selection and reading position for the return trip.
The project wall keeps its `/#catalog` address. Run `python3 tools/entrance.py` with
esbuild on PATH to export the palace and these catalog pages together for offline use.
In that HTML preview, right-click a spot during a walk and choose **Copy location**.
The pin includes the room, walk position and world coordinates of the surface.
Sky clicks carry a screen reference. The site entry keeps the browser’s native context menu.

Desktop gestures, camera travel and the destination mark live in `assets/palace/click-walk.js`.
`walk-floor.js` defines the walkable areas and furniture clearances for the garden, hall,
Projects and Skills. Ground clicks follow a straight line where possible, or pass around
a blocked corner. As the walk starts, the cursor glides to the center and the
camera turns along the path. It follows bends until the visitor moves the mouse
to look around. Catalog history stores the visitor’s position and viewing angles.

The entrance uses local Three.js r180 ES modules and needs no build or CDN.
`assets/palace/model.js` describes the cottage exterior and its porch fittings. The studio credit and eye opening live in `opening.js`.
`interrogation.js` renders the table and projects the two pill controls from their tray positions.
Saved views of the same room support browsers without WebGL. Reduced motion goes directly to the choice under steady light.

`countryside.js` builds
the terrain, olive groves, terraces and ridges. The moon, cloud cover and passing gusts share a night clock
in `night.js`. It keeps time while the catalog is open and across reloads in the same tab. Reduced motion
holds a still moonlit view.

The mailbox faces visitors from the left verge of the footpath. The walk curves past it and ends on the patio. The mailbox opens
Socials with GitHub and LinkedIn. Each profile asks for confirmation
before leaving. A ground-set light picks out the mailbox at night. The IE Forge globe is
kept in the showroom, where it can be spun and inspected.
The Olivio runner fills the aisle from the gate to the front steps. Crossing the patio
gate pauses the walk for a 3.55-second shot that follows Oli to the hatch, then returns
to the walking view. Once playback starts, the tab remembers it across return walks,
room changes and reloads. Restoring a saved position bypasses the trigger. Reduced motion keeps the walk uninterrupted.
The showroom can replay the performance on demand. The filmed walk uses portrait and
landscape recordings of the same camera movement.
The front door uses the same hinged planks and working brass lever as the courtyard door in the showroom.
The outdoor route and item positions live in `assets/palace/garden-path.js`. The object buttons are
projected onto their models and can also be activated by touch or keyboard.

The walk continues from the runner to the cottage threshold at `(0.018, 0.185, 3.933)`.
The brass handle turns and the front door swings inward as the visitor climbs the steps.
The entrance hall shares the cottage’s cedar beams, limestone and patterned tiles.
Its floor plan and camera path live in `assets/palace/interior.js`. The touch and filmed walks follow that path in either direction.

The tablet beside the inner door becomes available within reach.
The distant Index is printed onto the model’s glass with `tablet-index.webp`,
captured from the banner-free Index at a 520 × 679 viewport. The same print
is present in the walk films. When focused, the glass displays the actual
`/catalog/contents/` document in `wall-tablet.js`.
Touch or click its glass to zoom in, or focus the tablet button and press Enter.
The blue capsule expands the focused screen into the full Catalog with its banner.
The red capsule on the Catalog Index retraces that zoom to the focused tablet.
Choosing Projects or Skills steps back and turns the door’s painted staves,
metalwork and nameplate. Escape or the close button steps back without choosing.
Approach the selected doorway to open its two leaves and enter the room.
Retrace the walk to choose again or return outside. The blue pill in the hall
opens the full Catalog Index.

Projects follows the aisle beside a long conference table and turns toward hand-drawn
project boards. Skills passes a robot service lift and electronics bench on the
way to a garage shutter. Each destination has its own eye-height curve and scroll-driven
sight lines in `assets/palace/house-rooms.js`. The live scene and the portrait and
landscape film fallbacks share the same hall, door poses and optically aligned tablet.
Returning from the catalog restores the walk. The 3D renderer sleeps while the
catalog is open or the page is hidden.

## Item showroom

Open `/showroom/` from the local server to review palace objects in isolation.
The Door studies group contains a latched plank door, a glazed double doorway and folding garden shutters.
Each model in `showroom/doors.js` exposes one reversible opening pose. Playback, scrubbing and the saved
views all use that pose. Switching between door studies keeps the angle and opening for comparison.
The collection picker, camera presets, turntable and zoom work from the registry
in `assets/palace/items/index.js`. An entry supplies its id, name, room and a model factory
returning a fresh Three.js object. The review camera fits the model automatically.
A description and named palette are optional. The showroom includes placed items and
models awaiting a location. Open `/showroom/#forge` for the globe or `/showroom/#olivio` for the rug. Place future room items with
`buildItem(entry, material)` from the registry. Registered items automatically gain a steady warm outline when the visitor is
within 3.55 scene units of their nearest surface bounds. Walls occlude the outline.
The same reach check gates inspection and accessible controls. A placed item can supply
a world-space `reachMark` for its interaction volume. The showroom measures distance
using its orbit zoom, and the filmed walks include the same outline at the corresponding frames.

On desktop, holding the pointer on a visible, reachable item for 380 ms starts a
440 ms progress ring. Leaving the item cancels it. When full, the camera turns
toward the center of the item as the scene cursor glides to the center of the
canvas. The next mouse movement turns the view from that heading. Clicks inspect
or walk at the visible cursor. Leaving the scene restores the system pointer.
Desktop mouse-look uses the same angular sensitivity before and after the cursor
recenters. You can look up to the ceiling or down to the ground and reverse
immediately at either end.

A desktop click moves closer from the current viewpoint and unfolds the item's
menu at the same rate. An item can supply an `inspectionPitch` in degrees above the horizontal.
The rug uses 72° to show the full runner and its gate-facing logo alongside the menu.
The close button or an outside click immediately restores
the starting viewpoint. On that first frame, the paper appears beside the item
at its size from that distance and wipes shut over 160 milliseconds. The scene
is already interactive during the wipe. Reduced motion skips it.
An entry can supply `menu.description` and `menu.links`; the default menu uses
the item's description. The mailbox uses the postcard appearance and confirms
before following a profile link. A model can optionally implement
`setInspection(progress)` to animate a moving part with the camera. For a hand-spun part, implement
`beginSpin()`, `spinBy(deltaX, elapsedMs)` and `endSpin(idleMs)` on the model.
Both views call `advance(time, animate)` for animated items. Reduced motion
disables automatic spin while preserving direct manipulation.

The four angle thumbnails are rendered from the current model. An optional
`sheet` in `./previews/` provides the same four square views in one horizontal
strip when WebGL is unavailable. The order matches the four camera presets. An item can supply its own `views` for material details or overhead views.

With esbuild on PATH, `python3 tools/showroom.py` exports the self-contained HTML
to Downloads. An output path and `--esbuild` executable can also be supplied. Use `--item olivio` to open the export on the rug.
