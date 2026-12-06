/* The story under each toy. home.js puts it into the page the first time a project is opened.
   Every date, number and quote comes from the project's own files and commits. Invented examples say so.

   S.<id> returns the blocks in order:
     bt(heading, paragraph, ...)      a heading on the left, what happened on the right
     band(thing, caption)             something real from the project, across the screen, in its tile's colours
     shot(caption, file, ...)         screenshots from assets/shots/
   and inside a band: log, code, big, chat, cols, svg, chart. */
window.STORIES = (() => {
const S = {}, SIZE = { forge: [1280, 462], harmonize: [1280, 440], home: [1120, 480], 'clones-1': [900, 1125], 'clones-2': [900, 1125], 'clones-3': [900, 1125] };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), each = (a, f) => a.map(f).join(''), range = n => [...Array(n).keys()];
const bt = (h, ...p) => `<section class="bt"><h3>${h}</h3><div>${each(p, q => `<p>${q}</p>`)}</div></section>`;
const band = (inner, cap, vars) => `<figure class="band"${vars ? ` style="${vars}"` : ''}>${inner}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
const shot = (cap, ...f) => `<figure class="shot x${f.length}">${each(f, n => { const [w, h] = SIZE[n] || [1280, 800]; return `<img src="/assets/shots/${n}.jpg" width="${w}" height="${h}" alt="${cap.replace(/"/g, '&quot;')}" decoding="async">`; })}<figcaption>${cap}</figcaption></figure>`;
const log = (rows, tw) => `<ol class="s-log"${tw ? ` style="--tw:${tw}"` : ''}>${each(rows, ([t, s]) => `<li><time>${t}</time><span>${s}</span></li>`)}</ol>`;
const code = s => `<pre class="s-code">${s}</pre>`;
const big = (...l) => each(l, s => `<p class="s-big">${s}</p>`);
const cols = (a, cw) => `<div class="s-cols" style="--cw:${cw || '220px'}">${each(a, ([h, b]) => `<div><h4>${h}</h4>${b}</div>`)}</div>`;
const svg = (vb, label, inner, css) => `<div class="s-svg"${css ? ` style="${css}"` : ''}><svg viewBox="${vb}" role="img" aria-label="${label}">${inner}</svg></div>`;
/* a chart whose drawing stretches to any screen while its words stay the same size. Points and labels are in percent, y up */
const line = (pts, o = '') => `<polyline fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" ${o} points="${pts.map(([x, y]) => `${+x.toFixed(2)},${+(100 - y).toFixed(2)}`).join(' ')}"/>`;
const at = (x, y, s, o = '') => `<span style="left:${x}%;top:${100 - y}%;${o}">${s}</span>`;
const chart = (label, inner, words, css) => `<div class="s-ch" role="img" aria-label="${label}"${css ? ` style="${css}"` : ''}><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>${words || ''}</div>`;
const rule = (y, o = '') => `<line x1="0" x2="100" y1="${100 - y}" y2="${100 - y}" stroke="currentColor" stroke-opacity=".3" ${o}/>`;
/* the same "random" numbers every time */
const dice = (n = 7) => () => (n = (n * 16807) % 2147483647) / 2147483647;

/* ================= products ================= */

S.olivio = () => {
  const g = (d, w = 4) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"/>`, f = d => `<path d="${d}" fill="currentColor"/>`;
  const plants = [
    ['Lead', 'Someone who asked', '#3f8a63', '<ellipse cx="0" cy="-9" rx="6" ry="8.5" transform="rotate(18 0 -9)" fill="currentColor"/>'],
    ['Trial', 'Came once, maybe twice', '#2e7d53', g('M0 -2 C0 -9 0 -15 0 -22', 3) + f('M0 -13 Q-11 -15 -14 -26 Q-3 -26 0 -13') + f('M0 -19 Q10 -22 13 -31 Q2 -30 0 -19')],
    ['New', 'Just joined', '#245c3b', g('M0 -2 C0 -14 0 -22 0 -32', 3) + f('M0 -12 Q-12 -14 -16 -27 Q-4 -26 0 -12') + f('M0 -19 Q12 -22 15 -34 Q3 -33 0 -19') + f('M0 -32 Q-5 -41 0 -48 Q5 -41 0 -32')],
    ['Community', 'Here to stay', '#6e8a10', g('M0 0 L0 -18', 3.5) + '<g fill="currentColor"><circle cx="-11" cy="-30" r="9.5"/><circle cx="11" cy="-30" r="9.5"/><circle cx="0" cy="-38" r="14"/></g>'],
    ['Wilting', 'Stopped coming', '#d24818', g('M0 -2 C0 -12 2 -20 10 -24', 3) + f('M10 -24 Q21 -22 24 -12 Q13 -14 10 -24') + f('M17 -6 Q23 -7 25 -2 Q19 -1 17 -6')],
    ['Fallen', 'Gone, for now', '#75756e', '<g transform="translate(0 -12)">' + f('M-13 5 Q-3 -4 13 0 Q3 10 -13 5') + f('M6 9 Q12 6 17 9 Q11 13 6 9') + '</g>']];
  const weeks = [1, 0, 3, 7, 31, 13, 4, 4, 2, 3, 10, 23, 16, 3, 5, 2];
  return bt('It started with a mood', 'The first design document doesn’t describe a dashboard. It describes <q>a Spanish boutique wellness center at 8am on a quiet Tuesday</q>.', 'One rule came out of that: nothing is ever alarm red, even when somebody is about to leave. The only red is the pimento in the logo.')
    + band(`<div class="s-cols s-mid" style="--cw:140px">${each(plants, ([n, w, c, d]) => `<div><svg viewBox="-30 -54 60 58" aria-hidden="true" style="color:${c}"><path d="M-26 2H26" stroke="#d9d9cf" stroke-width="1.5"/>${d}</svg><h4>${n}</h4><p>${w}</p></div>`)}</div>`, 'Members are plants. These are the drawings the app uses.')
    + bt('Oli writes. You send.', 'Oli is the olive who lives inside. The first thing it says is <q>Hi! I’m Oli 🫒 I live here, inside your Olivio.</q>', 'It reads the studio’s bookings, works out who needs a word and why, and writes it. It never sends anything. A person reads the message and presses the button.')
    + shot('“What would you like to grow?” You tell Oli, and it builds the campaign.', 'olivio-ask')
    + bt('Some weeks are louder than others', 'The first commit is from 20 May 2026. The new app was live on 29 June, Oli moved in in July, and by November Olivio could read four different booking platforms.', 'Every release gets a tag. From mid-August to the end of November there were 127.')
    + band(`<div class="s-bars" role="img" aria-label="Releases per week from 10 August to 29 November 2026: ${weeks.join(', ')}">${each(weeks, (n, i) => `<i style="--v:${n / 31}" title="${n} in the week of ${['10 Aug', '17 Aug', '24 Aug', '31 Aug', '7 Sep', '14 Sep', '21 Sep', '28 Sep', '5 Oct', '12 Oct', '19 Oct', '26 Oct', '2 Nov', '9 Nov', '16 Nov', '23 Nov'][i]}">${n > 9 ? `<b>${n}</b>` : ''}</i>`)}</div><p class="s-ends"><span>10 August</span><span>29 November</span></p>`, 'Releases per week. The tall one is the second week of September.')
    + shot('Campaigns that work are kept as recipes.', 'olivio-recipes') + shot('Every member, and which way they’re heading. These ones are made up.', 'olivio-members');
};

S.site = () => bt('Four headlines in one year', 'The front page kept changing because the company did. At some point in 2026, each of these was the first thing you read.')
  + band(`<ol class="s-heads">${each([['March', 'AI agents for your business. WhatsApp. Telegram. Slack. All of them.'], ['18 April', 'An AI employee, grown for your business.'], ['17 May', 'Your software shows data. Olivio decides.'], ['Since 27 June', 'The revenue engine for boutique gyms.']], ([d, h]) => `<li><time>${d}</time><p>${h}</p></li>`)}</ol>`)
  + bt('One day in July', 'On 15 July Kate made the background answer the cursor. She tried a hidden network, then liquid light, then an olive trail, then ripples of water. What stayed is a field of thin lines that turn like iron filings.', 'Then she made it faster, and quieter, and quieter again. These are her commits from that day, in order.')
  + band(`<ol class="s-set">${each(['The cursor reveals a hidden AI network beneath the page', 'Liquid Light…', 'Make the liquid light actually visible: an olive trail', 'Replace the muddy trail with water ripples', 'Compass field: hairlines align to the cursor like iron filings', '…needle physics, pimento tips, click waves', 'faster and duller', 'faster still, denser grid', 'near-instant response', 'instant and whisper-quiet', 'wider reach'], s => `<li>${s}</li>`)}</ol>`)
  + bt('A blog with its own desk', 'The blog is called Field Notes. On 17 May I built it an editor, so a post can be written without opening the code.');

S.house = () => bt('No form to fill in', 'Most property sites start with a form. This one starts with an empty box and a suggestion that keeps changing: a lion’s den, an inter-planetary pool.', 'When you run out of words it stops asking for them. It shows you two rooms and you pick one.')
  + shot('The real one, asking for your dream home.', 'home')
  + bt('It always says great', 'The chat was six lines, written in advance. Whatever you answer, it’s delighted.')
  + band(`<div class="s-chat">${each(['Hi! 👋 I’m here to help you find your perfect home.', 'Let’s start simple — how many bedrooms are you looking for?', 'Great! What location are you interested in?', 'Awesome. What’s your budget range?', 'Perfect! Do you prefer an apartment, house, or villa?', 'Got it. I think I have a few matches — let’s refine your style preferences next!'], s => `<p>${s}</p>`)}</div>`)
  + bt('What was real', 'The map, the filters and the mortgage calculator worked. The houses were samples. I started it with v0 on 21 October 2025 and stopped on the 28th.');

S.forge = () => {
  const r = dice(11), dots = n => { let s = ''; for (let i = 0; i < n; i++) { const a = i * 2.39996, d = n === 1 ? 0 : 41 * Math.sqrt((i + .5) / n); s += `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" r="${n === 1 ? 5 : n < 20 ? 4.2 : 3.1}" fill="${i === 0 ? '#FFB000' : r() > .84 ? '#fff' : '#47BFFF'}"/>`; } return s; };
  return bt('Three versions in three days', 'The first one, on 16 October 2026, was called IE Alumni Launchpad. Two days later I redid it, twice, between a design document at 13:51 and the last polish on the globe at 16:32.')
    + band(code('globe polish: face-on brass ring and stand,\nhover-to-fly, idle render loop'), 'One of those commits. The globe is made of 6,066 dots of land. Leave it alone and it turns 3.2 degrees a second.')
    + shot('The front page, with its map of cities.', 'forge')
    + bt('A city can grow', 'Every city begins as a Spark. With enough alumni and enough founders it becomes a Forge, and then an Arena. The list started with 46 countries.')
    + band(`<div class="s-cols s-mid" style="--cw:200px">${each([['Spark', 1], ['Forge', 17], ['Arena', 120]], ([n, k]) => `<div><svg viewBox="-50 -50 100 100" aria-hidden="true">${dots(k)}</svg><h4>${n}</h4></div>`)}</div>`)
    + bt('The ask is an hour', 'The site asks one thing of everybody who joins: <q>Give an hour back</q>.', 'When it suggests someone you should meet, the score behind the suggestion is plain arithmetic. There’s no AI in it.');
};

S.bondie = () => {
  const ev = [7, 10, 14, 21, 24, 28, 35, 37, 42, 49, 56], pts = []; let w = .5; for (let d = 1; d <= 60; d++) { w *= 1 - .006; if (ev.includes(d)) w += .06; pts.push([(d - 1) / 59 * 100, (w - .4) / .6 * 100, d, w]); } const hit = pts.find(p => p[3] >= .85), y = (.85 - .4) / .6 * 100;
  return bt('A friendship as a number', 'Every two people have a number between them that only the app can see. It fades by 0.6% a day. Every event you both go to adds 0.06.', 'When it reaches 0.85, the bond appears.')
    + band(chart('A line that fades a little every day and jumps at every shared event, until it crosses 0.85', rule(y, 'stroke-dasharray="5 5" stroke-opacity=".8"') + line(pts, 'style="color:#4db8ff"'), at(0, y, '0.85, the bond shows', 'transform:translateY(-150%)') + at(hit[0], y, `Day ${hit[2]}`, 'transform:translate(-118%,-190%);color:#4db8ff') + at(0, 0, 'Day 1', 'transform:translateY(40%)') + at(100, 0, 'Day 60', 'transform:translate(-100%,40%)')), 'Two invented students who keep turning up at the same things, run through the app’s real numbers. Each jump is an event.')
    + bt('48 people who don’t exist', 'To see if it worked I simulated a campus. Forty-eight students, each one social, academic, creative or a connector, go to Freshers Week, the Welcome Mixer and the Club Fair. One half of the screen shows the hidden network. The other half shows what the app would show.')
    + bt('Where it got to', 'There’s an iPhone app in Swift, and a web version that says <q>See your circle’s circle</q>. Both are prototypes on sample data, made between 5 and 20 October 2025.');
};

S.wrapped = () => {
  const r = dice(23), on = range(52).map(i => i === 31 || i === 32 || i === 33 ? 0 : r() > (i < 8 ? .45 : .2) ? 1 : 0);
  return bt('It arrives as a message', 'You open a link in WhatsApp and your own year starts playing. Eleven screens, with three quizzes in between.', 'One screen draws the year as weeks. A week you trained is filled in, and a week you didn’t is empty.')
    + band(`<div class="s-weeks" role="img" aria-label="Fifty-two squares, one per week, most of them filled in">${each(on, n => `<i${n ? ' class="on"' : ''}></i>`)}</div>`, 'An invented member. The real ones also got a nickname made from when and how they train, like Iron at Dawn, or Calma a Mediodía.')
    + bt('The olive is a chart', 'One quiz asks who you train with most. While people answered, an olive on the next screen filled up with the share who got it right. After an hour it was 35% full, because 35% were right.')
    + bt('From demo to send', 'The demo was ready on 23 October 2026. It went live on 28 November, and the first messages went out on 2 December at 20:00. We also made a 38-second film of the year where every dot is one visit.', 'There are no real names or numbers on this page. Those belong to the members.');
};

S.co = () => bt('Why', 'The landing page explained itself in two sentences.')
  + band(big('Moving abroad breaks people. We know because it broke us.'))
  + bt('The final background', 'On 14 January 2026 I spent the day on one moving background. At 14:32 I finished it. I finished it again at 15:40, at 17:48 and at 18:42.')
  + band(log([['11:35', 'Enhance particle background'], ['12:53', 'Arrange particles around cursor circle'], ['13:05', 'Form circles perfectly'], ['14:32', 'Final Visual Background'], ['15:40', 'Better bg'], ['17:48', 'Better bg v2'], ['17:54', 'Change gradient to green pink'], ['18:42', 'Better bg v3']]), 'Commits, in my own words and Lovable’s.')
  + shot('The landing page.', 'co')
  + bt('Where it stopped', 'The page promised <q>swipe. match. meet IRL.</q> and then <q>every university in europe. then everywhere isolation exists.</q>', 'Behind it there was a survey and, from 22 January, the first lines of a server. If you asked it how it was, it answered <q>Co-API Secretary is ready and listening</q>. That’s as far as it got.');

S.ecomute = () => {
  const T = [[5, 100, 15], [10, 90, 30], [15, 80, 45], [20, 70, 65], [25, 60, 80], [30, 50, 100], [35, 40, 120], [40, 30, 140], [8, 95, 24], [12, 85, 36], [18, 75, 55], [22, 65, 72], [28, 55, 92], [33, 45, 112], [3, 100, 9], [50, 20, 180]], X = k => k / 52 * 100, Y = m => m / 190 * 100, A = i => T.reduce((s, t) => s + t[i], 0) / 16, a = A(0), b = A(2), m = T.reduce((s, t) => s + (t[0] - a) * (t[2] - b), 0) / T.reduce((s, t) => s + (t[0] - a) ** 2, 0), fit = k => b + (k - a) * m;
  return bt('Sixteen trips', 'The model learned from sixteen bike trips that we made up. It looks at the distance and the battery and draws the best straight line it can.')
    + band(chart('Sixteen dots in an almost straight line, from 3 kilometres and 9 minutes to 50 kilometres and 180 minutes', rule(0, 'stroke-opacity=".6"') + line([[X(2), Y(fit(2))], [100, Y(fit(52))]], 'stroke-opacity=".45"'), each(T, ([k, b, m]) => `<span class="dot" title="${k} km, ${m} minutes, battery at ${b}%" style="left:${X(k)}%;top:${100 - Y(m)}%"></span>`) + at(X(50), Y(180), '50 km, 180 minutes', 'transform:translate(-100%,-190%)') + at(X(3), 0, '3 km, 9 minutes', 'transform:translateY(45%)')), 'All the data there was. Distance goes right, time goes up.')
    + bt('What a straight line doesn’t know', 'It doesn’t know that a ride can’t take less than no time. Ask ours for five kilometres with the battery at 20% and it answers minus 27 minutes.')
    + bt('Everything around it', 'The line is the small part. Around it there’s a server, a dashboard, a login and 53 tests. Five of us built it for IE’s Python course in March 2026.');
};

/* ================= AI ================= */

S.brain = () => {
  const M = { triumph: '#47e39b', grind: '#ffc266', calm: '#56e1f0', storm: '#a594ff', wonder: '#7db2ff' }, D = [['20 Jul', 'The Interference Era Ends', 'triumph'], ['21 Jul', 'Honest Zeros, Restless Nights', 'grind'], ['22 Jul', 'The Shipping Spree', 'triumph'], ['23 Jul', 'A Digestion Day', 'calm'], ['28 Jul', 'The Thesis Switches On', 'wonder'], ['30 Jul', 'Green Tests, Wrong Model', 'storm'], ['2 Aug', 'The Company Looked at Itself', 'wonder'], ['6 Aug', 'A Decision in a Fix’s Clothes', 'calm'], ['7 Aug', 'Three Nights Wrong', 'grind'], ['9 Aug', 'Correct But Unreached', 'wonder'], ['10 Aug', 'Two More Hands', 'wonder'], ['11 Aug', 'The Replies Come Home', 'triumph'], ['18 Aug', 'Decided First, Not Last', 'wonder'], ['19 Aug', 'A Bug I Had Seen Before', 'calm'], ['20 Aug', 'The Cleanup That Hid The Cause', 'grind'], ['21 Aug', 'Evidence About Evidence', 'storm'], ['22 Aug', 'Kill The Class, Not The Instance', 'triumph'], ['23 Aug', 'Two Answers, One Question', 'calm'], ['24 Aug', 'Both Sides Tested, The Seam Never', 'triumph'], ['25 Aug', 'Refusing To Round In Your Favour', 'calm'], ['27 Aug', 'A Pattern They Now Defend', 'wonder'], ['29 Aug', 'One Variable, One Language', 'triumph'], ['30 Aug', 'The Gate Was Classification', 'triumph']];
  return bt('It kept hours', 'At 22:00 it went quiet. At 3:30 in the morning it dreamed, at 3:45 it did the work I had left for it, and at 8:00 it told me what I needed to know.')
    + band(`<div class="s-day" role="img" aria-label="A day: quiet from 22:00 to 08:00, dream at 03:30, work at 03:45, brief at 08:00"><i style="left:0;width:33.33%"></i><i style="left:91.67%;width:8.33%"></i><span class="up" style="left:14.6%">3:30<br>dream</span><span style="left:15.6%">3:45<br>work</span><span class="up" style="left:33.33%">8:00<br>brief</span><span class="up r" style="left:91.67%">22:00<br>quiet</span></div>`)
    + bt('It made films about its days', 'After the dream it wrote a short film about what had happened. It wrote 23 and rendered 19. Each one opens with the same three words, A DREAM OF.', 'Before the first one existed, its journal said <q>My dream still has no pictures.</q>')
    + band(`<ol class="s-films">${each(D, ([d, t, m]) => `<li style="color:${M[m]}" title="${d}, ${m}">${t}</li>`)}</ol>`, `The titles it chose, from 20 July to 30 August 2026. The colour is the mood it gave the day: ${each(Object.entries(M), ([m, c], i) => `${i ? ', ' : ''}<b style="color:${c}">${m}</b>`)}.`)
    + bt('Five days', '130 commits, from 16 to 20 July. I called the stages Spine, Voice, Face, Hands and Subconscious. By the time I put it to sleep it had 445 memories and 45 dreams.');
};

S.council = () => bt('First they answer, then they fight', 'Every character answers your question alone. Then they read each other and argue, live, while you watch. At the end a chairman reads the whole fight and gives you one answer.', 'While they argue they share a notebook with two lists. One is what everybody agrees on. The other is what’s still disputed, with who is for and who is against.')
  + band(big('If the tone is ‘Silly’, the roles should have funny names and exaggerated personas. If the tone is ‘Serious’, the roles should be formal and rigorous.'), 'From the instructions for inventing the characters.')
  + bt('Real people do their homework', 'You can also choose somebody real. Before that person says a word, the app writes two searches about them and reads what comes back.', 'And nobody is allowed to change their mind out loud. They have to think first, in private, inside a tag called <code>&lt;THOUGHT&gt;</code>.')
  + bt('One long evening', 'Most of it is from 16 December 2025, between 15:52 and 23:24, on top of Andrej Karpathy’s open-source LLM Council. The last changes are from the 19th, at 21:27.');

S.voice = () => bt('Three tabs', 'Record Audio. Enter Text. Generate &amp; Listen. The first one asks for <q>at least 3 seconds of clear speech</q>.')
  + band(`<div class="s-slide" aria-hidden="true"><i></i></div>` + big('higher = better sound, possibly worse pronunciation'), 'The label on one of its sliders.')
  + bt('From a command to a page', 'At 16:24 on 21 March 2026 it was something you typed in a terminal. By 17:02 it was a page with buttons.', 'The voice itself comes from LuxTTS, which is open source. It runs on my Mac’s own graphics chip and takes four steps to turn noise into speech.');

S.clones = () => {
  const C = { P: ['#3E8FE8', 'Puzzles'], S: ['#c98500', 'Storytelling'], B: ['#d9558f', 'Building'], E: ['#199e70', 'Exploring'], O: ['#dfe6dc', 'People'] }, G = [['The same home', 'Four copies of one model, Opus', [['Engineer', 'BBPBPPEB'], ['Teacher', 'EPPSEEOS'], ['Cryptographer', 'OPPPOSBB'], ['Cartographer', 'EPEPEBEP']]], ['Raised by storytellers', 'The same model again', [['Cryptographer', 'SOPPPSSP'], ['Cryptographer', 'SOPPPSSP'], ['Engineer', 'SOBBEBBB'], ['Cryptographer', 'SOPPPSPS']]], ['Another mind', 'Four copies of Sonnet', [['Cartographer', 'PEEBEOEE'], ['Cartographer', 'PPEPEEOE'], ['Cartographer', 'PEPEPEEO'], ['Cartographer', 'EEPESEOE']]]];
  return bt('Eight years in a town called Vantage', 'Each life begins in the same invented town. Every year it chooses how to spend its time. After eight years it chooses what to become.')
    + band(`<div class="s-cols s-lives" style="--cw:300px">${each(G, ([h, sub, L]) => `<div><h4>${h}</h4><p>${sub}</p>${each(L, ([j, y]) => `<div class="life" role="img" aria-label="${j}: ${[...y].map(c => C[c][1]).join(', ')}">${each([...y], (c, i) => `<i style="background:${C[c][0]}" title="Year ${i + 1}: ${C[c][1]}">${c}</i>`)}<b>${j}</b></div>`)}</div>`)}</div><p class="s-key">${each(Object.entries(C), ([k, [c, n]]) => `<span><i style="background:${c}">${k}</i>${n}</span>`)}</p>`, 'All twelve lives, one square per year. Find the two that are exactly the same.')
    + bt('The same mind, twice', 'In the first group the copies made different choices in 77% of their years, and became four different things.', 'When storytellers raised them, that fell to 46%. Two of them lived the same life, choice for choice, and they both invented the same folk tale, <q>the Drowned Bell</q>.')
    + band(big('“I break ciphers by working out who wrote them, which is a storyteller’s trick I have never been able to put down and have stopped apologizing for.”'), 'One of the twins.')
    + bt('A sound nobody put there', 'One of them explained its career with a memory: <q>I could hear the mallets from the road</q>. There were no mallets in its world. It made them up, and then built a life on them.', 'It’s a small pilot, four lives in each group, made with AI research agents in August 2026. It’s a hint, and no more than that.')
    + shot('Pages from The Clone Diaries.', 'clones-1', 'clones-2', 'clones-3');
};

S.odysseus = () => { const r = dice(11), no = new Set(); while (no.size < 43) no.add(Math.floor(r() * 436)); return bt('My half of it', 'Odysseus is an open-source project. My version starts on 6 June 2026 with a commit called <q>Odysseus x Claude — agent workspace, multi-agent manager, sidecar teacher</q>. From then on it ran on a Claude subscription.')
  + bt('I knocked on every door', 'On 10 June I had every address on its server called, one by one. 393 answered as they should. 43 were blocked, each for a reason I could name. None of them failed, because I fixed 12 bugs on the way.', 'The fourth round stopped halfway, when my Claude subscription ran out for the day. It finished at 19:50.')
  + band(`<div class="s-doors" role="img" aria-label="436 squares: 393 filled, 43 outlined">${each(range(436), i => `<i${no.has(i) ? ' class="no"' : ''}></i>`)}</div>`, '436 addresses. The hollow ones are the 43.')
  + bt('For a room full of beginners', 'Between 22 and 24 June it became one file that my students could start, with Kate’s work merged in. One of the last commits is called <q>durable fixes for the class bugs</q>.', 'Its motto is <q>Yours for the voyage.</q>'); };

S.observatory = () => {
  const W = 'config 2252 support 2159 cli 2060 process 2037 commands 1795 auto-reply 1784 media 1667 infra 1553 memory 1542 channels 1514 cron 1470 packages 1421 sessions 1416 secrets 1412 plugins 1392 ui 1379 acp 1355 root 1346 voice 1345 gateway 1337 apps 1333 wizard 1324 agents 1300 daemon 1271 scripts 1249 extensions 1223 security 1180 swabble 1165 qa 1130 tui 1129 web 1128 hooks 1102 canvas-host 1083 logging 1069 skills 1057 test 1047 mcp 1007 context-engine 997 routing 968 plugin-sdk 959 terminal 874 README 740'.match(/\S+ \d+/g).map(s => s.split(' ')).sort((a, b) => a[0].localeCompare(b[0]));
  return bt('What’s in there?', 'OpenClaw is an enormous open-source agent, and somebody else’s. I pointed an AI at every part of it and asked for an explanation. It wrote 42 documents.')
    + band(`<p class="s-cloud">${each(W, ([n, k]) => `<span style="--k:${((k - 740) / 1512).toFixed(2)}" title="${(+k).toLocaleString('en')} words">${n}</span> `)}</p>`, 'All 42. The bigger the name, the longer the explanation. Config is the longest, with 2,252 words.')
    + shot('The map of somebody else’s code.', 'observatory')
    + bt('I didn’t write a word of it', 'The 56,571 words are the AI’s. Mine are the question and the place to read the answer. The theme is called Blueprint Observatory, so the site is too. It took two days, 9 and 10 April 2026.');
};

/* ================= teaching ================= */

S.course = () => bt('One question', '<q>Could a smart intern do this task, given only a written brief from you?</q> No shoulder-tapping, no “you know what I mean”. If yes, it’s work for an agent.', 'We asked it in all four classes.')
  + band(`<ol class="s-set">${each(['When it runs out of facts, it improvises, confidently', 'An agent takes a goal, not a list of steps', 'Image vs container: the recipe and the meal', 'Agents that wake up on their own', 'One agent, too many jobs', 'Don’t build a bigger agent', 'The foreman is just an agent with a brief', 'Instructions are requests. The account is the wall.', 'When it’s wrong, diagnose — don’t complain', 'We automated legwork — not being trusted'], s => `<li>${s}</li>`)}</ol>`, 'Titles of real slides, in the order we taught them. There are 185 in all.')
  + bt('Four classes', 'It was for six people at a PR agency who had never built an agent. By the third class they were building one that writes a morning brief and emails it at 8. By the fourth they had a crew of them.', 'Kate made the handouts. One is called The Zombie and the Dead Brain.')
  + bt('It ends with a contract', 'On the last page you write down the one agent you’ll finish in three weeks. One made excellent, not four dabbled in. You read it out loud, and we photograph it. That’s the deal.');

S.founders = () => bt('A book that runs', 'Every class has a workbook, and every workbook is one file. You pick the colour of the cover, the notebook opens, and it remembers what you write about your startup. All of it stays on your computer.')
  + band(`<div class="s-shelf" role="img" aria-label="Four books on a shelf: Skills 408 KB, Connectors 426 KB, Routines 500 KB, Build 2,100 KB">${each([['Skills', 408, '#C8371F'], ['Connectors', 426, '#4f35b0'], ['Routines', 500, '#0f6b86'], ['Build', 2100, '#0f6b45']], ([n, k, c]) => `<div style="--k:${k};background:${c}"><b>${n}</b><span>${k > 999 ? '2.1 MB' : k + ' KB'}</span></div>`)}</div>`, 'The four of them, as thick as their files. The last one has seven real skills packed inside.')
  + bt('Three times a day', 'We taught it on 5, 6, 7 and 28 October 2026, three times each day, to the founders in IE’s Venture Lab. Kate built the first prototype of the workbook.', 'A routine, in five words: <q>A skill on a clock.</q>')
  + bt('The .bin trick', 'Give a browser a web page and it opens it. We needed it to download it. So the files are stored here with a name ending in .bin, which a browser doesn’t know what to do with, and they get their real name back on the way to you.')
  + shot('The workbooks, on their shelf.', 'workbooks');

S.quiz = () => {
  const p = s => Math.max(250, 1000 - 50 * s), X = s => s / 20 * 100, Y = v => v / 1100 * 100;
  return bt('14:17, one player', 'At 14:17 it was a quiz for one person. At 14:33 one screen was running the show and phones were joining in. Then I wanted music.')
    + band(log([['14:17', 'A quiz for one'], ['14:22', 'Points'], ['14:26', 'A screen for the host'], ['14:31', 'A screen for the players'], ['14:33', 'All of it connected'], ['15:29', 'add background music player…'], ['15:31', 'The music moves to its own tab'], ['15:39', 'The music moves to a file'], ['15:41', 'fetch blob to bypass wrong MIME type'], ['15:51', 'A leaderboard worth looking at']]), '27 March 2026, in 25 commits. These are some of them.')
    + bt('Speed is worth points', 'A right answer starts at 1,000 points and loses 50 for every second you think about it. It never goes below 250.', 'From your third right answer in a row, everything counts one and a half times. From your fifth, it counts double.')
    + band(chart('Points for a right answer: 1,000 at once, falling by 50 a second to 250 after 15 seconds', rule(0, 'stroke-opacity=".7"') + line([[0, Y(1000)], [X(15), Y(250)], [100, Y(250)]], 'stroke-width="4"'), at(0, Y(1000), '1,000 points, at once', 'transform:translateY(-190%)') + at(100, Y(250), '250, after 15 seconds', 'transform:translate(-100%,60%)')));
};

S.helpqueue = () => bt('You say how lost you are', 'You type your name and how confident you feel with Python, from 1 to 10. Then you ask for help. The teacher sees a list, and these two lines decide its order.')
  + band(code('<i># sort: lowest rating first, then oldest timestamp</i>\ndf_pending = df_pending.sort_values(["rating", "timestamp"])'))
  + bt('A 2 goes before a 7', 'Even if the 7 has been waiting longer. Two people who are equally lost go in the order they asked.')
  + bt('26 minutes', 'Every commit is from 21 November 2025, between 18:53 and 19:19. It’s a small Streamlit app, and its database is a Google Sheet. When somebody has been helped, the teacher clicks Helped and the next person moves up.');

/* ================= design ================= */

S.studio = () => {
  const r = dice(5), A = ['radial-gradient(circle at 30% 34%,#c84a2f 0 24%,transparent 25%),radial-gradient(circle at 66% 62%,#f2b33d 0 30%,#234d5c 31%)', 'linear-gradient(90deg,#234d5c 0 34%,#f3ebdb 34% 40%,#c84a2f 40% 72%,#f2b33d 72%)', 'conic-gradient(from 45deg,#c84a2f 25%,#f3d9b8 0 50%,#234d5c 0 75%,#f2b33d 0)', 'repeating-radial-gradient(circle at 50% 100%,#234d5c 0 9%,#f3ebdb 9% 18%)', 'linear-gradient(135deg,#f2b33d 50%,#3a2a15 50%)', 'radial-gradient(circle at 50% 50%,#f3ebdb 0 18%,#c84a2f 19% 42%,#f2b33d 43% 60%,#234d5c 61%)', 'repeating-linear-gradient(45deg,#c84a2f 0 8%,#f3d9b8 8% 16%)', 'linear-gradient(#234d5c 55%,transparent 55%),radial-gradient(circle at 50% 55%,#f2b33d 0 26%,#c84a2f 27%)'];
  return bt('One wall', 'The page said <q>Everything I’ve been working on, pinned to one wall.</q> About 33 projects were going to hang on it.')
    + band(`<div class="s-wall" role="img" aria-label="Thirty-three frames on a wall. Eight have a picture in them.">${each(range(33), i => `<i style="--r:${(r() * 6 - 3).toFixed(1)}deg${i < 8 ? `;background:${A[i]}` : ''}"></i>`)}</div>`, 'At 17:58 I committed <q>8 abstract compositions</q>. At 18:00 the page was finished. The other frames never got a picture.')
    + bt('68 minutes', 'Nineteen commits on 20 April 2026, from 16:52 to 18:00. Every picture was supposed to open a page about the project behind it. I never wrote those pages.', 'A stamp in the corner says est. 2019.')
    + shot('The wall, with the pictures it had.', 'studio')
    + bt('Second try', 'This site is the same idea, done again in December. This time there are toys instead of pictures, and the pages got written. You’re reading one.');
};

S.company = () => bt('Seventeen organs', 'Sales is the digestive system. Finance is the heart and the blood. The controls are the liver and the kidneys, research is stem cells, the product is a pair of hands, and the people team is bone marrow.', 'There’s a microbiome too.')
  + shot('The Living Company, a body with every part of a company as an organ.', 'company')
  + bt('It doesn’t break. It gets ill.', 'In a machine, a broken part stops. In a body, the other parts cover for it until they’re ill too. I made it with Codex on 18 August 2026, with five illnesses, and each one travels.')
  + band(`<div class="s-cols s-ill" style="--cw:170px">${each([['Cash hemorrhage', 'Circulation loses reserve → controls expose or miss the leak → leadership compresses choices → people absorb emergency pressure → operations lose capacity'], ['Churn bleeding', 'Healing detects recurring pain → product fails to remove the injury → circulation loses recurring revenue → leadership panics → sales pressure rises → people exhaust themselves replacing leakage'], ['Technical-debt plaque', 'The skeleton stiffens → signals slow in the nerves → product changes become dangerous → operations compensate manually → research loses room to experiment'], ['Bureaucracy fibrosis', 'Governance adds defensive layers → structure ossifies → leadership decisions queue → operations wait → research avoids uncertain learning'], ['Burnout inflammation', 'People lose recovery → operations become error-prone → leadership narrows under stress → product quality falls → healing absorbs a growing field of customer pain']], ([h, s]) => `<div><h4>${h}</h4><ol>${each(s.split(' → '), q => `<li>${q[0].toUpperCase() + q.slice(1)}</li>`)}</ol></div>`)}</div>`, 'Read each one downwards.');

S.moodscape = () => bt('It counts words', 'There’s no AI in it. There are five short lists. It reads what you wrote, finds the list with the most words in common, and the whole page takes that colour.')
  + band(`<div class="s-moods">${each([['Joyful', '#fbbf24', 'happy joy excited love wonderful amazing great'], ['Melancholic', '#60a5fa', 'sad depressed unhappy hurt pain sorry difficult'], ['Intense', '#f87171', 'angry frustrated mad annoyed hate furious'], ['Peaceful', '#4ade80', 'peaceful calm serene quiet relaxed meditation'], ['Restless', '#a78bfa', 'worried anxious nervous scared fear stress']], ([n, c, w]) => `<div style="background:${c}"><h4>${n}</h4><p>${w.split(' ').join('<br>')}</p></div>`)}</div>`, '', 'padding:0')
  + bt('It sounds like it knows you', 'Use a word three times and it says <q>this seems significant to you</q>. Write something with none of its words in it and you’re contemplative. Go on for more than fifty words and you’re reflective.', 'The comments were picked at random.')
  + shot('An empty page, waiting for a mood.', 'mood')
  + bt('The Save button', 'It saved nothing. I made the whole thing in one day with Lovable, on 27 November 2025.');

S.wiggy = () => {
  const M = 'a ا b ب c ص d د e ي f ف g غ h ح i ي j ج k ك l ل m م n ن o و p ط q ع r ر s س t ت u و v ف w خ x ة y ى z ز'.split(' ');
  return bt('Some letters are easy', 'B is beh. S is seen. Others don’t have a twin in Arabic, so Firas and I had to decide. P became tah, X became teh marbuta, and O, U and a lot of good will became waw.')
    + band(`<div class="s-map">${each(range(26), i => `<span>${M[i * 2]}<b lang="ar">${M[i * 2 + 1]}</b></span>`)}</div>`, 'The map in the original. The toy on this page uses a newer one.')
    + bt('Letters hold hands', 'An Arabic letter changes shape depending on who’s standing next to it. So we needed 78 outlines, each letter at the beginning, in the middle and at the end of a word. A few of them refuse to hold the next letter’s hand at all.')
    + bt('White on white', 'In the original, the word started out in the colour <code>#f9fbff</code>. So did the background. The first thing you saw was nothing.', 'The letters joined and the curve moved, but the word didn’t bend with it yet. That was 15 October 2025. It bends now.');
};

S.hedit = () => bt('It never writes on the original', 'When you open a page, every piece of it gets a hidden number. What you change goes on a list: piece 41 now says this.', 'When you press save, it makes a backup, takes a fresh copy of the original and plays your list on it. Anything you didn’t click comes out exactly as it went in.')
  + band(code('{"t": "t", "id": 41, "html": "Q3 results"}\n{"t": "s", "id": 12, "props": {"background": "#111"}}'), 'Two lines of a list like that. One changes a text, the other a colour.')
  + bt('Three hours', 'The first file is from 13:08 on 14 June 2026 and the last one from about 16:00. The whole thing is 733 lines.', 'I needed it for a presentation with 50 slides. I opened all of them in it and saved, and nothing had moved.')
  + bt('What it won’t do', 'You can’t drag things around. You can fix the typo.');

/* ================= sound ================= */

S.jammin = () => {
  const eq = ([l, m, h]) => { const y = v => 50 - v * 3.4; return `<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M0 50H120" stroke="currentColor" stroke-opacity=".35"/><path d="M0 ${y(l)}C26 ${y(l)} 34 ${y(m)} 60 ${y(m)}S94 ${y(h)} 120 ${y(h)}" fill="none" stroke="#e0608a" stroke-width="4" stroke-linecap="round"/>${each([[12, l], [60, m], [108, h]], ([x, v]) => `<circle cx="${x}" cy="${y(v)}" r="5" fill="currentColor"/>`)}</svg>`; };
  return bt('Three names in two weeks', 'On 29 January 2026 it was MusicGPT and it knew 30 ways to sing. On 10 February it was MuseGPT, in black and gold. The next morning at 09:26 it turned crimson, and ten minutes later it was Jammin’.')
    + bt('You say it, it turns the knobs', 'You don’t have to know what an equaliser does. Say that something sounds warm, or muddy, or like a telephone, and the AI looks up what that means.')
    + band(`<div class="s-cols s-mid" style="--cw:180px">${each([['Warm it up', [4, 0, -2]], ['Brighten it', [-1, 1, 5]], ['Cut the mud', [-3, -2, 2]], ['Telephone', [-12, 5, -10]]], ([n, v]) => `<div>${eq(v)}<h4>${n}</h4><p>${each(v, (q, i) => `${i ? ', ' : ''}${['low', 'mid', 'high'][i]} ${q > 0 ? '+' : q < 0 ? '−' : ''}${Math.abs(q)}`)}</p></div>`)}</div>`, 'From its cheat sheet, in decibels.')
    + bt('One agent became eight', 'First it was one big agent that did everything. On 12 February I split it into a conductor and seven specialists: mixing, effects, generation, arrangement, settings, composition and AI tools.', 'They needed managing. One commit is called <q>Auto-nudge agent when Claude plans but doesn’t call tools</q>.')
    + bt('Where it got to', 'An advanced prototype with 220 tests. You can play with the idea above: six tracks, and each one can be taken out.');
};

S.tones = () => {
  const R = [697, 770, 852, 941], C = [1209, 1336, 1477, 1633], K = '123A456B789C*0#D', P = range(241).map(i => { const t = i / 240 * .02; return [i / 240 * 100, 50 + 23 * (Math.sin(2 * Math.PI * 770 * t) + Math.sin(2 * Math.PI * 1336 * t))]; });
  return bt('Every key is two notes', 'Each row of a phone’s keypad has a low note and each column has a high one. Press 5 and you hear 770 and 1,336 hertz at the same time. Nothing else on the keypad makes that pair.')
    + band(`<table class="s-tones"><tr><td></td>${each(C, c => `<th scope="col">${c.toLocaleString('en')}</th>`)}</tr>${each(R, (r, i) => `<tr><th scope="row">${r}</th>${each(range(4), j => `<td${K[i * 4 + j] === '5' ? ' class="on"' : ''}>${K[i * 4 + j]}</td>`)}</tr>`)}</table>` + chart('The sound of the 5 key: two sine waves added together', line(P, 'style="color:#FFD23F"'), '', 'height:clamp(110px,20vh,180px);margin-top:40px'), 'The last column is real, but it never made it onto your phone. The yellow line is a fiftieth of a second of the 5.')
    + bt('Listening with whole numbers', 'It listens 4,000 times a second. Eight filters each wait for one note, and the loudest row and the loudest column win.', 'There isn’t a decimal point in it. Everything is multiplied by 1,024 first, so that all the sums can be done with whole numbers.')
    + bt('Too fast to hear', 'A filter needs a moment to make up its mind. Give it 50 milliseconds per key and it’s wrong 15% of the time. Give it 20 and it’s wrong 32.8% of the time.', 'It was my final for signal processing, on 8 and 9 December 2024.');
};

S.femme = () => {
  const T = [['Dark Pad - wide voicing', '#FF94A6', [[1, 56]]], ['Sparse Lead', '#FF6FDC', [[9, 32], [41, 56]]], ['Bass E-F-E-D', '#DD86E8', [[17, 32], [41, 56]]], ['Drums', '#EE7DB8', [[17, 32], [41, 56]]]];
  return bt('First, the plumbing', 'There are 24 commits, from 25 and 26 July 2026, and every one of them is set-up. Much of it is getting Claude and Ableton to talk to each other at all. One says <q>Correct remote script install path; record the root cause</q>.', 'When they finally did, Claude had 248 instruments and effects to choose from.')
    + band(`<div class="s-arr" role="img" aria-label="The arrangement: a pad plays from bar 1 to 56, a lead joins at bar 9, bass and drums at bar 17. They all stop at bar 33 except the pad, and come back at bar 41.">${each(T, ([n, c, B]) => `<div><b>${n}</b><p>${each(B, ([a, z]) => `<i style="left:${(a - 1) / 56 * 100}%;width:${(z - a + 1) / 56 * 100}%;background:${c}"></i>`)}</p></div>`)}<div class="s-bar"><b></b><p>${each([1, 9, 17, 33, 41], n => `<span style="left:${(n - 1) / 56 * 100}%">${n}</span>`)}</p></div></div>`, 'All 56 bars of it. The numbers are where something changes.')
    + bt('A dictionary for two people and a machine', 'What’s dark to one person is just quiet to another. So there’s a file with the words we use, and one rule: <q>Add a row whenever a word gets used twice and meant two different things.</q>')
    + band(cols([['Dark', '<p>Low-passed, minor tonality, little above 8kHz</p>'], ['Tight', '<p>Short release, quantised hard, no swing</p>'], ['Wide', '<p>Stereo-spread synths, but bass stays mono below 120Hz</p>']], '240px'));
};

S.harmonize = () => {
  const N = [0, 2, 4, 2, 0, 1, 2, 0], y = n => 88 - n * 14, b = (n, i, c) => `<rect x="${i * 12.5 + .5}" y="${y(n)}" width="11.5" height="7.5" fill="${c}"/>`;
  return bt('Two steps up', 'The harmony is the note two steps above yours, inside the song’s own key. From C that’s E. From D it’s F, which is a little closer, and that’s why it has to know the key before it can help you.')
    + band(chart('Eight notes of a melody, and above each one the note you sing', each(N, (n, i) => b(n, i, '#F59E0B')) + each(N, (n, i) => b(n + 2, i, '#ff6b6b')), at(.5, 100 - y(2), 'You', 'color:#ff8f8f;transform:translateY(-135%)') + at(.5, 4.5, 'The song', 'color:#F59E0B;transform:translateY(25%)'), 'height:clamp(200px,40vh,380px)'), 'An example in C. Three of its 16 tests are called <q>third above C in C major lands on E</q>, <q>third above D in C major lands on F</q> and <q>never produces unison</q>.')
    + bt('24 minutes', 'Eleven commits on 3 May 2026, from 15:08 to 15:32, and you could drop in a song and see its melody.', 'Then, at 17:43: <q>force CPU backend in worker — webgl hangs</q>. That made it reliable, and slow. A four-minute song takes between one and three minutes.')
    + shot('Where the song goes in.', 'harmonize')
    + bt('The lesson isn’t built', 'There were going to be five stages. Listen, Echo, Solo, Ducked, Full. In each one you get a little less help. They’re still a plan.');
};

/* ================= hardware ================= */

S.waveform = () => {
  const ax = rule(0) + rule(50, 'stroke-dasharray="4 5"') + rule(100), W = l => at(0, 100, '3,300', 'transform:translateY(-130%);opacity:.7') + at(0, 0, '0', 'transform:translateY(30%);opacity:.7') + at(100, 0, l, 'transform:translate(-100%,30%)');
  return bt('1,500 heights', 'A wave is a list of 1,500 numbers between 0 and 3,300, in millivolts. The chip reads the list, one number after another, for ever. Keys 1 to 5 change how fast it reads. Keys 6 to 9 change the list.')
    + band(`<div class="s-cols" style="--cw:300px">${chart('A triangle wave: up to the top and down again', ax + line([[0, 0], [50, 100], [100, 0]], 'style="color:#0f7a45" stroke-width="4"'), W('What I meant'), 'height:clamp(200px,34vh,320px)')}${chart('What the code does: up to the middle, a jump to the top, and down to the middle', ax + line([[0, 0], [50, 50], [50, 100], [100, 50]], 'style="color:#c81e1e" stroke-width="4"'), W('What I wrote'), 'height:clamp(200px,34vh,320px)')}</div>`, 'One turn of the triangle, in millivolts.')
    + bt('The triangle isn’t one', 'It climbs to the middle, jumps to the top and comes back to the middle. Both halves of my code use half the height, and they should have used all of it.', 'The toy on this page draws the one I meant.')
    + bt('Final, final', 'The folders are called Project1, project1Finl and project1FINALFINAL. They’re from 7 to 13 May 2024, in C, on an STM32.');
};

S.smartpot = () => bt('You could talk to it', 'It had a text screen with four commands, and /control let you run the pump by hand. It said <q>Welcome in!</q> when you arrived. If you typed anything it didn’t know, it said <q>Wrong command. Use /help</q>.')
  + band(`<pre class="s-pot" role="img" aria-label="A flower in a pot, typed with slashes and lines">${esc('       \\|/\n      - @ -\n       /|\\\n      \\  /\n       \\|\n        |\n     |     |\n     |     |\n     |_____|')}</pre>`, 'The flower it drew on that screen.')
  + bt('An empty tank is 40% full', 'There’s a mistake in the sum for the water. It adds 40 to the answer. So when the tank is empty, the screen says there’s 40% left, and you believe it.')
  + bt('Arrose', 'It knew two numbers about soil. 400 is soaked and 2,000 is bone dry. The variable that makes it water the plant is called <code>arrose</code>, which is French for <q>water it</q>.', 'I built it in C, between 28 May and 12 June 2024, on a board the size of a playing card.');

S.reachy = () => bt('It can talk, but to whom?', 'The robot hears you and answers. It has no idea who you are. So a second program watches the camera, two or three times a second, and when somebody walks in it slips a line into the conversation.')
  + band(code('[Vision: Alice entered the frame (center)]\n[Vision: An unknown person is now visible]\n[Vision: Bob left, last seen 30s ago]'), 'The notes, as they’re written in the plan. Alice and Bob don’t exist.')
  + bt('Half of it is the plan', 'One commit, on 26 May 2026. 312 lines say what it should do and 313 lines recognise the faces. The rest of the robot’s mind is a friend’s project, and I added this to it.')
  + bt('What’s missing', 'It works on a webcam. In the plan it can also turn and look at somebody by name. I designed that part and didn’t build it.');

S.robot = () => {
  const F = ['........', '...YY...', '..Y..Y..', '.Y....Y.', 'Y..RR..Y', 'Y..RR..Y', '.Y....Y.', '..Y..Y..', '...YY...', '........', '........', '........', '........', '........', '........', '........', '.BBBBBB.', '.B....B.', '..BBBB..', '........', '........'], c = { Y: '#EEFF00', R: '#ff2020', B: '#3a30ff', '.': '#1c1c1c' };
  return bt('One night with a panel of lights', 'It has 256 lights, 8 by 32, and a third of them wouldn’t listen. On 2 April 2026 I wrote twelve little programs to find out which ones.')
    + band(`<div class="s-cols" style="--cw:280px">${log([['02:45', 'test_led'], ['02:48', 'test_sweep'], ['02:51', 'test_debug'], ['02:57', 'test_debug2'], ['03:00', 'test_color'], ['03:05', 'test_fixed'], ['03:05', 'test_map'], ['03:07', 'test_freq'], ['03:09', 'test_freq2'], ['03:11', 'test_one'], ['03:13', 'test_spi1'], ['03:25', 'test_interactive']])}<svg class="s-face" viewBox="0 0 32 8" role="img" aria-label="The panel: 21 columns that work, with a face drawn sideways on them, and 11 that don’t">${each(range(32), x => each(range(8), y => `<circle cx="${x + .5}" cy="${y + .5}" r=".36" fill="${x < 21 ? c[F[x][7 - y]] : 'none'}"${x < 21 ? '' : ' stroke="#555" stroke-width=".08"'}/>`))}</svg></div>`, 'The last eleven columns never worked properly. So I turned the panel on its side and drew a face on the other 168 lights.')
    + bt('It was told to be loud', 'Its instructions begin <q>You are a loud, rowdy robot from the deep South</q>. They also say <q>MAXIMUM 2 sentences.</q>', 'Every answer ends with a hidden word that chooses the face. Happy, sad, curious, excited, surprised, angry, sleepy, love or neutral.')
    + band(big('“Shoooot, I been sittin here all day waitin on you to say somethin worth hearin.”'), 'An example from its instructions.')
    + bt('On the workbench', 'The face works. It blinks, it listens, it thinks. The voice isn’t finished.');
};

/* ================= just for fun ================= */

S.santa = () => bt('A promise it couldn’t keep', 'The page said <q>Everyone receives exactly one main gift</q>. The draw behind it never checked.', 'Run the old draw 100,000 times with five people, and 81% of the time somebody gets nothing at all.')
  + band(`<div class="s-gifts" role="img" aria-label="A hundred presents. Nineteen are real and eighty-one are empty outlines.">${each(range(100), i => `<svg viewBox="0 0 24 26" aria-hidden="true"${(i * 37) % 100 < 19 ? ' class="ok"' : ''}><path d="M3 8h18v16H3zM12 8v16M3 14h18M12 8C6 8 5 2 8.500 2S12 6 12 8c0-2 0-6 3.500-6S18 8 12 8"/></svg>`)}</div>`, 'A hundred Christmases. In the 19 white ones, everybody got a present.')
  + bt('Fixed, a year late', 'The draw on this page is a new one. Everybody gives to the next person in a circle and the Lucky One gives one extra, so nobody goes home empty-handed.')
  + shot('The first page, with the rules.', 'santa')
  + bt('The elves were cardboard', 'You could leave a hint about the Lucky One, and an AI was going to reword it. The real files are called <code>dummy-ai.ts</code> and <code>dummy-email.ts</code>. It was one day, 18 November 2025, started with v0.');

S.openclaw = () => bt('A website goes in', 'It opens the company’s site and takes the title, the description, up to ten colours and the logo. Then it asks an AI, which has been told <q>You are a brand analyst</q>, what business this is and how its office should feel.', 'An office comes out, in the company’s own colours.')
  + band(big('A sleek modern tech office with clean lines and ambient lighting'), 'What every company gets when the AI has nothing to say.')
  + bt('What I added', 'The office itself is WickedApp’s, and it’s open source. Between 7 and 22 March 2026 I added about 1,300 lines: the part that reads websites, a way to rearrange the room, a panel for the agents and a machine that draws their faces.');

S.office = () => bt('One Sunday', 'It went from nothing to a gym full of AI staff in one afternoon, on 22 March 2026.')
  + band(log([['12:41', 'The first commit'], ['14:15', 'The whole thing, with invented data'], ['14:44', 'It fits on a phone'], ['15:24', 'The operation room'], ['15:41', 'Faces for the staff'], ['15:55', 'Click to walk in, drag to move things'], ['15:58', 'Fix the dragging'], ['16:33', 'Take the dragging out'], ['16:42', 'Hot leads'], ['17:14', 'Replies that learn from you'], ['17:18', 'A glass speech bubble']]))
  + bt('They think out loud', 'Each of them has one job and a running commentary.')
  + band(cols([['Luna', '<p>Morning check-in volume is 15% above average. Peak hour approaching.</p>'], ['Kai', '<p>Saturday HIIT is full again. Adding to waitlist…</p>'], ['Nova', '<p>Three reviews pending reply. Prioritizing the critical ones first.</p>'], ['Atlas', '<p>Wednesday 6 PM is the new peak hour, surpassing Monday evenings.</p>']], '210px'), 'None of it happened. The gym doesn’t exist.')
  + shot('The operation room.', 'gym')
  + bt('Two months later', 'On 20 May I made the first commit of Olivio. The four employees became one olive.');

S.buddy = () => bt('There’s no luck in it', 'Your name and a secret word go into a sum, and an animal comes out. Do it again tomorrow and you get the same animal. The secret word is <code>friend-2026-401</code>, for the first of April.')
  + band(cols([['Anthony', '<p>A common blob. Patience: 1 out of 100.</p>'], ['anthony', '<p>A common turtle. Wisdom: 7.</p>'], ['Kate', '<p>A mushroom. Snark: 69. Chaos: 2.</p>'], ['Firas', '<p>An octopus. Wisdom: 81.</p>']], '210px'), 'Results from the Python one. A capital letter makes you somebody else. The pets in the toy on this page are new, so yours will be different.')
  + bt('18 animals', 'They come with six kinds of eyes and seven hats, and one of the hats is a tiny duck. They’re scored on debugging, patience, chaos, wisdom and snark.', 'Six in ten are common. One in a hundred is as rare as it gets, and one in a hundred is shiny.')
  + bt('It wanted a body', 'I made it on the evening of 1 April 2026, and the goal was to run it on a Raspberry Pi with a panel of lights. At 02:45 that night I was testing lights. It became <a href="/play/robot/">the robot</a>.');

S.olive = () => {
  const E = (l, r = l) => `<circle cx="-11" cy="-6" r="${l}" fill="#fff"/><circle cx="11" cy="-6" r="${r}" fill="#fff"/><circle cx="-11" cy="-6" r="${l * .5}" fill="#1a2e05"/><circle cx="11" cy="-6" r="${r * .5}" fill="#1a2e05"/>`, lid = (d, o = '') => `<path d="${d}" fill="none" stroke="#1a2e05" stroke-width="3" stroke-linecap="round"${o}/>`, m = d => `<path d="${d}" fill="none" stroke="#b8402c" stroke-width="4" stroke-linecap="round"/>`, dot = (a, b) => `<ellipse cx="0" cy="13" rx="${a}" ry="${b}" fill="#b8402c"/>`, t = (s, x = 34, y = -30) => `<text x="${x}" y="${y}" font-size="22" font-weight="700" fill="currentColor">${s}</text>`, arm = (a, b) => `<g fill="none" stroke="#5b7c1c" stroke-width="5" stroke-linecap="round"><path d="${a}"/><path d="${b}"/></g>`;
  const F = [['Awake', 'Looking at you', arm('M-30 6L-40 18', 'M30 6L40 18'), E(6.5) + dot(4, 2.5)], ['Listening', 'Arms up', arm('M-30 0L-42 -18', 'M30 0L42 -18'), E(7) + dot(3, 3.5)], ['Thinking', 'Arms crossed, mouth flat', arm('M-30 8L-6 24', 'M30 8L6 24'), lid('M-17 -6H-5') + lid('M5 -6H17') + m('M-5 13H5') + `<g fill="currentColor"><circle cx="34" cy="-30" r="3"/><circle cx="43" cy="-40" r="5"/></g>`], ['Responding', 'The mouth moves with every word', arm('M-30 6L-42 4', 'M30 6L42 4'), E(5) + dot(8, 6)], ['Acknowledged', 'A smile and a spark', arm('M-30 4L-42 -8', 'M30 6L40 18'), E(6.5) + m('M-9 10Q0 20 9 10') + t('✦')], ['Sleeping', 'Arms hanging', arm('M-30 10L-34 26', 'M30 10L34 26'), lid('M-17 -7Q-11 -1 -5 -7') + lid('M5 -7Q11 -1 17 -7') + dot(3, 2) + t('z')], ['Confused', 'One eye bigger than the other', arm('M-30 6L-40 18', 'M30 2L41 -12'), E(8, 5) + `<circle cx="0" cy="14" r="4" fill="none" stroke="#b8402c" stroke-width="3"/>` + t('?')]];
  return bt('A lobster was asleep', 'OpenClaw came with a page where a lobster sleeps. I wanted an olive, and I wanted it to wake up.')
    + band(`<div class="s-cols s-mid" style="--cw:120px">${each(F, ([n, w, a, f]) => `<div><svg viewBox="-56 -60 112 108" aria-hidden="true">${a}<path d="M0 -40Q-2 -48 4 -52" stroke="#6b8f1e" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="31" ry="40" fill="#8aa63a"/>${f}</svg><h4>${n}</h4><p>${w}</p></div>`)}</div>`)
    + bt('It has timing', 'The mouth opens for 80 milliseconds for each word. A nod lasts a second and a half, and a confused look lasts two. Leave it alone for five minutes and it falls asleep.')
    + bt('Still a lobster somewhere', 'It’s 549 lines, from 7 May 2026. The page it sleeps on began as the lobster’s, and I never changed the title. The olive’s page is still called Dreaming lobster.');
};

S.clawdio = () => bt('A person in a folder', 'An assistant in OpenClaw is a folder of text files. One says who he is, one says how he behaves, and he keeps a diary in the rest.')
  + band(code('Name: Clawdio\nCreature: AI assistant, but make it personable\nEmoji: 🦞\nAvatar: (not set yet)'), 'From IDENTITY.md.')
  + bt('Dear diary', 'He was born on 27 January 2026. His first diary entry is in a file called <code>2025-01-27.md</code>.', 'In it he wrote down how to talk to me. <q>Adaptive — match his energy, casual, direct, no walls of text.</q>')
  + bt('The soul was included', 'There’s a file about his soul. It came with OpenClaw, so every one of these assistants starts with the same one. It says <q>You’re not a chatbot. You’re becoming someone.</q>')
  + bt('The promotion', 'In March I wrote a plan to make him CEO. He would check on everything every hour, brief me at 8 in the morning and review the day at 3 at night.', 'I can’t find any sign that he ever started.');

/* ================= games ================= */

S.joker = () => {
  const card = (l, c) => `<svg viewBox="0 0 100 136" aria-hidden="true"><rect x="3" y="3" width="94" height="130" rx="11" fill="#fff"/><rect x="10" y="10" width="80" height="116" rx="7" fill="${c}"/><text x="50" y="91" text-anchor="middle" font-size="66" font-weight="900" fill="#fff">${l}</text></svg>`;
  return bt('One card, three selves', 'Press J, I or L and the card turns into somebody else, who can do something the other two can’t.')
    + band(`<div class="s-cols s-mid" style="--cw:200px">${each([['J', '#4868C8', 'Glides', 'Half the gravity, and never falls faster than 1.'], ['I', '#F06A3C', 'Jumps twice', 'A jump of 10, and then another one in the air.'], ['L', '#3f7d5e', 'Climbs', 'Straight up a wall, at a speed of 4.']], ([l, c, h, w]) => `<div>${card(l, c)}<h4>${h}</h4><p>${w}</p></div>`)}</div>`, 'The numbers are the ones in the game. The cards are redrawn.')
    + bt('Half the drawings made themselves', 'Each self also has a version with its colours inverted. Nobody drew those. A script goes through the picture and replaces every colour with one minus that colour.')
    + bt('Seven weeks', 'It has three lives, three flags to reach, and a tutorial with a guide who bobs up and down and keeps changing sides. There are animals too. One of them is a snake.', 'I made it in Unity, between 14 July and 1 September 2025.');
};

S.balatro = () => {
  const G = [['2 January, 18:23', [29, 34, 35, 40, 39, 33, 33, 35, 34, 32, 34, 39, 36, 40, 31, 40, 34, 38, 47, 41, 40, 37, 39, 41, 45, 43, 36, 41, 38, 43, 34, 50, 40, 44, 34, 33, 44, 42, 42, 30, 35, 42, 45, 48, 47, 35, 36, 32, 38, 37, 35, 36, 34, 43, 38, 40, 36, 36, 39, 42, 48, 51, 42, 48, 47, 41, 42, 40, 53, 49, 44, 44, 52, 55, 41, 50, 40, 45, 43, 54, 54, 52, 50, 45, 49, 59, 51, 46, 54, 55, 59, 53, 55, 63, 61, 44, 57, 69, 57, 48]], ['3 January<i>, 15:54</i>', [61, 60, 65, 63, 57, 70, 60, 60, 59, 63, 66, 66, 70, 78, 76, 62, 70, 70, 70, 80, 77, 76, 73, 85, 74, 77, 71, 72, 78, 79, 74, 71, 79, 75, 81, 86, 76, 76, 79, 78, 78, 73, 83, 82, 77, 84, 77, 87, 86, 84, 91, 84, 92, 80, 86, 76, 83, 87, 83, 87, 89, 84, 87, 85, 92, 87, 87, 87, 88, 89, 95, 88, 87, 89, 87, 88]], ['17:26', [1, ...Array(40).fill(0), 1, ...Array(8).fill(0)]], ['18:31', [89, 91, 92, 88, 92, 91, 89, 91, 90, 91, 89, 90, 88, 83, 91, 90, 86, 86, 89, 86, 89, 82, 85, 85, 88, 90, 88, 88]]], n = G.reduce((a, g) => a + g[1].length, 0);
  let i = 0, ln = '', hits = '', lab = ''; G.forEach(([t, v], g) => { const x0 = i / n * 100, P = v.map(q => [(i++ + .5) / n * 100, q]); ln += line(P, g === 2 ? 'style="color:#ff7b7b" stroke-width="4"' : 'style="color:#F9C74F"'); lab += at(x0, 0, t, `transform:translate(${g === 3 ? '-6%' : '0'},50%);opacity:.8`); P.forEach(([x, q]) => hits += `<u style="left:${x}%;--y:${100 - q}%" data-v="${q}%"></u>`); });
  const px = k => (k + .5) / n * 100, best = G.flatMap(g => g[1]).indexOf(95);
  return bt('It learned by losing', 'It played the first round over and over. Winning earned it a reward. Losing didn’t. Along the way I saved it 254 times, and each time I noted how many of its last 100 games it had won.')
    + band(chart('How many of its last 100 games it won, over 254 saves: from 29% up to 95%, then 50 saves at about zero, then back to about 90%', rule(0) + rule(50, 'stroke-dasharray="4 5"') + rule(100) + ln, lab + at(0, 100, '100%', 'transform:translateY(-125%);opacity:.7') + at(0, 50, '50%', 'transform:translateY(-125%);opacity:.7') + at(px(0), 29, '29%', 'transform:translateY(60%);color:#F9C74F') + at(px(best), 95, '95%', 'transform:translate(-120%,-60%);color:#F9C74F') + at(px(201), 0, 'Starting again<br>from nothing', 'transform:translate(-50%,-125%);text-align:center;color:#ff9b9b') + `<div class="hits">${hits}</div>`, 'height:clamp(280px,54vh,520px);margin-bottom:34px'), 'Every save, in order, with the gaps in time closed up.')
    + bt('It was happy with a pair', 'It kept playing a pair while it was holding a straight. So I paid it a little extra for better hands, and the line went up. It also counts the cards that are still in the deck.')
    + bt('Fifty zeros', 'At 17:26 on the second day I started again from nothing. I did that for most of an hour, in seven different ways, and in 50 saves it never got past 1%.', 'One of those attempts is called <code>--experiment_name</code>, which is what happens when you forget to type the name. At 18:31 I went back to the old one.')
    + bt('What it can’t do', 'It only knows the first round: 300 points, four hands, three discards. No jokers and no shop, so most of Balatro is still ahead of it.');
};

S.astronaut = () => bt('You type, it answers', 'It’s a game with no pictures. You choose one of three astronauts, type what you want to do, and it tells you what happened. Every turn takes half an hour, and after 8 in the evening the lights go out.')
  + band(code('Marooned Beyond the Stars\n\nWho will you play? (bert/steff/creed) &gt;\n\n<i>You can’t hold that... Should’ve gone to your gym classes.</i>\n\n<i>Wow I’m good at math...</i>\n\n<i>The red button doesn’t work unless there is a strange\nmonster around. Weird huh?</i>\n\n<i>Creed : This little alien is so cute. I will name him Lemar</i>\n\n<i>EVERYONE WANTS MY CARD KEY I CAN’T DEAL WITH THIS ANYMORE...</i>'), 'Things it says. They’re in the order I like, not the order you’ll find them.')
  + bt('Stay tuned', 'If you get to the end, it promises a sequel. There is one, in 57 scenes and 4,888 words. You have five traits: luck, charisma, perception, strength and mental.', 'There’s a giant frog. You get ten seconds. If you use eleven, <q>You ran out of time and the frogate you up...</q> If you win, you can wear its head.')
  + bt('501 lines', 'I wrote it in the summer of 2025, in a language called Inform, where the code reads like English. The sequel isn’t finished.');

S.chess = () => {
  const r = dice(31), T = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const a = Math.atan2(y - 3.5, x - 3.5) + (r() - .5) * .7, p = 6 + r() * 6, d = Math.hypot(x - 3.5, y - 3.5); T.push(`<rect x="-5" y="-5" width="10" height="10" fill="${(x + y) % 2 ? '#8a5a1c' : '#E99320'}" transform="translate(${(50 + (x - 3.5) * 10 + Math.cos(a) * p * (1.6 + d * .75)).toFixed(1)} ${(50 + (y - 3.5) * 10 + Math.sin(a) * p * (.9 + d * .4)).toFixed(1)}) rotate(${(r() * 180 - 90).toFixed(0)}) scale(${(.75 + r() * .6).toFixed(2)} ${(.4 + r() * .8).toFixed(2)})"/>`); }
  return bt('64 pushes', 'Press E and every square of the board gets its own push, somewhere between 6 and 12, and starts to spin. Press I and they all fly home. It takes 1.2 seconds, wherever they ended up.')
    + band(svg('-40 -4 180 108', 'A chessboard in the middle of exploding', T.join('')))
    + bt('There’s no chess in it', 'The pieces don’t know the rules. Each one slides to a square I picked for it, in about a third of a second, and that’s the whole game.', 'The models of the pieces aren’t mine. The explosion is.')
    + bt('One week', 'It’s from 10 to 16 September 2025, in Unity, just after The Last Joker.');
};

