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
3. `node <repo>/scripts/street/around/around2.mjs . out`: about a minute. Writes `around.gz`, `around.json` and `around1-3.png`.
4. `node <repo>/scripts/street/around/clutter.mjs out`: bins, poles, wires, street names and speed limits. Writes `clutter.json`.
5. Copy those six files into `app/street/data/`.

What is real and what is a guess:

- **From the map:** roads, paths, canal, locks, railway, walls, fences, hedges, buildings and their heights, trees, bus stops, litter and grit bins, electricity poles, speed limits, street names.
- **Placed by rule:** telephone poles and their wires, green cabinets, wheelie bins, the two speed-reading signs, loose stones, ivy, weeds, moss, chimney smoke, house doors, windows and which rooms are lit.

Viewer files: `around.js` (ground, roads, houses), `clutter.js` (street furniture), `wild.js` (stones, ivy, smoke, birds, ducks), `grass.js` (grass and leaves), `extras.js` (boat, flag, bus stops), `sound.js` (all sound is made in the browser; there are no recordings).

Credit: © OpenStreetMap contributors (ODbL); Environment Agency lidar (Open Government Licence v3.0).

## The landmark buildings (`app/street/landmarks.js`)

Built one at a time from facts, in place of the general rule for houses. Heights are from the 1 m aerial survey, plans from OpenStreetMap. Photographs were learnt from and none is used on the page.

- **St Chad's:** rebuilt 1831 to 1833, tower 1846 to 1847, four stages, clock faces, corner pinnacles (listing 1162501). The survey puts the tower's parapet 22.8 m above the ground. Window and buttress positions on the south side are measured from Geograph photographs. Guesses: the north side, the east window, the foot of the tower.
- **The Church Inn:** two blocks, gable sign, ivy and chimneys from Geograph photographs, heights from the survey. Guesses: the back, and the ground-floor windows on the road side.
- **The hearse house, 1824** (by the church): two bays with pointed arches, coped gables, from its listing. Which way it faces is a guess.
- **St Chad's House, the library:** 1798, front by G. Shaw in the middle of the 1800s (listing 1356384 and a Geograph photograph). Guesses: the wing hidden by the cedar, the ends and the back.
- **The war memorial, 1921:** an angel with her right arm raised and a flower held to her, on a round shaft, a square pedestal and two steps (listing 1467726). Its height is a guess.
- **The Civic Hall and the west side of Court Street:** from Mapillary photographs of March 2023 and November 2026. Guess: the hall's long sides.
- **Weavers' windows** (rows of narrow lights with stone between): on the listed houses, and as a guess on about two in five of the older stone houses away from the village centre.

Sources: British Listed Buildings and Historic England list entries 1162501, 1067427, 1356384, 1163181, 1356716, 1467726; the listed-building points at planning.data.gov.uk (Open Government Licence v3.0); Wikipedia, "Listed buildings in Saddleworth"; Geograph photographs 3421140, 2670482, 2433032, 2669873, 483904, 5789799, 2379231, 3541445, 2366848, 8268119, 3841029, 948649, 268972, 5970427, 2670539, 2670537 and 6275726 (CC BY-SA 2.0), for reference only.

`tidy.js` takes up pavement, kerbs and yellow lines that the model left lying across a side road. It goes by the ground plan, so a stray one is mended by painting that spot as road in `ground1.png`.
