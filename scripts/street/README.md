# The 3D street (app/street)

Working copies of the scripts that build `app/street/data`. To run them, put them in one folder with `tex/` and `web/` beside them.

1. `wide.mjs` turns the survey into `wide.json` (buildings, roads, trees), `dtm.bin` and `dsm.bin` (ground and roof heights, 1 m). Sources: OpenStreetMap and Environment Agency LIDAR. `osmmap.json` is the detailed OpenStreetMap extract: benches, walls, hedges, playground, parking.
2. `tex.py <dark|buff|slate|flag|tar|brick|ashlar>` makes the stone, slate, paving and tarmac textures. `webtex.py <name>` shrinks them for the web.
3. `scene.py` is the modelled village (Blender 5.3). It reads:
   - `fronts.py` and `fronts2.py`: each modelled wall's windows, doors, shopfront, sign and colours. `x` runs left to right as you face the wall, `z` is height above the pavement.
   - `area.py`: the ground away from the High Street, side streets and kerbs, the park, the stepping stones, walls and hedges, the Methodist church and Greene's.
4. `web.py` (run in Blender) traces soft shading and lamplight, works out where you can walk, and writes `web/street.gz`, `web/street.json`, `web/ground1.png` and `web/ground2.png`. `DRAFT=1` gives a faster build with rough shading.
   For Uppermill, copy those four files into `app/street/data/` and run `node fix-ground.mjs` every time: it repaints a few spots the build gets wrong, and without it a dirt path cuts across Spring Street and stops a car. `check/crossings.mjs` (part `core`) catches it.
   Then `node pack.mjs` (add `lees delph` for those) splits it into `near.gz`, what the first picture needs, and `rest.gz`, which follows; `small.py` makes the half-size pictures for the first view. The page reads only these. `check/pack.mjs` says if they are older than `street.gz`.
5. `web_places.py` is `web.py` cut short: it only writes `web/edges.json`. `node places.mjs web/edges.json ../../app/street/data/places.json` then turns that into the front door of each business. Add a new business to the list in `places.mjs`.
6. `surfaces.py` makes the stone, brick, paving and tarmac now in use (colour, slope and height); it replaces step 2 for those.
7. `three-entry.js` lists the parts of three.js bundled into `app/street/lib` with esbuild.

Read the build output before using it. `IN ROAD nothing` means no post, wall or bollard stands in the carriageway. Each `REACH` line gives how far (metres) the nearest walkable spot is from a place; `NO` means it cannot be reached.

Photographs (Mapillary, CC BY-SA) are reference only. None is used in the model.
Not modelled by hand: anything outside the centre. The country round it is built from map data (see below).

## What the viewer does (app/street)

- `street.js`: the scene, walking, date, time and light.
- `menu.js`: on a phone, the one Menu and what may be on the screen with it. The old buttons keep their ids and are out of sight; each line presses one, and every `play.add()` gets a line by itself. Nothing new goes on the phone's screen. While something is played the body has `sport`, `racing`, `sailing`, `dared` or `balled` (a ball in hand or at your feet), and everything but that game's card and buttons goes.
- `skyline.js`: the mast on Wharmton and the memorial on Pots and Pans from about 150 m to the far side of the map, in one drawing, whether or not their piece of the map is loaded. Its list is `data/skyline.json`, from `node skyline.mjs`: run it after a piece of the map is built again (`CHECK=1` says if it needs it). Only what has a sourced height in `around/landmark-facts.json` is in it: eleven masts and two spires are not, and are drawn near to only, as the map has them, the masts at a guessed 26 m.
- `hours.js`: opening hours, usual and dated ("26 Dec closed"), read from the listings; `node scripts/street/test-hours.mjs` checks it.
- `life.js`: open and closed signs, menus, chalkboards, people and events. It reads the site's own `venues.json`, `events.json` and `food.json`, so a listing change shows up here without a rebuild. Its menu order and hours rules copy `app/js/app.js`: change both together. One-day events, like the Santa Dash, only show on their own date.
- `look.js`: how light becomes a picture. The camera curve is used on every screen. Computers also get soft shade in corners and under things, a slight glow and faint grain. Add `?fine=1` or `?fine=0` to the address to force those on or off. It also draws the leaves on hedges and baskets.
- `weather.js`: fetches the weather from Open-Meteo and draws rain and snow: three days back and a week ahead from the forecast, and earlier days from their record of past forecasts, asked for only when somebody picks one. Other dates, or no internet, get an ordinary sky for the time of year and no weather label.
- `climate.js`: the sums. Sun and moon positions, how much sunlight the record says got through, how wet the ground still is, frost, lying snow, mist, and the words on the label. No drawing, so `node scripts/street/test-climate.mjs` can check it against real days.
- `sky.js`: sky colours, three heights of cloud, the moon, sunlight and moonlight, exposure through the day. `stars.js`, `heavens.js`, `moon.js`: the night sky (see "The night sky"). `air.js`: haze, fog, mist and passing cloud shadows, shared by everything drawn. `damp.js`: what wet, frost and snow do to the ground.

Weather, for anyone changing the street:

- `STREET.U` has `uWet` (damp), `uPool` (standing water), `uRain` (falling now), `uFrost`, `uSnow`, `uTyres` (snow left on the road), and `uWind.w` (gust, 0 to 1). `STREET.wx.force(code, { cloud, wind, rain, frost, lying, ... })` sets any weather; `force(null)` goes back to the record.
- `air.js` rewrites three.js's own fog and sunlight lines as the programs are prepared. If three.js is updated, look at fog and cloud shadows first.
- From the record: cloud at three heights, sunshine and daylight, rain, showers, snowfall and depth, visibility, wind and gusts, temperature, dew point, ground temperature, drying power. Worked out by us from those: puddles, how fast roads dry, frost, snow left on the road, valley mist, when a shower passes inside the hour, and where each cloud is.
- Open-Meteo is free without a key for sites with no adverts or subscriptions, under 10,000 calls a day, and asks for a link beside the weather. It is in the clock panel and in "About this street". Adverts or paid membership on the site would need their paid plan.

## Guesses

- Beer gardens at the Hare and Hounds and the Commie: the position is from OpenStreetMap and aerial views. The layout of tables, shelters, lights and the outdoor bar's shape is a guess.
- The High Street bridge: the river's line and level are surveyed. The arch's shape is a guess.
- Christmas lights on the Hare and Hounds' eaves.
- The Conservative Club: the front, its one door and the flagpole are from a 2026 street photo. The lawn's slope and the garden tables are a guess.

## Side roads in Lees and Delph (`village-roads.mjs`)

`node scripts/street/village-roads.mjs lees <work folder>` reads the map and survey file that `village-vdata.mjs` made and the ground plan the model was painted from, and writes `app/street/data/<village>/roads.json` and `steps.json`. It first checks that the map lines up with the model along the main street (0.11 m out at most in Lees, 0.28 m in Delph) and stops if it does not. Every opening is measured on the ground plan, so nothing is typed in by hand. Run it again whenever a village is rebuilt.