S.blobs = () => {
  const L = ['..T....T....', '.Bddd.T..T..', '..T.d....T..', '.TT.d.TT....', '....ddddd.T.', 'T.T..TT.dd..', '..T...T.TdD.', '.....T......'], c = { d: '#8a5a30' };
  return bt('How a blob thinks', 'It finds the nearest person. It works out the shortest way there, around the trees. It takes one step. Then it forgets all of that and starts again, because the person has moved.')
    + band(svg('0 0 12 8', 'A blob, a trail of dirt that goes around the trees, and a little person at the end of it', each(L, (row, y) => each([...row], (k, x) => `<rect x="${x}" y="${y}" width="1.01" height="1.01" fill="${c[k] || ((x + y) % 2 ? '#7cc653' : '#6db547')}"/>` + (k === 'T' ? `<rect x="${x + .42}" y="${y + .6}" width=".16" height=".34" fill="#7a4a22"/><rect x="${x + .2}" y="${y + .12}" width=".6" height=".5" fill="#2f8f3a"/><rect x="${x + .3}" y="${y + .02}" width=".4" height=".2" fill="#2f8f3a"/>` : k === 'B' ? `<rect x="${x + .14}" y="${y + .3}" width=".72" height=".56" fill="#6ee85a"/><rect x="${x + .26}" y="${y + .18}" width=".48" height=".2" fill="#6ee85a"/><rect x="${x + .3}" y="${y + .42}" width=".12" height=".16" fill="#15151c"/><rect x="${x + .58}" y="${y + .42}" width=".12" height=".16" fill="#15151c"/>` : k === 'D' ? `<rect x="${x + .36}" y="${y + .08}" width=".28" height=".3" fill="#f1c9a0"/><rect x="${x + .34}" y="${y + .04}" width=".32" height=".1" fill="#15151c"/><rect x="${x + .28}" y="${y + .38}" width=".44" height=".3" fill="#d8433b"/><rect x="${x + .34}" y="${y + .68}" width=".12" height=".26" fill="#2b3f8f"/><rect x="${x + .54}" y="${y + .68}" width=".12" height=".26" fill="#2b3f8f"/>` : ''))) , 'shape-rendering:crispEdges'), 'Every square it crosses turns to dirt, so you can see where it’s been.')
    + bt('What was there and what’s mine', 'The world, its engine and its little people came with my Java course. I added the thing that hunts them.', 'It’s the oldest project here, from 14 to 17 March 2023.');
};

return S;
})();
