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
  `NODE_OPTIONS=--experimental-websocket node tools/cards.mjs jammin` (no name does all of them).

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

GitHub Pages serves the files on `main` directly. After editing the palace, the shared masthead, or their styles, run `python3 tools/build_palace.py --esbuild /path/to/esbuild` with esbuild 0.28.2, then serve the checkout. The command packages the modules in `assets/palace/packed/`, versions the shared files, updates the scripts in `index.html` and `meridian/index.html`, and regenerates the 42 project pages. Commit those files together. Use `--check` to check for stale files without writing. The standalone preview still builds directly from source.

The fourteen lights in the initial HTML cover cold starts. The opening waits briefly for the lettering, the blue pill prepares the catalog frame and the red pill waits for the first drawn room. With reduced motion, the lights cover the first frame until the destination is ready. Direct project links skip the 3D download. The fallback link at `/catalog/?plain` opens the catalog without the immersive shell.

The packager keeps the previous set of scripts alongside the current one for browsers with cached HTML. Include `assets/palace/packed/bundles.json` in the same commit as the generated files. Each build counts the one before it as the previous set, so before building a second time, undo the first: `git checkout -- assets/palace/packed && git clean -f assets/palace/packed`. Otherwise the scripts that are live right now drop out.

Before publishing, run the tests below and `node tools/loading-check.cjs http://127.0.0.1:8000/` to exercise late fonts, recovery links and navigation without WebGL. After publishing, check the deployed commit in Pages, try both pills at `/#replay-intro`, and verify a direct project, the catalog and the teaching pages. If the root or both routes are unavailable, restore the previous working tree in a new commit on top of the release.

### Using the site

Serve the checkout with `python3 -m http.server 8000 --bind 127.0.0.1`. The opening credit and pill choice run on the first visit. Blue spells the name in pixels, then reveals the catalog with the same animated logo. Red opens into sparks, then the visitor wakes by the fire. Use `#replay-intro` to see the choice again. A regular refresh keeps the current experience.

The sitting room opens onto the moonlit village. The rotary phone holds social links, the cup holds milestones and the pinboard opens current projects. Look on the bookshelves for the pocket console and by the door for the sports shelf. The gramophone follows Spotify when connected. Turn around to use the green doors, or choose **Map → Room → Outside**. Both routes lead to the original lane, open-air cinema, garage, citrus garden, library and sea lookout.

- **Computer** — Drag to look. Click the ground to walk, use WASD, or hold Shift while moving to run. Scroll forward and back to walk, or sideways to turn. Arrow keys move and turn, Page Up and Page Down tilt, Space levels the horizon, and R turns around. When the walk has focus, Enter activates a reachable object in the center of the view.
- **Phone** — Swipe to look. The view goes where the finger goes: right to look right, up to look up. Tap to walk or steer with the left thumbstick while swiping with the other thumb. Tap the stick to level the view. On supported phones, the phone icon lets you opt into motion controls. A swipe can still adjust your bearing.
- **Both** — Select a distant exhibit to walk over, then select it again when it glows. A paper plane leads the way. Looking around during a walk releases automatic steering. Moving manually takes over completely. Press Escape or the × to stop a walk. The curved arrow by the compass turns you around.
- **Map** or **M** — Choose an object in **Room**, a destination in **Village**, or one of the nine **Objects** stamps. **Guide** or **?** explains the controls and lets you adjust look speed.

The sound button enables the night ambience. The drum machine and waveform generator have separate play controls and stop when you walk away. Try scattering the chess pieces, watering the sunflower, clicking the fountain, turning the sketchbook pages or spinning the globe. The cat under the window wakes when you get close. A visit to the rug triggers Oli once per tab when motion is enabled. The oil on the garage floor has lights moving in it, and it's the way into [Ship by Dawn](#ship-by-dawn). The stone table by the cinema has a small town on it, half in daylight and half in moonlight. That’s [Meridian](#meridian), a card game.

The catalog pill remembers the visitor’s position. Cinema posters open the project pages and the tools open their corresponding skills. Browsers without WebGL 2 have seven still views, the room cards, the grounds map and the catalog switch.