`app/street/openings.js` uses the result when a village has `openings: true` in `villages.js`: it curves the kerbs round each opening, joins the pavements and yellow lines, lays each side road to one even slope as it meets the main street, kerbs the short side pavements that were only painted, takes away paving that ran across a road, and keeps grass out of the flags. Uppermill does not use it.

Uppermill was modelled before that, so its missing side pavements are lines of data: `runs` and `aprons` in `villages.js`, drawn by `app/street/runon.js`. A run carries a raised pavement on, with its kerb, where the model only painted one on the ground. An apron is tarmac across the mouth of a road where the model had pavement (Bridge Street). Both answer for the height underfoot.

To check a village: `node scripts/street/check/world.mjs "http://localhost:8130/street/index.html?still&v=lees"`. Reasons in `check/known.json` carry a `village`; one without it is for Uppermill.

Roads, steps and crossings: © OpenStreetMap contributors, ODbL. Heights: Environment Agency LIDAR, Open Government Licence v3.

Guesses: that every named side road has give way lines and that yellow lines turn the corner with the kerb wherever the main street has them; the corner radius (2.4 m, less where the pavement is narrow); that a yard or drive has neither. The junction at Athens Way in Lees is drawn without give way lines because its layout is not known.

## Getting in and out

`app/js/app.js` reads `street/data/places.json`. If it is there, the main map shows "Walk Uppermill in 3D" and each listed place gets a "See it in 3D" link (`street/index.html?at=<place id>`, handled by `life.visit`). Without the file neither appears, so the map can be published without the street.

## The country round Uppermill (`scripts/street/around/`)

It is built in tiles: boxes that touch and never overlap, listed in `tiles.json`. `home` is Uppermill and the hills beside it, and its files lie in `app/street/data`; the others lie in `app/street/data/r/<tile>/`, the same files in the same format. A tile is worked out from the map and the survey 60 m past its own edge, always in the same order, and then cut, so the row of points two tiles share is the same in both.

Downloads (about 200 MB a tile) stay outside the repo, in a folder you name. From anywhere:

1. `node <repo>/scripts/street/around/get.mjs TILE DOWNLOADS` fetches the map (OpenStreetMap) and 1 m heights (Environment Agency). It stops after four minutes: run it again until it says `all here`. It fetches nothing that is in the folder already, in squares of any size (`up-*.json` or `osm_*.json`, and `l-dtm_*.tif`, `l-dsm_*.tif`). `DOWNLOADS` can be several folders with commas between: new files go in the first.
2. `node <repo>/scripts/street/around/build.mjs TILE DOWNLOADS [OUT]` builds the tile: half a minute to three minutes, up to 2 GB of memory. With no `OUT` the files go into `app/street/data`. `--top` adds `top.png`, a picture from above to check by (do not publish it). It runs `around2.mjs` (ground, roads, houses, walls, trees; `kerbs.mjs` keeps the drop at every kerb: `around.json`, `around.gz`, `around1-3.png`, `cover.png`; for home also `far.gz`, `far.png`, `routes.json`), `clutter.mjs` (bins, poles, wires, names, speed limits), `alive.mjs` (parking bays, paths people walk on, fields for sheep) and `steps.mjs`. Each can be run on its own the same way.
3. `node <repo>/scripts/street/check/tile.mjs TILE` (or a folder, and a box `x0,x1,z0,z1` for part of it) tests the tile against `RULES.md` from its files, in a few seconds and without a browser. `check/plan.mjs TILE OUT.png x,z x,z ...` draws small plans of the spots it lists.
4. `node <repo>/scripts/street/check/seam.mjs TILE_A TILE_B [FOLDER_A FOLDER_B]` proves that two tiles that touch agree along their edge.

Houses the map lacks: `node <repo>/scripts/street/around/houses.mjs TILE DOWNLOADS`, before building. It reads Ordnance Survey OpenMap Local (the file says where from), keeps the blocks that the map does not have and the survey sees standing, cuts them into houses and writes `facts/os-<tile>.json`. The page has to credit it.

What the build does so that a new tile keeps the rules, wherever the map data leaves it open:

- a road moves over, or narrows, where a wall or a house stands closer than its width; a lane a car may use is never drawn under 3 m wide unless walls make it so;
- pavement stops at the first wall or house, and a kerb alone runs on where there is no room for paving; there is no kerb across the mouth of a lane or a private road; the kerb runs up to a bridge's own;
- a bridge, and the road each side of it, take their height from the survey of what is on top, because the ground survey has bridges taken out;
- signs, poles, bins, benches and stops that would stand in a road stand beside it;
- where trees hide a bridge's end from above, its height is the line of its own deck, and the ground beyond is a straight line to the first good survey;
- a roof on posts (`building=roof`) is not a house: it is listed under `canopies` in `around.json` as `[ground, top, x, z, ...]` for the page to draw;
- **guesses:** a road that stops with nothing there gets a fence across its end; roofs steeper than .64 a metre across are taken as a badly seen eave and flattened by lifting it.

For a quick trial, give a box in place of a name: `node build.mjs 0,400,700,1000 DOWNLOADS OUT`.

Things in a tile's files, for whoever draws them: a building, tree, lamp, post, stop, gate or bay is in one tile only, the one its middle is in. Roads, kerbs, walls, rails and canal are cut exactly on the edge. `roads` have the map's way `id`. `water` is ponds and reservoirs as level sheets (`y`, outline, triangles), with their bed 1.5 m down. `cover` says where its own first dot is (`x0`, `z0`). You can walk from tile to tile, so ground with no tile loaded must count as closed; only the outside of them all is shut.

### Sports pitches (`around/pitches.mjs`, `around/pitch-facts.json`)

- `node scripts/street/around/pitches.mjs` turns every pitch on the map into one true rectangle and writes `app/street/data/pitches.json`, which the page draws and plays on. `build.mjs` runs it after a tile; on its own it takes seconds, needs no downloads, and changes nothing the second time.
- `pitch-facts.json` says what the outline alone does not: the name of the ground, the size of the playing area and its goals, which are club grounds, and where each fact came from. To add a pitch the map lacks, add a line with a `rect`; to leave one out, a line with a `skip` and why. Never add one whose exact place is not known.
- It also puts right what stands in the way in the tile's own files: trees within a metre of the lines go, a yard painted over grass goes back to grass, and `level` makes the ground even where a field is newer than the height survey.
- `check/pitch.mjs` (seconds) finds anything in the way of one, and `check/kick.mjs` (about a minute) kicks 9,000 balls on them, both from the files alone. `check/ball.mjs ADDRESS PIECE` does it in the page, on the ground, goals and ball that are really drawn.
- In the page: `pitches.js` draws them as you come near, `flight.js` is how a ball moves, and `ball.js` is the ball, the kick, the scores and the challenges. A football or a rugby ball is kicked; a basketball is picked up, carried, dropped or shot (hold for power), and stays where it was left. All three are fetched after the first picture, the ball only near a pitch.

