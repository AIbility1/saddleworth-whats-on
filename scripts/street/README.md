# The 3D street (app/street)

Working copies of the scripts that build `app/street/data`. To run them, put them in one folder with `tex/` and `web/` beside them.

1. `wide.mjs` turns the survey into `wide.json` (buildings, roads, trees), `dtm.bin` and `dsm.bin` (ground and roof heights, 1 m). Sources: OpenStreetMap and Environment Agency LIDAR. `osmmap.json` is the detailed OpenStreetMap extract: benches, walls, hedges, playground, parking.
2. `tex.py <dark|buff|slate|flag|tar|brick|ashlar>` makes the stone, slate, paving and tarmac textures. `webtex.py <name>` shrinks them for the web.
3. `scene.py` is the modelled village (Blender 5.3). It reads:
   - `fronts.py` and `fronts2.py`: each modelled wall's windows, doors, shopfront, sign and colours. `x` runs left to right as you face the wall, `z` is height above the pavement.
   - `area.py`: the ground away from the High Street, side streets and kerbs, the park, the stepping stones, walls and hedges, the Methodist church and Greene's.
4. `web.py` (run in Blender) traces soft shading and lamplight, works out where you can walk, and writes `web/street.gz`, `web/street.json`, `web/ground1.png` and `web/ground2.png`. `DRAFT=1` gives a faster build with rough shading.
5. `web_places.py` is `web.py` cut short: it only writes `web/edges.json`. `node places.mjs web/edges.json ../../app/street/data/places.json` then turns that into the front door of each business. Add a new business to the list in `places.mjs`.
6. `three-entry.js` lists the parts of three.js bundled into `app/street/lib` with esbuild.

Read the build output before using it. `IN ROAD nothing` means no post, wall or bollard stands in the carriageway. Each `REACH` line gives how far (metres) the nearest walkable spot is from a place; `NO` means it cannot be reached.

Photographs (Mapillary, CC BY-SA) are reference only. None is used in the model.
Not modelled by hand: anything outside the centre. The country round it is built from map data (see below).

## What the viewer does (app/street)

- `street.js`: the scene, walking, date, time and light.
- `life.js`: open and closed signs, menus, chalkboards, people and events. It reads the site's own `venues.json`, `events.json` and `food.json`, so a listing change shows up here without a rebuild. Its menu order and hours rules copy `app/js/app.js`: change both together. One-day events, like the Santa Dash, only show on their own date.
- `weather.js`: the real forecast from Open-Meteo, two days back and a week ahead. Other dates get a usual sky.

## Guesses

- Beer gardens at the Hare and Hounds and the Commie: the position is from OpenStreetMap and aerial views. The layout of tables, shelters, lights and the outdoor bar's shape is a guess.
- The High Street bridge: the river's line and level are surveyed. The arch's shape is a guess.
- Christmas lights on the Hare and Hounds' eaves.
- The Conservative Club: the front, its one door and the flagpole are from a 2026 street photo. The lawn's slope and the garden tables are a guess.

## Getting in and out

`app/js/app.js` reads `street/data/places.json`. If it is there, the main map shows "Walk Uppermill in 3D" and each listed place gets a "See it in 3D" link (`street/index.html?at=<place id>`, handled by `life.visit`). Without the file neither appears, so the map can be published without the street.

## The country round Uppermill (`scripts/street/around/`)

Run these from an empty working folder outside the repo; the downloads are about 200 MB and are not kept here.

1. `node <repo>/scripts/street/around/get.mjs`: roads, paths, walls, buildings and street furniture from OpenStreetMap (`up-*.json`).
2. `node <repo>/scripts/street/around/more.mjs`: 1 m ground and surface heights from the Environment Agency (`l-*.tif`). Needs the first village's `wide.json`, which is in this folder.
3. `node <repo>/scripts/street/around/up.mjs`: the hill side, up to Pots and Pans and Dick Hill (`up-g.json` to `up-j.json` and more `l-*.tif`). One download at a time: the height service turns you away if you hurry it.
   Then `node <repo>/scripts/street/around/routes-get.mjs`: the named walking and riding routes (`routes-osm.json`). For the far hills, also copy in from `data-raw`: `tour/dtm10-*.tif`, `overpass-basemap.json` as `far-map.json` and `overpass-buildings.json` as `far-buildings.json`.
4. `node <repo>/scripts/street/around/around2.mjs . out`: about a minute and a half. Writes `around.gz`, `around.json`, `around1-3.png`, `cover.png` (heather, moor grass, bracken, field colours), `far.gz` and `far.png` (the hills to the skyline) and `routes.json`. Every route line in the output should say `inside true`.
5. `node <repo>/scripts/street/around/clutter.mjs out`: bins, poles, wires, street names and speed limits. Writes `clutter.json`.
6. Copy those files into `app/street/data/` (not `top.png`, which is only a picture to check by).

What is real and what is a guess:

- **From the map:** roads, paths, canal, locks, railway, walls, fences, hedges, buildings and their heights, trees, bus stops, litter and grit bins, electricity poles, speed limits, street names, stiles and gates, rock edges, the line of every named route and who may use it.
- **From the survey:** the hills, the war memorial's place and the shape of the Pots and Pans stone.
- **Worked out by rule:** where heather, bracken and moor grass grow (height, slope and size of field), each field's shade of green, loose boulders, the far fields' walls, where finger posts and markers stand.
- **A guess:** the memorial's height in the model (8.9 m) and the detail of its base, the kind of each stile and gate, the posts' wording.
- **Placed by rule:** telephone poles and their wires, green cabinets, wheelie bins, the two speed-reading signs, loose stones, ivy, weeds, moss, chimney smoke, house doors, windows and which rooms are lit.

Viewer files: `around.js` (ground, roads, houses), `country.js` (far hills, moor plants, memorial, rocks, stiles and gates), `routes.js` (the Routes button, the way on, finger posts and markers), `clutter.js` (street furniture), `wild.js` (stones, ivy, smoke, birds, ducks), `grass.js` (grass and leaves), `extras.js` (boat, flag, bus stops), `sound.js` (all sound is made in the browser; there are no recordings).

Credit: © OpenStreetMap contributors (ODbL); Environment Agency lidar (Open Government Licence v3.0).