### Everybody else

Whoever is in the sitting room or out in the village sees everybody else who's there right now. They walk where they walk, live, each in a coat and a hat of their own and with a lantern in their hand. There are no names and there's nothing to type.

- **Finding them** — A small lantern next to the compass says how many others are here. It's gone when nobody is. On the map each of them is a light in the colour of their lantern, on **Village** as well as on **Room**, and it moves along.
- **Saying hello** — Click or tap on somebody, press the small lantern, or press L. You hold up your lantern, the others see you do it and wave, and theirs lights up the sign on your screen. With the sound on there's a small bell, from the side they're on.
- **Who isn't there** — Somebody in [Ship by Dawn](#ship-by-dawn) is gone for as long as they play. The first two who play [Meridian](#meridian) sit on the stools by the stone table, and nobody sees the others who do. Somebody who looks at another tab stands there with their lantern turned down, and leaves after three minutes. Whoever goes to the catalog leaves after a few seconds.
- **What's known about them** — A place, a direction, a look, and a random word so that the same window can come back. The server passes that on and forgets it when they leave. The address somebody comes from is only used to count its lines, for as long as they're open. The browser keeps the number of your look as `palace.look` in its local storage.
- **The server** — `tools/rooms/village.mjs`, in the same small server that hands out the codes for [two phones](#two-phones), at `/village`. It says there what goes back and forth. `tools/rooms/socket.mjs` is the WebSocket for it, written out because Node 20 has none. Forty people see each other, and whoever comes after that starts another village. Without the server the village is as quiet as it used to be, and the page tries again now and then.
- **Files** — `company/company.js` ties it to the village. `line.js` says where you are, ten times a second and only when that's changed. `folk.js` knows where the others are, a fifth of a second late, so that an uneven line doesn't show. `gait.js` moves their arms and legs, `figure.js` is what they're made of, `looks.js` what they can wear, `crowd.js` draws all of them at once, and `sign.js` is the small lantern.
- **Trying it** — Run `node tools/rooms/server.mjs`, serve the site as usual, and open it in two windows.
- **Checks** — `tools/village.test.mjs` and `tools/company.test.mjs` run with the other tests. `node tools/company-check.cjs http://localhost:8000/` has several people on computers and a phone look for each other, walk, say hello, sit down, disappear into a game and lose their connection. It brings a server of its own. `WEBKIT=1` does it in Safari's engine, and `ONLY=walk,games` runs some parts of it.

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

### Meridian

The card game on the stone table by the cinema. The town in the middle of it is cut by a line: it's always day on one side and always night on the other. Day and Night have three projects each. Destroy the other side's three and your time of day takes everything. Walk up to the table and press it, or choose **Meridian** on the map. `/?play=meridian` leads straight there. Leaving, or going back in the browser, returns to the same spot, and a match that isn't over waits there.

The rules follow Radlands, by Daniel Piechnick and Roxley Games, and so do the numbers: how many there are of each card, what they cost, and what they do when they're discarded. Camps are projects here, people are characters, punks are anomalies (one letter of the name at the top of the site, each in another project's lettering), a raid is a cheer, water is light and the water silo is a lantern. Two rules are different: you choose your three projects out of seven, and on your turn your cards in play can change places for free, as often as you like. In Radlands an event does the second one, so that event, High Noon, now only makes all their cards count as front cards. The last page of **The rules** credits the game. Nothing in it links to the projects or talks about them. They're places in a town.