### Where the trees stand (`around/plant.mjs`, `around/treerules.mjs`, `around/carparks.mjs`)

- `node scripts/street/around/plant.mjs` (two or three minutes, `--try` writes nothing) moves every trunk out of a wall, fence, building, road or sett, and off the tarmac of a car park: at the edge on to the verge, further in into a bed of its own ground, where the bays it touches go. `build.mjs` runs it last. It changes nothing the second time. A tree it has taken out is gone from the file: to try other figures, start from the trees as the tile was built.
- The figures are in `treerules.mjs`, which `check/trees.mjs` reads too. `carparks.json` is the outline of every car park, baked from the map by `node carparks.mjs all DOWNLOADS`.
- **Guesses:** a tree over 10 m may move 3 m and not 2; what the survey saw under 4 m high, more than 2 m inside a car park, is taken for a van and not a tree; a bed is 3.2 m across, and trees within 8 m of each other share one.

### Golf, tennis, bowls, cricket and skating (`around/games.mjs`, `around/game-facts.json`)

- `node scripts/street/around/games.mjs MAP.json SPORTS.json` takes two OpenStreetMap downloads (everything tagged `golf=*` round the two courses and the range; bowling greens, cricket grounds and nets, and the skate park) and writes `app/street/data/games.json`. With no files, as `build.mjs` runs it, it only mows the fairways and the range in a tile that has just been built.
- `game-facts.json` holds the names, what the club's card and the newspapers say, and where each fact came from. To add a green or a ground, add a line with its OpenStreetMap way.
- In the page: `sports.js` puts up flags, tees, bays, nets and ramps near you and offers Play; each game is a file of its own (`golf.js` with `golfball.js`, `tennis.js`, `bowls.js`, `cricket.js`, `skate.js` with `park.js`), fetched when somebody plays it. `sportkit.js` is what they share with the ball, and makes the shapes the cut-down three.js lacks. Leaving a game puts you back where you pressed Play.
- **Cricket:** three overs, or out three times. Tap Hit as the ring closes; out in the middle, touch the small plan of the field (or drag, or use the arrow keys) to choose where to hit it. The middle is offered from mid April to the end of September, the nets all year. The boundary is the ground's own outline in the map. The rules are numbers alone (`makeInnings` in `cricket.js`), and `check/games.mjs cricket` plays a careful, an ordinary and a careless batter through thirty innings each.
- **Guesses:** where the quarter pipe, bank, jump box and rail stand at the skate park and how big they are (a founder says those are what is there), how the bays look, how wide a fairway is where the map has none, and that a cricket pitch lies along the map's x.
- `check/walls.mjs [spots]` (a minute, no browser) goes over thousands of walls, fences and hedges on foot, from both sides, with the page's own `vault.js`: nothing through a house, water or the railway, room and a way out where you come down, nothing set off by walking along beside one, and a smooth crossing. `low.mjs` makes `data/low.json`, what is low enough in the middle of Uppermill; run it again when that model is built again.
- `check/early.mjs` (a minute, no browser) holds back pieces of the map, as a slow connection does, and goes to every game: nothing may be offered or begun before its ground has come, and everything laid down has to be within half a metre of it. It also says when `far.json` and `far.gz`, the far hills, were not made together. Ask `AR.stands(x, z, r)` before laying anything for good: `AR.land` and `AR.surf` always answer, ground or no ground.
- `check/games.mjs` (a minute, no browser) goes round every hole on the real ground, bowls on every green, and works through the scoring. For bowls it also has a careful, an ordinary and a careless player play the page's own game thirty times at each level: on Easy the ordinary one should win about two in three. `check/sport.mjs ADDRESS golf` plays them in the page by the buttons.

### Walls beside the roads (`around/walls.mjs`, `around/roadsides.json`)

- OpenStreetMap has a wall, hedge or fence on only part of the roadside: 1 to 7% of it in Grasscroft, Lydgate, Springhead and Lees, 18 to 34% in most of the rest. `around2.mjs` lays the mapped ones first, then `walls.mjs` goes along both sides of every road, a metre at a time, and adds what is missing. A mapped wall that the pavement was drawn over moves to the back of the pavement, 1.3 m at most.
- It adds a wall where the 1 m height survey sees a thin raised line of 8 m or more, a retaining wall (`r`) where the ground behind goes up 1 m or more, and a low garden wall (`g`) where the line is under .75 m and a house stands close behind. A plain wall is `w`.
- **Guesses:** where trees hide the ground beside a country road with a class of its own, a wall is assumed; every house behind a low wall gets a way in, and a very long wall now and then a field gate, at places drawn by lot. Heights are the usual ones for the kind (1.1 m, or .8 m for a garden wall), not measured.
- **How sure it is.** The survey cannot tell a clipped hedge from a wall. Tested on 60 street photographs that were not used to make the rule: they show a wall on 58 sides of the road; the map alone drew 18 of those, and 44 are drawn now. Of the 40 walls the rule itself added there, 26 really are walls (65%), 9 are a hedge or a fence, and 5 are open or a house front. On the 65 photographs it was tuned on it did better (29 of 41), so take the 65%.
- `around/roadsides.json` is what those photographs show on each side of the road, read by eye. It beats the rule for the 15 to 20 m each one covers, so 55 of those 58 walls are now drawn, and the 65% is for everywhere else. To add a place, add a line and build its tile again. It must not go in `facts/`: the houses added from `facts/` are numbered by the order of the files there, and one more file changes the stone of hundreds of them.
- `known` in the same file lists walls that are certainly there, with their two ends. They are laid at the back of the pavement even where the map has a car park's tarmac right up to it, which the rule would otherwise keep clear.
- No wall is put on a road, pavement, path, yard or water, in a gateway, at a bus stop, in front of a shop, a pub or a listed place's door, or where a village's visitors are put down. Where a photograph shows a wall in front of a pub it is drawn, but never across the door.
- After building tiles run `signs.mjs`: name boards need a free bit of verge, and a new wall can take it.

### The ordinary houses (`app/street/houses.js`, `around/homes.mjs`, `facts/homes.json`)

- `facts/homes.json` is what street photographs show: 321 photographs on 244 streets, each with what stands on its left and right (wall, and kind of house). To add a street, add a line.
- `node scripts/street/around/homes.mjs` spreads that to the buildings and writes `app/street/data/homes.json`: two letters a building, in the tile's own order. It takes seconds and needs no downloads. `build.mjs` runs it. If a tile was built since and it was not run, the page says so in the console and falls back to a rule.
- How sure it is, of 15,273 houses: 1,495 are in a photograph, 379 are in a row with one that is, 123 are in a listed building's entry. The other 13,276 are guesses: 2,150 from like houses on the same street, 3,096 from like houses within 170 m, 8,030 from the shape of the plan and the wall the map or the district gives.
- Kinds: `w` weavers' cottage or old farmhouse, `v` Victorian row, `e` row with bays, `i` 1920s to 1940s, `p` 1950s to 1980s, `b` bungalow, `s` bungalow with rooms in the roof, `n` since about 1990.
- `houses.js` has a set of proportions for each kind. A row shares its habits (heads, sills, tiles, gutters); each house in it has its own door, frames, shade and curtains. All of those are drawn by lot, seeded by the building, and are guesses. So are hipped roofs, garden walls, hedges, drives, aerials and where a side window goes: they follow the kind of house, not a photograph of that one.
- Close to, openings are holes in the wall with the frame set back. Further off the same plan is drawn flat in one mesh, with the same colours. `shade` packs a house's own warmth and lightness into one byte that the stone, brick and roof paints read (`uHouse` in `street.js`).

