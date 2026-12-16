# matthewlong.design: notes for Claude Code

Matthew's personal portfolio. Matthew is a beginner: explain changes simply, keep diffs small, and show him what changed.

## Stack
- Static site, no build step. Deploys to Vercel automatically on every push to `main` (GitHub: matthewlong18/matthewlong-design).
- `index.html` was exported from Claude Design. It is a Claude Design template, NOT plain HTML:
  - `support.js` is the runtime. It loads React + Babel from unpkg and renders the `<x-dc>` template. Never delete or edit `support.js`.
  - `{{ something }}` values, `<sc-for>` loops, `data-reveal` and the `<script type="text/x-dc">` block at the bottom are template logic. Text and styles inside sections are safe to edit; leave the template syntax intact.
  - Styles are inline. Fonts: Space Grotesk (headings), IBM Plex Sans (body), IBM Plex Mono (labels). Colours: ink #16130d, cream #fbf8f3 / #f4efe6, orange #ec6a26, rust label #a8391a, muted #5c5344.
- Sections, in order: sec-hero, sec-journey (story + "how I work"), sec-work, sec-ideas (Back Burner, edit the IDEAS list in the script), sec-play (game), sec-cafe, testimonial, sec-contact.

## The game
- `games/super-startup-adventure-time.html` is "Super Start-up Adventure Time", a self-contained tactics RPG set in Canggu, Bali (pixel art, battle scenes, synth audio). Embedded in `#sec-play` via an iframe.
- The iframe resizes itself (script at the end of the game file). Keep that.
- The win-screen link is `href="/#sec-contact" target="_top"`. Keep `target="_top"`.
- Flow: title screen → character creator (default hero: Rikke) → opening cutscene (waking up in a hammock) → explore Canggu (order one coffee from Kadek the barista outside Kopi Kita, and find the hidden beer and tacos; the opening line, the info box and the locals hint at them) → fight cutscene inside The Sloppy Sloth → battle. You start alone; Matt joins on turn 2 and Claude arrives by himself on turn 3 (`callClaude`). Cutscene text lives in `openingScene()` and `fightScene()`.
- Easy edits inside the game: `heroDef` (your hero's stats and moves), `FOES` (the suits), `BACKUP` (Matt), `CLAUDE` (the summon), `LOOK` + `P` (creator options and the default hero), `makeSprite` + `CAST` (all character art: 24×24 chibi sprites built from a "look"), `OUTLINE` / `ramp` (the cozy farm-sim style: warm colours, one dark-brown outline, soft bottom-right shadows), `fillG` rects / `TOWN_OBJS` / `PEOPLE` / `PICKUPS` (the town map, buildings, who says what, hidden snacks; tap twice or press Space to talk / pick up / read), `ITEMS` (snack effects), `MOVE_FX` (which animation a move uses), `SONGS` (music, one note per 8th).
- Moves with `area:1` hit a "+" shape (the target square and the 4 around it).
- Combat is kept simple on purpose: the hero has 3 moves, Matt 4 (hit, stun, heal, boost), Claude 3. Rules: nobody can be stunned two turns running (`guard`), "Systems Setup" works once per ally (`setup`), and when only the Intern is left he quits and you win (`checkEnd`). Tapping a suit shows red squares: where it can hit next turn (`threatTiles`).
- The coffee: talking to Kadek opens a three-choice menu (`COFFEE_MENU`, `orderCoffee`, `pickCoffee`). One per game: Kopi Susu (+6 MP), Double Espresso (can't be stunned this fight), Iced Latte To Go (+2 move). Effects live in `useItem`. PostHog event `game_coffee` records the choice.
- Win screen: a rank by turns taken, a "Share result" button (share link uses `?utm_source=share&utm_campaign=sloppy-sloth`) and the contact link.
- Tracking: PostHog events `game_start`, `game_fight_start`, `game_over` (win, turns, snacks), `game_cta`, `game_share`, sent through `track()`. On its own page the game loads PostHog itself; inside the homepage iframe it uses the homepage's copy. `SOLO` (top of the file) says which.
- Layout: on its own page (`.solo`) the board shrinks to fit the screen height. Every new screen scrolls back to the top of the game (`toTop`).
- Link preview: the meta tags at the top of the game file, image `assets/game-preview.png` (1200×630).
- The suits: Middle Manager, The CEO, Brooke and Grace (consultants), and the Intern (`intern:true`, has a man bun: attacks with "Selfie Flash", a magic hit with a random caption from `SELFIE_LINES`; 1 turn in 5 he does a TikTok Dance instead, which hurts his own team). `GAZ` is Gord, a bystander at the bar (`team:"neutral"`): untargetable, doesn't count toward winning. He gets a turn every round (`gordTurn`): drinks a beer (`beer` animation) and says the next line in `lines`, which get steadily more unhinged.
- Battle art: `drawArena()` (the bar floor under the board) and `BACKDROP` (behind attack cutscenes). Each hero move has its own animation in `FX` (mapped in `MOVE_FX`) and sound in `SFX`.

## Slothdoku
- `games/slothdoku/` is Slothdoku, a sloth logic-puzzle game (built as a Claude artifact). It's linked from a card under the iframe in `#sec-play`, and `/slothdoku` redirects there (`vercel.json`).
- It installs like an app (PWA): `manifest.webmanifest`, icons, and `sw.js` (offline cache, network-first for the page). On iPhone a one-time "Add to Home Screen" hint shows at the bottom.
- To ship a new version of the game, replace `index.html` but keep everything from the first `<!doctype` down to the main `</style>`'s `</head><body>` and the install block at the end. Then bump `VERSION` in `sw.js`.
- The Nomad Café house ad links with `utm_source=slothdoku`.
- Trip order: story (50 levels), then `SECTIONS`: World Tour (Canada to Colombia), Eurotrip (UK to France), The Slow Pour (Denmark, Spain, Portugal, Mexico, Cuba, Sweden, Finland, the Baltic Hoops side quest in Lithuania and Latvia, Iceland, then Home to Canada, following Matthew's real trips). Each country in `COUNTRIES` has 5 beats and 5 `NOTES` quiz questions (`TOUR_LEN`). Keep Mocha's gender open: no pronouns or gendered words aimed at Mocha.
- Quiz rules: travel questions (`NOTES`) need plausible wrong answers of the same type as the right one, the answer shouldn't appear in that stop's story, and no guess-the-number or year questions. Marketing questions (`TRIVIA`) can be easy.
- Economy: each level has a coin cap. `SAVE.earned` holds the best total paid on a level, and a replay only pays anything above it, shown as an "Already earned" line. Trivia pays no coins on replays. Shop prices are multiplied by 1.5 in one place, right after `PRICE`. `shelfAt()` releases at most one new shop item or fur per level, starting in the stop named in `SHOP_AT` / `FUR_AT`. Story chapters stock generic items and furs. Each country has its gift plus one souvenir for sale, nothing else. The Solid gold fur is the one exception, at the end of the World Tour.
- Perfect levels: 3 stars, no mistakes, no hints, speed not required (`SAVE.perfect`, gold squares in the replay grid). Every story level perfect unlocks the Gold bar, which can be traded free for the Solid gold fur, even before level 105. Every World Tour level perfect unlocks the Gold passport.
- Levels: the `Levels` tab (`openLevels()`) replays a section, a country or chapter, or one level, but only what this game has reached. Your real progress never moves back.
- Napsack: `renderCloset()` shows one category at a time (Head, Face, Neck, Paws, Fur, Gifts) in a compact grid.
- Start screen: `openStart()` opens on launch and from the ⌂ button: continue, Levels, training, or start over. Starting over hands back coins, items, stamps, stars, best times and today's puzzle, and locks Levels again.
- Sloth Training: `TRAIN` and `openTraining()`, optional, opened from the start screen or the How to Play card, outside the level count. Three Beginner and four Advanced lessons. Players only do the taught step, then the board finishes itself. The hooded teacher is revealed as Brother Bean after all seven lessons unless he's already been met.
- Secret character: **Brother Bean**, an old monk sloth drawn in the game's own style (`beanSVG()`: Mocha's face with grey-brown fur, closed eyes, a rust robe and the mala). He visits once, ever, if the player sits still for 60 seconds with no dialog or scene open, and gives Mocha the secret `mala` neck item. `?bean=1` calls him anyway. Fortunes live only in the website's easter egg (`assets/brother-bean.png`), not in the game.

## The cookbook
- `cookbook/` is "The Joy of Not Cooking", Matthew's free library of Claude skills. Plain HTML, not a Claude Design template, so it is safe to edit normally. Live at `/cookbook`.
- `cookbook/index.html` is the cover plus the recipe list. Each recipe is its own page, e.g. `cookbook/sauce-extractor.html` (live at `/cookbook/sauce-extractor`). `cookbook.css` and `cookbook.js` are shared by every page. Always link with full paths starting `/cookbook/`.
- The skill text lives in `cookbook/recipes/NAME/SKILL.md`. The recipe page loads it into the copy box by itself, so edit the `.md`, not the HTML. The download is `cookbook/downloads/NAME.zip`: after changing a `SKILL.md`, rebuild it from inside `cookbook/recipes/` with `zip -r ../downloads/NAME.zip NAME`.
- A public recipe must work for a stranger: none of Matthew's names, clients or private IDs, an optional "About me" block that falls back to what Claude already knows, and no step that only works in his setup. Keep the frontmatter `description` under 200 characters.
- To add a recipe: copy `sauce-extractor.html`, change the name, promise, facts, ingredients, method, example and the three `sauce-extractor` paths, then add a row to the list in `cookbook/index.html`. Recipe card order: name and promise, facts (prep time, roast level = difficulty, serves), ingredients, method, the recipe with its copy button, a real example, chef's notes, Coffee Chat button.
- Tracking: PostHog events `cookbook_copy`, `cookbook_download`, `cookbook_cta`, `cookbook_open_recipe`, each with the recipe name. LinkedIn links to a recipe use `?utm_source=linkedin&utm_campaign=steal-my-skill-NAME`.

## Quests and Coffee (was Café Timer)
- `cafe-timer/` is Quests and Coffee, a cosy focus timer, plain HTML. `/timer` redirects there (`vercel.json`). It installs like an app, same idea as Slothdoku: `manifest.webmanifest`, icons (master: `icon.svg`), `sw.js`. Bump `VERSION` in `sw.js` when a picture, icon or sound file changes. The folder, `/timer` link, saved data and PostHog events keep the old name on purpose, so nothing breaks.
- The scene is `assets/cafe/copenhagen-blue.webp` split into three times of day (`gold`, `blue`, `night`) that crossfade as time runs down. `mask.png` marks what is outside the window, so snow falls behind Matthew.
- Sound: `band.js` plays the recordings in `cafe-timer/audio/` (made with Matthew's ElevenLabs Creator plan): `slow-pour.mp3` (music), `cafe-loop.mp3`, `cup.mp3`, `gong.mp3` (end bell). If one won't load, a code-made version plays instead. To add a song, drop the `.mp3` in `audio/` (about -20 LUFS) and add its name to `SONGS`; with two or more, they play in turn and the Next record button shows. Café sounds sit about 13 dB under the music (`CAFE`). Only use music Matthew has the rights to: no covers or samples.
- Announcer: original arcade-style voice (ElevenLabs, not a copy of any real game's announcer), files `say-*.mp3`. `say-break.mp3` is gong plus "Time for a break!" and plays when work ends; `say-fight.mp3` is gong plus "Break's over, fight!" for the end of a break. With the announcer off, both are the gong alone. Lines are set in `DAY` (a 3 hour day, one per cup) and `BONUS` (after that) at the top of `band.js`: "Hour one complete" at 1 h, "Final hour" at 2 h, "Legendary" at 2 h 40. "Finish it!" plays 5 minutes before work ends (`finishCall`). No cup line from then on, so a 25 minute session only has "Finish it!"; an hour call or "Legendary" due then waits for the next Start. A softer gong plays when work starts (`Band.open`), not on Resume or for a break; a waiting call follows it. The music dips while he talks (`dip`). The Announcer button turns him off and is remembered.
- Music, Café and Announcer are all on by default and each choice is remembered. The page tries to play as it opens (`Band.awake`). If the browser blocks that, a hint shows and the first tap anywhere starts the sound (`rouse`).
- Cups: every 20 minutes of work today (`CUP`) stacks a cup on the bar (drawn by `cup()`). Stacks are 3 high at most (`EACH`) and fill the 8 places in `SPOTS` in order, so 24 cups show. A cup needs 20 minutes in a row: Reset, a pause over 10 minutes (`WARM`) or a gap over 35 (`GAP`) empties the one being filled (`spill`), but cups already on the bar stay. Normal breaks don't empty it. It starts fresh at midnight. No streaks, on purpose.
- Session length: a slider, 25 minutes to 3 hours in steps of 5 (`#own`), locked while the timer runs.
- Breaks: pomodoro maths in `earned()`. 5 minutes for every 25 worked since the last break, plus 15 each time the day passes another 100 minutes of work (4 pomodoros). To the nearest 5, 30 at most. When work ends it offers that one break. During a break the light runs backwards, from night to sunset.
- The day's work and a running timer are saved in `localStorage` (`cafeTimer`), so closing the app loses nothing.
- PostHog events: `cafe_timer_start`, `cafe_timer_done` (both with minutes and season), `cafe_timer_cup`, `cafe_timer_break`, `cafe_timer_break_done`, `cafe_timer_install`.

## Workflow
1. Make the change.
2. Preview locally: `npx serve .` then open http://localhost:3000 (needs internet for the unpkg scripts and Google Fonts).
3. Check phone width (375px) as well as desktop: no sideways scroll.
4. Commit with a plain-English message and `git push`. Vercel deploys in about 1 minute.

## Don't
- Don't convert the site to another framework or re-export it from Claude Design without asking.
- Don't add huge images: resize to 1200px max and keep them under ~200 KB.
