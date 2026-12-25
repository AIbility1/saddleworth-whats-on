# The 3D street (app/street)

Working copies of the scripts that build `app/street/data`. To run them, put them in one folder with `tex/` and `web/` beside them.

1. `wide.mjs` turns the survey into `wide.json` (buildings, roads, trees), `dtm.bin` and `dsm.bin` (ground and roof heights, 1 m). Sources: OpenStreetMap and Environment Agency LIDAR. `osmmap.json` is the detailed OpenStreetMap extract: benches, walls, hedges, playground, parking.
2. `tex.py <dark|buff|slate|flag|tar|brick|ashlar>` makes the stone, slate, paving and tarmac textures. `webtex.py <name>` shrinks them for the web.
3. `scene.py` is the modelled village (Blender 5.3). It reads:
   - `fronts.py` and `fronts2.py`: each modelled wall's windows, doors, shopfront, sign and colours. `x` runs left to right as you face the wall, `z` is height above the pavement.
   - `area.py`: the ground away from the High Street, side streets and kerbs, the park, the stepping stones, walls and hedges, the Methodist church and Greene's.
4. `web.py` (run in Blender) traces soft shading and lamplight, works out where you can walk, and writes `web/street.gz`, `web/street.json`, `web/ground1.png` and `web/ground2.png`. `DRAFT=1` gives a faster build with rough shading.
5. `web_places.py` is `web.py` cut short: it only writes `web/edges.json`. `node places.mjs web/edges.json ../../app/street/data/places.json` then turns that into the front door of each business. Add a new business to the list in `places.mjs`.
6. `surfaces.py` makes the stone, brick, paving and tarmac now in use (colour, slope and height); it replaces step 2 for those.
7. `three-entry.js` lists the parts of three.js bundled into `app/street/lib` with esbuild.

Read the build output before using it. `IN ROAD nothing` means no post, wall or bollard stands in the carriageway. Each `REACH` line gives how far (metres) the nearest walkable spot is from a place; `NO` means it cannot be reached.

Photographs (Mapillary, CC BY-SA) are reference only. None is used in the model.
Not modelled by hand: anything outside the centre. The country round it is built from map data (see below).

## What the viewer does (app/street)

- `street.js`: the scene, walking, date, time and light.
- `life.js`: open and closed signs, menus, chalkboards, people and events. It reads the site's own `venues.json`, `events.json` and `food.json`, so a listing change shows up here without a rebuild. Its menu order and hours rules copy `app/js/app.js`: change both together. One-day events, like the Santa Dash, only show on their own date.
- `look.js`: how light becomes a picture. The camera curve is used on every screen. Computers also get soft shade in corners and under things, a slight glow and faint grain. Add `?fine=1` or `?fine=0` to the address to force those on or off. It also draws the leaves on hedges and baskets.
- `weather.js`: the real forecast from Open-Meteo, two days back and a week ahead. Other dates get a usual sky.

## Guesses

- Beer gardens at the Hare and Hounds and the Commie: the position is from OpenStreetMap and aerial views. The layout of tables, shelters, lights and the outdoor bar's shape is a guess.
- The High Street bridge: the river's line and level are surveyed. The arch's shape is a guess.
- Christmas lights on the Hare and Hounds' eaves.
- The Conservative Club: the front, its one door and the flagpole are from a 2026 street photo. The lawn's slope and the garden tables are a guess.

## Side roads in Lees and Delph (`village-roads.mjs`)

`node scripts/street/village-roads.mjs lees <work folder>` reads the map and survey file that `village-vdata.mjs` made and the ground plan the model was painted from, and writes `app/street/data/<village>/roads.json` and `steps.json`. It first checks that the map lines up with the model along the main street (0.11 m out at most in Lees, 0.28 m in Delph) and stops if it does not. Every opening is measured on the ground plan, so nothing is typed in by hand. Run it again whenever a village is rebuilt.

`app/street/openings.js` uses the result when a village has `openings: true` in `villages.js`: it curves the kerbs round each opening, joins the pavements and yellow lines, lays each side road to one even slope as it meets the main street, kerbs the short side pavements that were only painted, takes away paving that ran across a road, and keeps grass out of the flags. Uppermill does not use it.

To check a village: `node scripts/street/check/world.mjs "http://localhost:8130/street/index.html?still&v=lees"`. Reasons in `check/known.json` carry a `village`; one without it is for Uppermill.

Roads, steps and crossings: © OpenStreetMap contributors, ODbL. Heights: Environment Agency LIDAR, Open Government Licence v3.

Guesses: that every named side road has give way lines and that yellow lines turn the corner with the kerb wherever the main street has them; the corner radius (2.4 m, less where the pavement is narrow); that a yard or drive has neither. The junction at Athens Way in Lees is drawn without give way lines because its layout is not known.

## Getting in and out

`app/js/app.js` reads `street/data/places.json`. If it is there, the main map shows "Walk Uppermill in 3D" and each listed place gets a "See it in 3D" link (`street/index.html?at=<place id>`, handled by `life.visit`). Without the file neither appears, so the map can be published without the street.

## The country round Uppermill (`scripts/street/around/`)

Run these from an empty working folder outside the repo; the downloads are about 200 MB and are not kept here.

1. `node <repo>/scripts/street/around/get.mjs`: roads, paths, walls, buildings and street furniture from OpenStreetMap (`up-*.json`).
2. `node <repo>/scripts/street/around/more.mjs`: 1 m ground and surface heights from the Environment Agency (`l-*.tif`). Needs the first village's `wide.json`, which is in this folder.
3. `node <repo>/scripts/street/around/around2.mjs . out`: about a minute. Writes `around.gz`, `around.json` and `around1-3.png`.
4. `node <repo>/scripts/street/around/clutter.mjs out`: bins, poles, wires, street names and speed limits. Writes `clutter.json`.
5. Copy those six files into `app/street/data/`.

What is real and what is a guess:

- **From the map:** roads, paths, canal, locks, railway, walls, fences, hedges, buildings and their heights, trees, bus stops, litter and grit bins, electricity poles, speed limits, street names.
- **Placed by rule:** telephone poles and their wires, green cabinets, wheelie bins, the two speed-reading signs, loose stones, ivy, weeds, moss, chimney smoke, house doors, windows and which rooms are lit.

Viewer files: `around.js` (ground, roads, houses), `clutter.js` (street furniture), `wild.js` (stones, ivy, smoke, birds, ducks), `grass.js` (grass and leaves), `extras.js` (boat, flag, bus stops), `sound.js` (all sound is made in the browser; there are no recordings).

Credit: © OpenStreetMap contributors (ODbL); Environment Agency lidar (Open Government Licence v3.0).