### Facts (`around/facts/<area>.json`)

What somebody local, a photograph or a listing tells us, over the top of the map. `facts/example.txt` shows every part. All are optional, and each entry has its source, or `guess`, in `src`. Points are `[x, z]` in the scene. All the files are read for every tile, so two that touch are told the same.

- `buildings`, by OpenStreetMap way id: `n` name; `s` wall: `dark` old gritstone, `buff` lighter stone, `brick`, `render`; `st` storeys; `e` and `r` eave and ridge in metres above its ground, in place of the survey's; `hand` the area's own module (`app/street/r/<area>.js`) draws it: its whole outline is the one entry in `q`, and its walls still stop you; `gone` leave it out. In `around.json` a building with facts has `id`, and `f` for storeys.
- `zones`: a shape, and the share of each wall in it (`mix`); `k` keeps it to some kinds of building. A building's own fact or a material on the map beats a zone, and a later zone an earlier one. Which house gets which goes by its id, so it never changes.
- `roads`: `w` whole width in metres, `side` pavement: 0 none, 1 left, 2 right (as the map draws the way), 3 both; `skip` leave it out.
- `tags`: corrects any tag of a way or node; `null` takes one off. `skip`: ways or nodes to leave out altogether.
- `add`: something the map lacks, with map tags. One point is a node; `closed` is a shape. A building here can have the keys of `buildings`, and an `id` of your own.
- `poles`: which side a street's telephone poles stand (1, -1, or 0 for none).

The villages on the "Go to" list are typed into `app/street/data/r/villages.json`: the middle, how far it reaches, and where you are put down. The arrival names, the road signs and the miles on the finger posts all hang on them. After changing that file, or building a tile again, run `node scripts/street/signs.mjs` and then `node scripts/street/check/villages.mjs`, which holds each middle to OpenStreetMap's own point and each set-down to a real road.

`node scripts/street/check/joins.mjs ADDRESS` measures the line where the middle of Uppermill, a model of its own, meets the map round it, on every road that crosses it: the step in the road and the pavements, and how far each kerb jumps sideways. The country's ground is brought to the model's level there (`joins` in `around.js`), and the model's side pavements are carried to the line by `runs` in `villages.js`; after changing a run, run `node fix-ground.mjs`. Lees and Delph have no such line.

`node scripts/street/check/crossings.mjs ADDRESS [EDGES]` drives a car over every road that crosses the edge of a piece, of the hand-built middle of Uppermill, or of the centres of Lees and Delph, both ways, and lists any that stop it or have a step over 5 cm. All of them take longer than one run allows: name a few edges at a time (`home+greenfield-1,core`). `LIST=1` only lists them.

The rules every part of this world must keep are in `RULES.md`; `node scripts/street/check/world.mjs` tests them (start the preview first). Run it before anything is published.

`node scripts/street/check/joined.mjs` (half a minute, no browser) puts the three village models together with the page's own lines and proves two things about what shares a draw: nothing the country cuts or takes stays on the screen, and shapes that lie in one plane are still drawn in the order of their paints. Run it after a change to a village model, a paint, or `build.js`.

What is real and what is a guess:

- **From the map:** roads, paths, canal, locks, railway, walls, fences, hedges, buildings and their heights, trees, bus stops, litter and grit bins, electricity poles, speed limits, street names, stiles and gates, rock edges, the line of every named route and who may use it.
- **From the survey:** the hills, the war memorial's place and the shape of the Pots and Pans stone.
- **Worked out by rule:** the roadside walls the map lacks (see above: about two in three are walls in life, most of the others a hedge or a fence), where heather, bracken and moor grass grow (height, slope and size of field), each field's shade of green, loose boulders, the far fields' walls, where finger posts and markers stand.
- **A guess:** walls where trees hide the roadside, and the ways in through garden walls; the memorial's height in the model (8.9 m) and the detail of its base, every mast but Wharmton's (its height, 26 m, and that it is a lattice), the kind of each stile and gate, the posts' wording.
- **Placed by rule:** telephone poles and their wires, green cabinets, wheelie bins, the two speed-reading signs, loose stones, ivy, weeds, moss, chimney smoke, house doors, windows and which rooms are lit.

Viewer files: `around.js` (ground, roads, houses), `country.js` (far hills, moor plants, memorial, rocks, stiles and gates), `routes.js` (the Routes button, the way on, finger posts and markers), `clutter.js` (street furniture), `wild.js` (stones, ivy, smoke, birds, ducks), `grass.js` (grass and leaves), `extras.js` (boat, flag, bus stops), `sound.js` (all sound is made in the browser; there are no recordings).

### Describing a real building (`app/street/describe.js`, `data/r/<piece>/real.json`)

A real building is written down as data and drawn by one builder, so the next one needs no new code. The data sits in the folder of the piece it stands in and is fetched with that piece, never at the start. A description beats anything else that draws the same building. Copy the entry nearest to yours in `data/r/greenfield-1/real.json` and change the numbers.