- **Playing** — **Learn to play** is a short match with a script that uses everything once. Against the computer there's Easy, Fair and Hard. Two people can play [on two phones](#two-phones), or share one screen, and then the hands stay face down until the right one is looking. Whatever is bright can be used now. Point at a card, whichever one and whenever, and it opens with everything about it in whole sentences. Press it and it stays open, with a button for what you can do with it now. If it isn't your turn, the computer waits until you've finished reading. On a phone you press it or keep a finger on it, and in your hand that finger can slide on to the next card, or pull one up and play it. To play a card, press a place for it, or drag it there. A card in play is dragged the same way, or open it and press the four arrows in its corner. A card in your hand has a white card with a sign in its other corner: press that to discard it for what the sign says. On a keyboard, Tab goes everywhere, 1 to 9 pick a card in your hand, D draws, L is the lantern, Z takes a move back, H gives a hint, E ends the turn and Escape puts a card down.
- **What it remembers** — Which rivals you've beaten, the letters you've met, the pace, the sound, and the match you walked out of, under `meridian` in the browser's local storage. Nothing is sent anywhere, unless you play on two phones.
- **Loading** — The game is a separate script, fetched when a visitor comes within 11 metres of the table or takes a seat. `card-game.js` handles that. On a slow connection the title opens without its town, and pictures come in as they arrive. The next match is dealt while the title is showing, so the cards in it are fetched first. If the script doesn't load or the game stops working, the visitor gets up again with a note. The game itself is an ordinary page without WebGL. The way to it is in the village, so the still views leave it out, but `/meridian/` has it without the village.
- **The table outside** — `stone-table.js`, with the town from `little-town.js`. The town follows the same few rules as the picture behind the title, so the same houses stand in the same places. `sign()` in `meridian/table.js` says where the picture's tower, sun and moon are in a window of any size, and the camera sits down exactly there. One turns into the other.
- **Rules** — `meridian/cards.js` is every card. `meridian/rules.js` runs a match from a seed without drawing anything: `legal(S)` lists what can be done, `act(S, move)` does it, and `S.log` says what happened. A move is a small plain object, so it can just as well come from somebody on another phone. `meridian/bot.js` is the computer. It never looks at your hand.
- **Signs** — `meridian/signs.js` has a drawing for everything a card can do. What a card shows is its `face`: signs, and hardly a word, like `{destroy} yours {>} {draw}`. It only says what the rules don't, so a hit without a word goes to a front card. `text` next to it is the same in a whole sentence, for a screen reader, and for whoever points at the card or presses it. `corners()` and `facts()` in `words.js` add what the numbers in its corners mean and how the card is doing right now. The tests hold a face to four words and don't let it say what its sign says already. Where even those don't fit, `fit()` in `card.js` leaves only the signs. **The rules** list every sign, and there `spell()` finds the words in a sentence that have one.
- **On screen** — `meridian/card.js` is what a card looks like: whole, in a hand, on the table, and in the sky. They're all printed on the same stock, light by day and dark by night, and the window says what a card is: an arch for a project, a square for a character and a circle for an event. An anomaly is a letter from edge to edge. How a card is doing shows in the card and not in a word on it: a damaged one has lost its top right corner, whatever kind it is, one that has acted is pale, and a destroyed project leaves its hollow in the table. `board.js` moves them, `play.js` knows whose decision it is and what a press means, and `acts.js` plays out what the rules wrote down. `reader.js` is a card that's open. There are two, one for the card you've pressed and one for whatever you point at in the meantime. `table.js` says where everything lies, once for a wide window and once for an upright one, and the tests check that nothing ever covers anything else. `words.js` is everything the table says, `front.js` the title and the pages, `place.js` the town and the line, `beams.js` the light and the weather, and `style.js` all the CSS.
- **The illustrated deck** — `meridian/press/plates.js` maps the 34 projects, 26 characters, ten events, the Parade and the 14 letters to original SVG prints in both hours. The table, the book, the draft and the result all use the same plates. `inks.js` supplies eight pairs of inks. `binding.js` draws the shared back and the hour stamps. `finish.js` styles the card stock, the trim and the picture windows, and draws the rim of a letter on to the edges of its card, because its print is square and the card isn't. The town and the table still use the panoramas in `meridian/art`, painted by the small path tracer in `tools/meridian-art`. The other pictures in there are the cards from before this deck, and nothing shows them any more.
- **Performances** — `acts.js` cues the face that is on the table. `press/performance.js` plays just the moving layers of that illustration, then returns to the cached print. `press/traits.js` handles the extra gestures when a character arrives or lends a power. Automatic motion respects the viewer’s motion setting. The deck viewer also lets a reader explicitly replay any line.
- **A new card** — Add its rules to `meridian/cards.js`. Pick an ink pair in `press/inks.js` and put a drawing and motion tracks in the matching plate module. `brush.js` makes the shapes and names the groups that move. Keep the main subject in the middle of the 400-unit square so it reads on narrow tables. If you add a second activated power, give it an `alternate` track. The tests expect the numbers of Radlands, so take another card out, or change the counts there on purpose. Then let the computer learn what it's worth.
- **Offline edition** — `python3 -B tools/meridian_deck.py --esbuild /path/to/esbuild` writes `Meridian - The Illustrated Deck.html` in Downloads. The play icon by the card number performs the whole deck. In Read, each curved arrow replays one line. All cards lets you search, filter and print the current selection as A4 sheets with mirrored backs. Use actual size and double-sided printing on the long edge. The sheets contain one copy of each selected design. The game itself uses the copy counts in `cards.js`.
- **Press checks** — `node --test tools/meridian-press.test.mjs` checks every illustration and motion track against the card list. `node tools/meridian-deck/check.cjs "/path/to/the exported deck.html"` checks both hours, the reader, offline play and compact layouts. Set `WEBKIT=1` for the WebKit pass. With the site served locally, `node tools/meridian-deck/powers.cjs http://localhost:8000/` checks the 196 cues on the actual board.
- **Motion preview** — `node tools/meridian-deck/film.cjs http://localhost:8000/ motion.mp4` renders nine of the actual cards three at a time. It needs ffmpeg with libx264. Choose a new file name to keep an earlier render.
- **Balance** — `node tools/meridian-bot.mjs balance 3000` has the computer play itself and says how often each card is on the winning side. `rivals 300` compares the three rivals. After changing a card, `learn 3000` plays again and writes what the cards are worth to `meridian/wits.js`.
- **Checks** — `tools/meridian.test.mjs` runs with the other tests. `node tools/meridian-check.cjs http://localhost:8000/` walks to the table, sits down, moves cards around, plays with a real mouse, keyboard and thumb in windows of all shapes, reads cards of every kind wherever they turn up, looks for anything that sticks out of a card, leaves in the middle of a match and carries on. It accepts an exported HTML path as well, and `WEBKIT=1` plays it in Safari's engine.

