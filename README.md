# anthonyfeghaly.com (GitHub Pages)

`index.html` is the front page: the name (fourteen letters, each in one project's brand) and a wall of small live toys,
one per project (42), in eight categories: Products, AI, Teaching, Design, Sound and Hardware first, then Just for fun
and Games, because Anthony wants the serious work seen before anything that looks like a game. The wall uses plain HTML, CSS and JavaScript in `assets/home.css`, `assets/home.js`, `assets/more.js`, `assets/titles.js`, `assets/stories.js`,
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

`catalog/index.html` is the patio. The introduction leads into the social stickers, then Olivio Labs, then the section index. The stickers and featured project use `assets/catalog/catalog.css` and `catalog.js`. Switching to Immersive at the top opens the sitting room.

- **Site navigation.** The opening credit and the catalog share one fourteen-letter logo. Its last frame stays still. The letters have no links. Use Landing, Index or the experience switch to navigate.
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

### Preparing a release

GitHub Pages serves the files on `main` directly. After editing the palace, the shared masthead, or their styles, run `python3 tools/build_palace.py --esbuild /path/to/esbuild` with esbuild 0.28.2, then serve the checkout. The command packages the modules in `assets/palace/packed/`, versions the shared files, updates the script in `index.html` and regenerates the 42 project pages. Commit those files together. Use `--check` to check for stale files without writing. The standalone preview still builds directly from source.

The fourteen lights in the initial HTML cover cold starts. The opening waits briefly for the lettering, the blue pill prepares the catalog frame and the red pill waits for the first drawn room. With reduced motion, the lights cover the first frame until the destination is ready. Direct project links skip the 3D download. The fallback link at `/catalog/?plain` opens the catalog without the immersive shell.

The packager keeps the previous set of scripts alongside the current one for browsers with cached HTML. Include `assets/palace/packed/bundles.json` in the same commit as the generated files. Each build counts the one before it as the previous set, so before building a second time, undo the first: `git checkout -- assets/palace/packed && git clean -f assets/palace/packed`. Otherwise the scripts that are live right now drop out.

Before publishing, run the tests below and `node tools/loading-check.cjs http://127.0.0.1:8000/` to exercise late fonts, recovery links and navigation without WebGL. After publishing, check the deployed commit in Pages, try both pills at `/#replay-intro`, and verify a direct project, the catalog and the teaching pages. If the root or both routes are unavailable, restore the previous working tree in a new commit on top of the release.

### Using the site

Serve the checkout with `python3 -m http.server 8000 --bind 127.0.0.1`. The opening credit and pill choice run on the first visit. Blue spells the name in pixels, then reveals the catalog with the same animated logo. Red opens into sparks, then the visitor wakes by the fire. Use `#replay-intro` to see the choice again. A regular refresh keeps the current experience.

The sitting room opens onto the moonlit village. The rotary phone holds social links, the cup holds milestones and the pinboard opens current projects. Look on the bookshelves for the pocket console and by the door for the sports shelf. The gramophone follows Spotify when connected. Turn around to use the green doors, or choose **Map → Room → Outside**. Both routes lead to the original lane, open-air cinema, garage, citrus garden, library and sea lookout.

- **Computer** — Drag to look. Click the ground to walk, use WASD, or hold Shift while moving to run. Scroll forward and back to walk, or sideways to turn. Arrow keys move and turn, Page Up and Page Down tilt, Space levels the horizon, and R turns around. When the walk has focus, Enter activates a reachable object in the center of the view.
- **Phone** — Swipe to look. Tap to walk or steer with the left thumbstick while swiping with the other thumb. Tap the stick to level the view. On supported phones, the phone icon lets you opt into motion controls. A swipe can still adjust your bearing.
- **Both** — Select a distant exhibit to walk over, then select it again when it glows. A paper plane leads the way. Looking around during a walk releases automatic steering. Moving manually takes over completely. Press Escape or the × to stop a walk. The curved arrow by the compass turns you around.
- **Map** or **M** — Choose an object in **Room**, a destination in **Village**, or one of the nine **Objects** stamps. **Guide** or **?** explains the controls and lets you adjust look speed.

The sound button enables the night ambience. The drum machine and waveform generator have separate play controls and stop when you walk away. Try scattering the chess pieces, watering the sunflower, clicking the fountain, turning the sketchbook pages or spinning the globe. The cat under the window wakes when you get close. A visit to the rug triggers Oli once per tab when motion is enabled. The oil on the garage floor has lights moving in it, and it's the way into [Ship by Dawn](#ship-by-dawn).

The catalog pill remembers the visitor’s position. Cinema posters open the project pages and the tools open their corresponding skills. Browsers without WebGL 2 have seven still views, the room cards, the grounds map and the catalog switch.

### The gramophone

The normal HTML is self-contained and keeps the record still when disconnected. No keys, song names or listening history are bundled. The player displays the current title, artist and a link to the track. Closing the room stops the checks. The room sound button controls synthesized ambience only.

- **Mac preview** — Place `tools/spotify-preview.command` beside `mental-palace-entrance.html` in Downloads. Open the launcher with Spotify running on this Mac. macOS may ask for permission to read Spotify. The launcher serves the preview on a random loopback port using Python 3. Closing its Terminal window stops it.
- **Optional website connection** — The site is static. Run `tools/spotify-relay.mjs` separately on a private host with Node 20 or newer. Register `http://127.0.0.1:8768/callback` for the [Spotify app](https://developer.spotify.com/dashboard) and set `SPOTIFY_CLIENT_ID` in the environment. Run `node tools/spotify-relay.mjs connect` and open the printed link as the owner. For a remote server, forward the callback port over SSH. The [PKCE flow](https://developer.spotify.com/documentation/web-api/tutorials/code-pkce-flow) asks for `user-read-currently-playing`. The grant lives in `~/.config/anthony-playing/grant.json`, outside the checkout. Run `connect` again if it expires.
- **Going live** — With the same system user, `node tools/spotify-relay.mjs serve` listens on `127.0.0.1:8769`. Only expose `GET /now-playing` through HTTPS when current listening is meant to be public. Put the full HTTPS address in the `palace-now-playing` meta tag in `index.html` and regenerate project pages with `python3 tools/play.py`. The endpoint returns only the [current track](https://developer.spotify.com/documentation/web-api/reference/get-the-users-currently-playing-track) fields the gramophone needs. Pauses, podcasts and local files yield `{"playing":false}`. A disconnection returns 503. Leave the meta tag empty to disable website requests.

### Ship by Dawn

The game under the Skills Garage. Somebody spilled oil on the floor, and there's a village at the bottom of it. The visitor falls in and plays a night shift in the same village, seen from above: the bugs have gone for the lights, and everything on hand to stop them is one of the 42 skills. Walk into the puddle and keep going, click it, or choose **Ship by Dawn** on the map. `/?play=dawn` leads straight there. Leaving, or going back in the browser, returns to the same spot in the garage.

An hour of the night lasts 50 seconds. It runs from 9 PM to 6 AM and ends with The Deadline. Sixteen of the skills are tools, with five levels, and the other 26 make them better, with three. A skill at its top level is ready to ship a real project, a different one for each of the 42, and changes into it. Two skills at the top that built something together can ship that too, and both keep what they had. Every release makes the bugs a little tougher. Winning once opens Crunch, a harder night. The skills, projects and numbers are the real ones from `/catalog/skills/` and the project pages. The bugs are made up.

- **Controls** — Move with WASD, the arrow keys, a held mouse button, a thumb anywhere on the screen or a gamepad. The tools fire by themselves. Space, a right click, a second finger or the bolt button dashes. Stand next to a dark lamp to light it. Escape pauses and shows what each skill is going to ship, M turns the sound on or off, and 1 to 4 pick a card. The gamepad works the menus too.
- **Cards** — Something new is on black, with a red seal and an empty slot for it. A level up is on bright paper, with one more match burning. A project that is ready to ship is gold with its own picture, and it shows both skills when it takes two.
- **What it remembers** — Nights, wins, projects shipped, the last starting tool and the hints that did their job, under `shipByDawn` in the browser's local storage. Nothing is sent anywhere.
- **Loading** — The game is a separate script, fetched when a visitor comes within 11 metres of the puddle or asks to play. It sets itself up a few milliseconds at a time while they walk. `night-shift.js` handles that, takes the picture in the oil and puts the village back afterwards. If the script doesn't load or the game stops working, the visitor stays in the garage with a note. It needs WebGL 2, so the still views leave it out.
- **Rules** — `dawn/rules.js` is the rulebook: skills, bugs and hours. `dawn/projects.js` says what every skill ships, and `crews` there lists the skills that built a project together, with where that comes from. `dawn/night.js` runs a night in fixed steps from a seed without drawing anything, with the tools in `dawn/tools.js`, the shipped projects in `dawn/forms-tool.js` and `dawn/forms-know.js`, and the bugs in `dawn/bugs.js`. `dawn/stage.js` only draws what it finds there, and `dawn/forms-look.js` draws the shipped projects. `dawn/arena.js` is a floor plan of the village drawn by hand, with every wall, tree and lamp. After moving something outside, move it there too.
- **Sound** — `dawn/samples.js` works out every instrument and `dawn/score.js` plays them. The clock on the night follows the music.
- **Balance** — `node tools/dawn-bot.mjs nights 48 average` plays 48 nights without a screen and says how they ended. Try `novice` and `good` too, add `crunch` for the hard ones, and use `node tools/dawn-bot.mjs bench` to compare the tools, or `bench ships` to compare what all 42 skills ship. In `dawn/rules.js`, `rungs` sets how many sparks each level takes and `climb` how fast the bugs get tougher. Change them together: slower levels need softer bugs.
- **Checks** — `tools/dawn.test.mjs` runs with the other tests and compares the rulebook with the Skills page and the project pages. `node tools/dawn-check.cjs http://localhost:8000/` falls in, plays with real keys and thumbs, and climbs back out. It accepts an exported HTML path as well, and `WEBKIT=1` plays it in Safari's engine.
- **Another game somewhere else** — `play()` in `entrance.js` gives a game the whole screen and its own step in the history. `fall()`, `surface()` and `endShift()` in `world.js` are the way down and up.

### Maintaining the walk

- `assets/palace/cottage.js` assembles the sitting room. Edit `items/sitting-room.js` for object models and text, `cottage-items.js` for placement, `cottage-plan.js` for collisions and arrival points, and `cottage-map.js` for the matching map. `threshold.js` shows the destination through the hinged doors.
- `assets/palace/grounds-layout.js` defines destinations, display slots and the walkable floor. `postage.js` holds the object stamps and their arrival poses. `walk-floor.js` plans routes on paving and handles free movement on the wider grounds. The picker, controls, phone motion and on-screen controls feed the same camera in `click-walk.js`.
- Run `node --test tools/*.test.mjs` to check routes, collision handling, controls and catalog coverage. With Chrome and `playwright-core`, run `node tools/navigation-check.cjs http://localhost:8000/` to exercise real mouse, keyboard and simultaneous touch inputs. Use `node tools/intro-check.cjs http://localhost:8000/` for the logo, both pills, object cards and both doors. Set `WEBKIT=1` for the WebKit intro test. Both scripts accept an exported HTML path for offline checks.
- `countryside.js` assembles the landscape, cottage and patio. `grounds.js` assembles the venues and exhibits. Shared geometry, material and lighting helpers live in `village-kit.js`. `film.js` handles ambient occlusion, glow and color. The soundscape and instruments synthesize audio locally.
- The cinema reads the live project list. After changing share artwork, run `python3 tools/grounds_prints.py` with Pillow to refresh the poster texture. The garage reads the skill names and anchors from `/catalog/skills/`.
- Serve the site locally, then run `node tools/bake-grounds.cjs http://localhost:8000` to refresh static views. This needs `playwright-core` and Chrome (set `CHROME` to override the macOS default). The optional `node tools/night-walk.cjs http://localhost:8000 ~/Downloads/mental-palace-night-walk.mp4` renders the tour from the same scene using FFmpeg.
- Run `python3 tools/play.py --check` to verify the generated project pages. Run `python3 tools/entrance.py --esbuild /path/to/esbuild` to write the self-contained preview to Downloads. Only the exported preview includes the right-click location picker and **Shift + I** to replay the opening.
- `node tools/wordmark.cjs http://localhost:8000/` exports the settled logo as SVG and PNG in Downloads with Chrome, Playwright and `pdftocairo`. Use `node tools/intro-film.cjs http://localhost:8000/ ~/Downloads/mental-palace-intro.mp4` to record both choices with FFmpeg.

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
toward the center of the item. The pointer stays where the visitor left it,
and clicks inspect or walk to whatever is under it in the new view.
A drag takes control from the current heading. Moving the pointer alone leaves
the view steady. The pitch stops at 62° up and 66° down and reverses immediately.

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