1. **Find it.** Take its number from OpenStreetMap and run `node scripts/street/around/roofs.mjs TILE DOWNLOADS NUMBER`. It lists each wall of the outline, then the survey's height for every metre back from the front. Roof ridges, eaves and where one block ends and the next begins can be read straight off it. Give a wall's number as a fourth argument to measure from that wall.
2. **Look.** Find two or more dated photographs (Geograph, Commons, Mapillary, the owner's own site) and use the newest. They are for looking only: none goes in this repository. `scripts/street/around/flatten.py` turns a slanting picture of a wall square on, with a metre grid over it, from four or more points you know. Windows can then be read off in metres.
3. **Write it.** `front` is the two ends of the front wall, left then right as you face it. `level` is the height of nought: use the door step. From there `u` is metres along the front, `v` metres back from it and `y` metres up.
   - `blocks`: each has `u` and `v` (from, to), `eave` (one, or front and back), `ridge`, `ridgeAt` (how far back the ridge is), `run` (`"v"` if the ridge runs front to back) and `roof` (`gable`, `hip`, `lean`, `flat`). A block that sits at an angle has its own `line`, two points like `front`.
   - `is` is the walling: `dark` (old gritstone), `buff` (cleaned stone), `brick`, `render`, `dash`, or a paint name or `#rrggbb`. `shade` is its warmth and lightness, 0 to 1; `course` under 1 makes the stones smaller; `quoins` its corner stones; `corbels` the gap between gutter brackets. All may be said once for the building and again for a block. `above` is the walling that shows over a lower roof beside it.
   - `kinds`: windows that repeat, once each: `w`, `h`, `lights` (openings side by side), `panes` (across, up) in each light, `style` (`sash`, `pair` of casements, `top` light), `frame`, `trim` (what the surround is made of) and the widths of its `jamb`, `head`, `sill` and `mullion`.
   - `walls`, by `front`, `back`, `left`, `right`; each is measured from its own left end as you face it from outside. Things cut into it: `win`, `door`, `shop`. Things put on it: `sign`, `hang`, `lamp`, `pipe`, `awning`, `bay`, `porch`, `basket`, `band`, `plate`, `vent`, `slab`. A window's or door's `at` is its middle and its sill; give a list to repeat it. A sign's `at` is left, right, bottom, top.
   - `stacks` are chimneys. `yard` is what stands outside: `terrace`, `steps`, `rail`, `table`, `tub`, `post`, `banner`, `thing`.
   - `place` is its id in the listings, and `main` marks the door you arrive at.
   - `sources`, `seen` (the date of the newest photograph) and `guesses`: what you could not see. Mark a guessed window or door with `"guess": 1` too.
4. **Check it.** `node scripts/street/check/real.mjs TILE DOWNLOADS` needs no browser. It fails on a window past the end of its wall or above its eaves, a sign over a door, two things in one place, a wall or colour that does not exist, a window behind the next block, and a block outside the outline. It also tells you where the roof is over 0.6 m from the survey.
5. **Finish.** The first building in a piece also needs `"real": 1` on the piece's line in `data/r/tiles.json`. Give the building `"hand": 1` in `around/facts`. For a listed place run `node scripts/street/doors.mjs`, which moves its name sign and arrival spot to the door. Then stand where a photograph was taken and compare.

Only our own lettering and simple marks go on signs: no brewery's or maker's badge. Not covered yet: curved walls and round towers, dormers and roof lights, hipped or broken roofs that meet in valleys, lettering cut into stone, painted timber framing, ivy, and more than one walling on the same wall.

### One world from several tiles (`world.js`, `centres.js`, `places.js`, `gate.js`)

- `world.js` holds the tiles in `data/r/tiles.json`. A tile is fetched at 800 m (420 m on a phone) and let go at 1,500 m (850 m). Each tile is drawn by its own `makeAround`, and everything that asks about the ground (`land`, `surf`, `room`, `car`) goes through the world, so nothing needs to know which tile it is in. A tile that cannot be fetched is tried again, and the rest stays as it is.
- An area's landmarks are `r/<area>.js`, exporting `landmarks(kit)` as `landmarks.js` does. They are matched by the building's number in the map.
- `centres.js` stands the hand-built centres of Lees and Delph in the country at the place given by `data/r/centres.json`. The country gives the ground and the roads; the centre gives buildings, shop fronts, lamps, wide pavements and yellow lines. After either of the two changes shape, run `node scripts/street/centres.mjs` (four minutes). `?v=lees&alone` still opens a centre as its own page, which is what its walk test needs.
- `places.js` is the Go to list, the name as you arrive, and the road signs. The villages are typed in at `data/r/villages.json`; where each sign stands is worked out from the map. **After any tile is built again run `node scripts/street/signs.mjs`** (ten seconds).
- `gate.js` keeps anything new hidden until the graphics card is ready for it. Put new things in the scene, or in a group that is in it, and the rest is done for you. In a test, `STREET.gate.all()` shows everything at once.

### What moves (`folk.js`, `people.js`, `cars.js`, `traffic.js`, `transport.js`, `beasts.js`, `nearby.js`)

`life.js` starts them all. `folk.js` draws the people and works out how a leg moves so the standing foot stays put; `people.js` decides who is out, where they go and what they do; `cars.js` draws vehicles; `traffic.js` drives them and parks them; `transport.js` runs the buses and trains by the timetable; `beasts.js` is dogs, sheep, the cat and prams; `nearby.js` makes the sounds that come from a place. Lees and Delph get the people only.

- **Published figures:** traffic is the Department for Transport's count point 7435, A670 Uppermill (15,335 motor vehicles a day in 2025: <https://roadtraffic.dft.gov.uk/manualcountpoints/7435>). Buses and trains: see below.
- **From the map:** car parks, paths, crossings, bus stops, the railway.
- **Guesses:** how traffic spreads over the day, how many people are about at each hour, who they are, which bays are full, cars outside houses, which fields have sheep, how a bus slows and pulls away between its timed stops.

Credit: © OpenStreetMap contributors (ODbL); Department for Transport road traffic statistics (Open Government Licence v3.0); contains Transport for Greater Manchester data (Open Database Licence v1.0) and public sector information licensed under the Open Government Licence v3.0; Environment Agency lidar (Open Government Licence v3.0).

### Buses and trains by the timetable (`timetable.js`, `transport.js`, `stopboard.js`, `data/buses.json`)

- `scripts/street/timetable.json` is the timetable as gathered: every bus that touches the map, from TfGM's open data, 31 December 2026 to 2 October 2027, and the trains that stop at Greenfield. Trains that pass, and goods trains, are left out on purpose: the file they come from has no stated licence.
- `node scripts/street/buses.mjs` lays every route on the map's own roads and writes `app/street/data/buses.json`, in a minute or two. **Run it again after any tile's roads or stops change**, and look at the report it prints. The few turning places the map paints but does not list as roads are typed into `scripts/street/turns.json`. It ends with `buses-wide.mjs`, which finds the bends where a near wheel would leave the tarmac and how far the bus has to swing out there. To put in a new timetable, give it the path of a new gathered file.
- `timetable.js` works out where every bus is at any second and what comes next at a stop, with nothing drawn. `transport.js` puts the ones near you on the road and holds what other parts of the map may ask (its first lines say what). `stopboard.js` is the sign over a stop, the list it opens and the notice at Greenfield station.
- `node scripts/street/stops.mjs` then puts right every stop that stands in a wall, a house, a tree or the road, over the road from its buses, or twice, and writes `app/street/stopfix.js`, which the page lays over the map's list and the timetable's. `node scripts/street/check/stops.mjs` checks the result and the challenge flags, in half a minute. Run both after the one above.
- `node scripts/street/check/buses.mjs` checks seven kinds of day against the timetable, that every bus keeps to its road, and that no train runs while the line is shut. No browser, about twenty seconds. Run it after either file changes. `node scripts/street/check/buses-drive.mjs` then drives the buses among the traffic beside twelve stops, two of them by the edge of the map,, and through two races, with nothing drawn: no bus may touch anything, jump, stick, or come and go in plain sight. About a minute, more on a busy computer.
- After 2 October 2027 the stops say the times have run out and no bus runs. The trains stop after 15 May 2027 in the same way.


### What is switched off, and one thing at a time (`off.js`, `turn.js`)

`off.js` lists everything that can be switched off in one place: the camera, the riddles, the narrowboat, bowls and cricket. All of them are on. Change `true` to `false` to take one off the map, and try one that is off with `?try=boat` in the address. `turn.js` sees that a race, a round, a game, the challenge with a ball and the dinghy never run together: a new game must `turn.add` how it is stopped and `turn.take` when it begins.

### Races, stunt jumps, the tractor, the narrowboat and the paraglider (`race.js`, `jumps.js`, `rivals.js`, `machines.js`)

All of it is fetched after the first picture, and none of it is drawn or counted unless you are near it or using it.

- **Courses** are in `app/street/data/race.json` and are worked out by `node scripts/street/courses.mjs` from the points typed at its top: it finds the way along the map's own roads, and the start, gates and closed side roads. Run it again if roads change. Medal times are kept: gold is what the test driver takes, plus 7 per cent.
- **On foot, by scooter and up the hill by bike** (`puff.js`): the way on foot is found over the ground itself, through the real gaps in the walls. Flat out uses up your breath and easing off gives it back; the electric scooter does not tire. `node scripts/street/check/foot.mjs` does each course as four people would, without a browser, in under a minute; `check/footpage.mjs` does them in the page, where the tables, posts and steps are. `check/passed.mjs` stops you in the middle of every race, by car and bike too: the others must go round you, and if you are off the course or stuck you must be offered the way back.
- **Ramps** are in the same file, one line each: where, which way, how long and high. A new one needs open ground to run up, fly over and land on; `check/ramps.mjs` tells you.
- **Closing roads:** `traffic.shut(on)` takes the moving and the parked cars off a stretch and `traffic.open()` brings them back out of sight; `people.shut` does the same for people on the carriageway. `node scripts/street/check/after.mjs [COURSE] [end,stop,walk,away] [390x844]` runs a race, ends it each way, watches what comes and goes in the picture, and races again, without a browser. `node scripts/street/check/comers.mjs [844x390]` does the same for the people, at eleven places. A test page with `?still` has no traffic until `STREET.life.frame` has been called for a while: wait for `STREET.life.traffic` that way before believing "no cars".
- **Rivals** follow the course line at a share of the test driver's own time (`LEVELS` in `rivals.js`). When the race is over the cars drive on in the traffic's own lane, the riders pull up past the line, and each goes only when it is out of the picture.
- **The back lanes** the car may take besides the roads, and the private ways it is turned back from with a message, are in `app/street/data/lanes.json` (`lanes.js`). Run `node scripts/street/around/lanes.mjs all DOWNLOADS`, with every tile's downloads, after building any tile: 20 seconds, and no tile is built again. Then `node scripts/street/check/lanes.mjs 1/4`, and the other three parts, which drive every lane in and out and push at every private way. Only the car is told of the lanes; traffic, races and the tractor keep to what they had.
- **The tractor** goes wherever there is room for it: tracks, open gates and fields, but not gardens or pitches. **The narrowboat** floats on the `canal` lengths in `around.json` and works the `locks` there; where the map leaves a gap under a road or over the river, `boat.js` joins the two ends. **The paraglider** lands by itself where `open()` says the ground is clear. Moorings and hills are in `app/street/data/machines.json`.
- **The camera** behind the car, the tractor, the boat and the paraglider is never lower than their roof plus 40 cm, however it is dragged, and comes back by itself. `behind()` in `rides.js` is the shared one.

Each has a check that uses it by itself: `check/race.mjs`, `ramps.mjs`, `camera.mjs`, `tractor.mjs`, `boat.mjs` and `wing.mjs` (what to type is at the top of each). The tractor, the narrowboat and the paraglider also have one each that needs no browser and covers the whole map: `check/plough.mjs all`, `check/sail.mjs all` and `check/fly.mjs all 6`. `check/boatview.mjs` goes along the canal and counts what stands between the narrowboat and its camera, both ways and both ways up. The narrowboat is switched off until the Moorgate Street bridge and the ends of the tunnel have openings to go through (machines.js); add `&try=boat` to the address to have it, for `check/boat.mjs` too.

### What they look like (`scripts/street/movers/`, `app/street/data/movers/`)

Two pairs of small files, fetched once the street is up: `cars.gz` and `cars.webp`, `folk.gz` and `folk.webp`. `moverpack.js` opens them. Both are made in Blender:

- `blender -b --factory-startup --python bake.py -- app/street/data/movers` makes the cars. `cars.py` and `sets.py` hold each vehicle as a stack of thirteen outlines and the lines drawn on it (shut lines, windows, lamps, grilles); `shape.py` turns them into a body. `python look.py out.png hatch van` draws them without Blender. The picture holds distances to those lines, not colours, so the edges stay sharp close to. Seats, driver and passengers are worked out behind the glass in `cars.js`.
- `blender -b --factory-startup --python people.py -- MPFB_DATA PACKS app/street/data/movers` makes the people. `MPFB_DATA` is `src/mpfb/data` in <https://github.com/makehumancommunity/mpfb2>; `PACKS` is a folder with each asset pack below unzipped in a folder of its own name. `human.py` shapes the body, lowers the arms, curls the fingers and puts the joints where `folk.js` bends them (`joints.js`); hats, hood, scarf, bags, skirts and coat tails are made there.
- `train.js` is the train, still drawn by code. `santa.js` is the old figure made by code, kept for the Santas.

**Sources.** Bodies, clothes, shoes, hair, beard and skins: MakeHuman's core assets and its packs `makehuman_system_assets`, `shirts01`, `hats01`, `hair01` and `bodyparts05`, only the pieces marked CC0 (<https://static.makehumancommunity.org/assets/assetpacks.html>, <https://static.makehumancommunity.org/about/license.html>). The pictures are kept as light and dark only and dyed on the page. The cars are our own; no make is copied. Number plates are two figures, three letters, two figures, which has never been a British form.

**Colours of cars:** new cars registered in 2025, from the SMMT: 27.6% grey, 23.0% black, 15.2% blue, 13.1% white, 6.3% silver, 5.8% red (<https://cardealermagazine.co.uk/grey-remains-supreme-as-britains-favourite-new-car-colour-but-one-shade-surged/321410>). Guesses: how far older cars lean to silver, white and red; how many of each body there are; how dirty they are; what people wear, and their ages, builds and colouring.

## Trees, hedges, grass and ground

- `trees.py` grows the eight kinds of tree and writes `app/street/data/trees.gz` and `trees.json`: `python scripts/street/trees.py app/street/data` (needs numpy). Outlines, branching and bark follow the Woodland Trust's and Forest Research's descriptions. No photograph is used: leaves, twigs and bark are drawn in code.
- `trees.js` draws them: whole trees near you, pictures of the same trees further off, one fading into the other.
- `hedges.js` stands leaves out of the clipped hedge shapes close to you. `grass.js` tells mown lawn, verge, pasture and rough grass apart.
- `sky.js`: under a full lid of cloud the light comes softly from overhead, not from the sun's side, and brightness was set against photographs of Saddleworth on grey days (Geograph, by way of Wikimedia Commons, CC BY-SA 2.0; looked at only).
- Where a tree stands and how tall it is come from the map and the survey. **Guesses:** which kind it is (worked out from its height, whether it is in a wood, and chance); which gardens are mown; where lawns are worn, mossy or dry; where the gully grates lie (one about every 31 m of kerb); where rushes stand in damp pasture (by the lie of the land); how muddy a field gateway is (worst in winter); what a hedge is made of.
- Joints between slabs are dark grit. `check/world.js` looks straight down at the paving and counts green points (rule 13).


## The landmark buildings (`app/street/landmarks.js`)

Built one at a time from facts, in place of the general rule for houses. Heights are from the 1 m aerial survey, plans from OpenStreetMap. Photographs were learnt from and none is used on the page.

- **St Chad's:** rebuilt 1831 to 1833, tower 1846 to 1847, four stages, clock faces, corner pinnacles (listing 1162501). The survey puts the tower's parapet 22.8 m above the ground. Window and buttress positions on the south side are measured from Geograph photographs. Guesses: the north side, the east window, the foot of the tower.
- **The Church Inn:** two blocks, gable sign, ivy and chimneys from Geograph photographs, heights from the survey. Guesses: the back, and the ground-floor windows on the road side.
- **The hearse house, 1824** (by the church): two bays with pointed arches, coped gables, from its listing. Which way it faces is a guess.
- **St Chad's House, the library:** 1798, front by G. Shaw in the middle of the 1800s (listing 1356384 and a Geograph photograph). Guesses: the wing hidden by the cedar, the ends and the back.
- **The war memorial, 1921:** an angel with her right arm raised and a flower held to her, on a round shaft, a square pedestal and two steps (listing 1467726). Its height is a guess.
- **The Civic Hall and the west side of Court Street:** from Mapillary photographs of March 2023 and November 2026. Guess: the hall's long sides. How far the low front stands out is the map's and the survey's (about a metre and a half), and its right-hand end is level with the hall's side wall.
- **The car park behind the Civic Hall and the small road to it** (`app/street/yards.js`): a local told us of both (1 January 2027). Outline, road, fence and wall are the map's: open to all, no charge, two-way. The slope is the 1 m survey's, made even under the bays beside the bank and the wall. Guess: how the bays lie (the survey caught cars only against the wall behind the hall), and the first fence post, set back 90 cm so that the gateway is as wide as the road. Another car park that should be driven on is another entry in that file.
- **The Farrars Arms, Grasscroft** (described, `data/r/greenfield-1/real.json`): the three-storey house with the door and name board, the two-storey part, the left wing and the dashed house on the right, with black-painted stone surrounds, small-paned white windows, the post sign, the terrace, its railings and steps. From Mapillary pictures of August to December 2026, Geograph 3049356, photographs in a planning file of January 2023, and the survey. Guesses: the back, the ground floor of the right-hand house (behind a hedge), how far the terrace comes forward, which banners are up. The shield on the post sign is our own.
- **The White Hart, Lydgate** (described, same file): the front bay by bay from Geograph 5963392 (November 2018), and its 2023 signs from Mapillary pictures of 30 March 2023; blocks behind from the pub's own pictures from the air and the survey; listing 1356426. Guesses: the right-hand end, the back and the function rooms, and anything changed since 2023. The antlers are our own drawing.
- **Weavers' windows** (rows of narrow lights with stone between): on the listed houses, and as a guess on about two in five of the older stone houses away from the village centre.

Sources: British Listed Buildings and Historic England list entries 1162501, 1067427, 1356384, 1163181, 1356716, 1467726; the listed-building points at planning.data.gov.uk (Open Government Licence v3.0); Wikipedia, "Listed buildings in Saddleworth"; Geograph photographs 3421140, 2670482, 2433032, 2669873, 483904, 5789799, 2379231, 3541445, 2366848, 8268119, 3841029, 948649, 268972, 5970427, 2670539, 2670537 and 6275726 (CC BY-SA 2.0), for reference only.

`tidy.js` takes up pavement, kerbs and yellow lines that the model left lying across a side road. It goes by the ground plan, so a stray one is mended by painting that spot as road in `ground1.png`.

## The night sky (`stars.js`, `heavens.js`, `moon.js`, `data/stars.gz`)

- **Stars:** the 1,609 real ones down to magnitude 5.25 that rise over Saddleworth, with their own brightness and colour, 8 KB, fetched the first time it gets dark. `node scripts/street/stars.mjs hygdata_v41.csv` packs them from the HYG star database 4.1 (<https://www.astronexus.com/projects/hyg>, CC BY-SA 4.0: credited in Help, and our packed file is open under the same licence). The Yale Bright Star Catalogue was not used: NASA's page about it says its copyright is unsettled.
- **How many show:** to magnitude 5.4 on a dark moor, 3.9 under street lamps or a full moon, none through cloud. The three numbers are at the top of `stars.js`. The lamps are the map's own, read where you stand.
- **Planets:** Venus, Mars, Jupiter and Saturn, worked out in `heavens.js` from JPL's rounded orbits (<https://ssd.jpl.nasa.gov/planets/approx_pos.html>).
- **The Milky Way** is made up in its detail and true in its place. It shows only on a clear night with no moon, away from lamps.
- **The moon** is drawn 1.7 degrees across, a little over three times life. At true size it is five dots wide on a phone. Its place, phase, tilt and dark seas are true.
- `node scripts/street/check/stars.mjs` sets the moon, four stars and the planets against the United States Naval Observatory's almanac at seven moments of 2027, in under a second. Run it after touching any of these files.

## The look: railway poster

Since 26 December 2026 the map is drawn like an old railway poster (`app/street/styles.js`): a few flat colours, light sorted into steps, every stone, brick, slate and flag drawn. `?look=real` shows the old realistic look. `KIND` says which colour each material takes and `LOOKS.poster` holds the colours, the sky, and dusk and night. A new material needs a line in `KIND` or it keeps its own colour. Trees come from each piece of the map through `trees.grove`. The other looks in that file were the ones not chosen.

Side roads: `between_walls()` in `area.py` slides a side road to the middle of the gap between houses, and prints what it moved (`SLID`).

## Finds and games (`play.js`, `finds.js`, `cards.js`, `passport.js`, `tune.js`, `giants.js`, `games.js`, `photo.js`, `days.js`)

There is one map and no game mode: the finds are there for everybody. Nothing of them is fetched before the first picture. `play.js` holds the Finds button, its panel, the short messages and the progress (one localStorage entry, `swo-play`); its first lines say how another part adds itself. `finds.js` draws whatever is near and decides when it is found; the others are fetched when first needed.

- **Where things are:** `data/finds.json` (fifty lost sheep, fifteen band instruments, the challenges, the views and where things stand on the two days) and `data/cards.json` (the history cards, made by `node cards.mjs` from `around/facts/history.json`: correct a story there, never in `cards.json`).
- **After moving or adding one:** `node check/finds.mjs`. It needs no browser and takes under half a minute. It fails on anything in a road, a parking space, a wall, water, a building, the railway or somebody's garden, on anything that cannot be walked to, and on an id used twice. It prints how many finds each place has: they are shared out by place, not weighted to Uppermill. `check/ground.mjs` is the part that knows where a person can stand.
- **History cards:** a marker goes to the nearest public spot to its point, and the card says so when that is more than 40 m off. War cards, and any story with a death or an accident in it, get no sound. Five places on private ground keep their markers at the edge of the road (`LOOK_ONLY`). Grains Bar's cards count with Denshaw and Strinesdale's with the nearest village; the hills have a page of their own.
- **The tune:** "Hail Smiling Morn", Reginald Spofforth, 1810 (he died in 1827). First twenty bars, read by eye from the 1835 Boston edition at the Library of Congress: <https://archive.org/details/loc-american-sheet-mus-2023797383-hail-smiling-morn>. Played round the villages on Whit Friday morning: <https://en.wikipedia.org/wiki/Hail_Smiling_Morn>. Who plays which voice, the drums and the triangle are ours.
- **The gentleman’s riddles:** in `data/finds.json` under `riddles`, one for each instrument, in the order he asks them: a tour of every place, not a list round Uppermill. `says` is his rhyme; the instrument’s own `riddle`, the plain clue on the band’s page, is his hint. He stands at `HOST` in `finds.js`, which has to match `tippler` in `villages.js`. He keeps to one (`asked` in the progress) until it is found, then asks the next that has not been. `node check/riddles.mjs` runs the whole chain in about a minute, with no browser.
- **Winning a place:** finding everything in it unlocks a colour, `COLOURS` in `finds.js` (`play.has('paint-delph')`), and Places and prizes lets the visitor choose one. The event `swo-paint` on `window` tells the car; nothing listens for it yet.
- **Challenges (`games.js`):** at least one in every place on the Go to list, in `data/finds.json` under `games`: rounds, sheep to bring in, a run up to the obelisk, and a bus to meet. The traffic is asked about buses in two functions only, `nextBuses()` and `busAt()`: change those if the timetable moves. The sheep keep to the open grass round their ring, measured when the round-up begins, so none can be behind a wall. The best time is kept on foot and riding apart. `par` is about one and a half times the shortest way at a run.
- **Eggs (`eggs.js`):** small things to see beside some history cards, in `data/finds.json` under `eggs`. None goes with a quiet card; the check fails if one does. One with `"off":1` is kept in the data and not shown.
- **Two who belong to the place (`regulars.js`):** somebody blowing big bubbles in Uppermill’s park, on dry, light days from ten to five with the wind under 24 km/h, in some hours and not others (`blowing`); and somebody who gathers the empty glasses outside the Hare and Hounds from six to half past ten (`gathering`), whose hat hangs there by the clean ones. Made-up figures: no names, no likeness, and nothing more is to be said about them than `says` in `data/finds.json`, under `nods`. They are counted by themselves (`seen` in the progress) and get a line in the panel once one is met, so a place that was finished stays finished. To see them at once: `(await STREET.finds.nods()).force = true`, or `.evening = true`. **Guesses:** where they stand, the hours, and the peg on the wall.
- **Four nods to local music, and one tune (`music.js`, `fourparts.js`):** a made-up busker with a banner and a board on the High Street in Uppermill (by day, in the dry; otherwise the banner and the board alone, `busking`), a shop dummy on a bench at Dovestone, a band’s gear outside the Band Club in Dobcross, and a cornet on a stand in King Street, Delph. They are among the thirteen in `data/finds.json` under `refs`; `part` says which part of the tune each one plays. No person, band or song is named in a card, a sign, the code or a commit, nobody is drawn to look like anyone, and none is to be. The tune is our own: eight bars in D, its notes at the top of `fourparts.js`, made in the page when you come near and played through the page’s own sound. All four found, and the whole of it plays once; then it has a line under Finds. `check/fourparts.mjs [folder]` measures it and writes the sound files; `check/nods.mjs` walks up to each. How the busker holds his guitar is `HOLD` in `music.js`, and `check/hold.mjs` measures it on the points he is drawn with (`check/person.js`): nothing of him more than 5 mm into it. His case, the board and the banner’s feet are in `GO_ROUND` (`joints.js`), which whoever walks by goes round; add to that list for anything else set down on a pavement. To see the busker at once in any weather: put `"force": true` on his entry in the data. **Guesses:** the hours he keeps, and exactly where each stands.
- **Camera (`photo.js`):** a line in the Menu. While it is open there is the picture, one button and Done; name signs, messages and the cards that hang in the air are kept out. It draws the map once more at the screen's own sharpness (2.4 million dots at most), puts a border round it and hands it to the device to save or share. Nothing is uploaded. The views to find are under `views`: `at` is where to stand, `to` what to look at, and `far` marks a look over the country, where only the way out has to be clear. The button turns gold when one you have not taken is in the picture. After moving or adding one run `check/views.mjs`, which needs no browser, and look at the picture too: the check does not know what a building looks like. `check/views.mjs near view-mill 30 60` lists good places to take one from.
- **Two days (`days.js`):** Whit Friday is the Friday after Whit Sunday (<https://en.wikipedia.org/wiki/Whit_Friday>), and the eleven places are the contests listed at <https://saddleworthwhitfriday.co.uk/>. Rushcart is the second weekend after 12 August (<https://calendarcustoms.com/articles/saddleworth-rushcart/>); its stops and times are the 2026 tour's (<https://www.theoldhamtimes.co.uk/news/26416898.saddleworth-rushcart-weekend-2026-details-revealed/>). Both are worked out for any year and follow the map's own clock. The 2027 Rushcart was not confirmed when this was written. Guesses: the hours the bands play, the spot each stands on, the jackets, and how the cart and the dancers look in detail.
- **Bonfire Night (`bonfires.js`):** fires and fireworks at Uppermill Cricket Club on the first Sunday in November (<https://www.ucbc.club/event-details/uppermill-bonfire-firework-night>, times from <https://saddind.co.uk/uppermill-cricket-clubs-bonfire-and-fireworks-display-to-offer-spectacular-show/>) and Grotton Pavilion on the Saturday nearest the 5th (<https://saddind.co.uk/skies-to-shine-bright-for-grotton-bonfire-and-firework-display/>); fireworks and no fire at Saddleworth Rangers on the Friday nearest (<https://saddind.co.uk/firework-spectacular-to-bring-family-fun-for-bonfire-night-in-greenfield/>). Springhead AFC is written but switched off by one line until its pitch is confirmed. The food on the stalls is what the clubs or papers list. Guesses: where on each ground the fire stands and the fireworks go up, when Grotton's fire is lit and its fireworks start, how long a fire burns, and the Rangers' day (a Friday in 2026, a Saturday in 2023). `check/bonfires.mjs` proves the days, the hours and the ground.
- **Pub passport:** pubs come from the site's own listings, a stamp only while the listing does not say closed. A pub whose hours are not known can be stamped at any time.
- **Guesses:** none of the spots has been walked in life. Which pubs count is whatever the listings call a pub. The size of the giants, and where on their hills they stand.