#### Two phones

**Two players** asks for a code. Whoever opens the table gets one, four letters out of the ten in the name at the top of the site. The other one goes to `anthonyfeghaly.com/meridian` and types it in, scans the picture under it, or just presses the link they were sent. Both choose their projects at the same time and then play, each on a phone or a computer of their own. On your own screen you're always Day, and the other one is Night. Afterwards **Play again** deals another match, and whoever didn't begin the last one begins this one.

- **The rooms** — `tools/rooms/server.mjs` is a small server that hands out the codes and passes on what each of the two does. It knows nothing about the game, needs nothing but Node 20, and keeps everything in memory. A room holds the code, a random number and the list of moves, and no names. An hour after the last move it's gone. If the server is started again in the middle of a match, the phones open the room again as it was.
- **Where it runs** — On Railway, in Amsterdam, as the service **meridian-rooms** in a project called **meridian**. It takes about 40 MB, and it's always on, so a code works at once. [Everybody else](#everybody-else) in the village comes from there too. `out` in `meridian/where.js` is its address. Without one, **Two players** goes straight to sharing a screen. To send a new version there, run `railway link` in `tools/rooms`, choose the service, and then `railway up . --path-as-root`. On this computer the page looks for it on port 8790: run `node tools/rooms/server.mjs`, serve the site as usual, and open `http://localhost:8000/meridian/` in two windows. They can even belong to the same browser. `?rooms=1234` picks another port.
- **The match** — Only the moves go back and forth. `meridian/duel.js` works out the whole match on each phone from the number and the list of moves, turned around for whoever sits on the other side. With every move goes a short sum of where the match stands, so the two notice if they ever disagree. `edition` is made from the cards, so somebody with an older page is asked to reload it. This also means that each phone knows the other hand, and somebody who opens the developer tools could look at it.
- **The line** — `meridian/wire.js` asks the rooms for news with a question that stays open for 20 seconds, which works on any network. It keeps what you did until it has arrived. `meridian/seat.js` remembers where you're sitting for an hour, so you can close the page or start it again. Only leaving the table, or sitting down at another one, gives your seat away. An old link doesn't. `meridian/pair.js` puts it all on the screen, and says so when the other one is away or has left. Then the computer can finish the match for them.
- **The page of its own** — `/meridian/index.html` starts `meridian/page.js`, which is the game without the village. `meridian/meet.js` has the pages where two people find each other, and `meridian/qr.js` draws the code to scan. `card.jpg` is what a shared link shows: the title at 1200 × 630, without its buttons.
- **Checks** — `tools/rooms.test.mjs`, `tools/duel.test.mjs`, `tools/seat.test.mjs` and `tools/qr.test.mjs` run with the other tests. `node tools/meridian-two-check.cjs http://localhost:8000/` has two people play whole matches on a computer and a phone, starts their pages again, takes away their connection, restarts the rooms, opens a second window and leaves in every way there is. It brings rooms of its own. `WEBKIT=1` does it in Safari's engine, and `ONLY=lost,away` runs some parts of it.

### A game somewhere else

Add it to `games` in `grounds-layout.js`, with the place it belongs to and the spot people play from. `games` in `world.js` says how to get into each game and out again, and `begin()`, `comeBack()` and `endGame()` do it. `play()` in `entrance.js` gives a game the whole screen, its address and its own step in the history. A `.plan-game` button with its `data-game` in `index.html` puts it on the map.

### Maintaining the walk

- `assets/palace/cottage.js` assembles the sitting room. Edit `items/sitting-room.js` for object models and text, `cottage-items.js` for placement, `cottage-plan.js` for collisions and arrival points, and `cottage-map.js` for the matching map. `threshold.js` shows the destination through the hinged doors.
- `assets/palace/grounds-layout.js` defines destinations, display slots and the walkable floor. `postage.js` holds the object stamps and their arrival poses. `walk-floor.js` plans routes on paving and handles free movement on the wider grounds. The picker, controls, phone motion and on-screen controls feed the same camera in `click-walk.js`.
- Run `node --test tools/*.test.mjs` to check routes, collision handling, controls and catalog coverage. With `playwright-core`, run `node tools/navigation-check.cjs http://localhost:8000/` to exercise real mouse, keyboard and simultaneous touch inputs. Use `node tools/intro-check.cjs http://localhost:8000/` for the logo, both pills, object cards and both doors. Set `WEBKIT=1` for the WebKit intro test. Both scripts accept an exported HTML path for offline checks.
- Every script that needs a browser starts the newest Chrome for Testing that Playwright keeps, never your everyday Chrome. `npx playwright install chromium` gets one, and `CHROME` can name another. New scripts take it from `tools/browser.cjs`.
- `countryside.js` assembles the landscape, cottage and patio. `grounds.js` assembles the venues and exhibits. Shared geometry, material and lighting helpers live in `village-kit.js`. `film.js` handles ambient occlusion, glow and color. The soundscape and instruments synthesize audio locally.
- The cinema reads the live project list. After changing share artwork, run `python3 tools/grounds_prints.py` with Pillow to refresh the poster texture. The garage reads the skill names and anchors from `/catalog/skills/`.
- Serve the site locally, then run `node tools/bake-grounds.cjs http://localhost:8000` to refresh static views. This needs `playwright-core`. The optional `node tools/night-walk.cjs http://localhost:8000 ~/Downloads/mental-palace-night-walk.mp4` renders the tour from the same scene using FFmpeg.
- Run `python3 tools/play.py --check` to verify the generated project pages. Run `python3 tools/entrance.py --esbuild /path/to/esbuild` to write the self-contained preview to Downloads. Only the exported preview includes the right-click location picker and **Shift + I** to replay the opening.
- `node tools/wordmark.cjs http://localhost:8000/` exports the settled logo as SVG and PNG in Downloads with Playwright and `pdftocairo`. Use `node tools/intro-film.cjs http://localhost:8000/ ~/Downloads/mental-palace-intro.mp4` to record both choices with FFmpeg.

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
