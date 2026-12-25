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
- `hours.js`: opening hours, usual and dated ("26 Dec closed"), read from the listings; `node scripts/street/test-hours.mjs` checks it.
- `life.js`: open and closed signs, menus, chalkboards, people and events. It reads the site's own `venues.json`, `events.json` and `food.json`, so a listing change shows up here without a rebuild. Its menu order and hours rules copy `app/js/app.js`: change both together. One-day events, like the Santa Dash, only show on their own date.
- `look.js`: how light becomes a picture. The camera curve is used on every screen. Computers also get soft shade in corners and under things, a slight glow and faint grain. Add `?fine=1` or `?fine=0` to the address to force those on or off. It also draws the leaves on hedges and baskets.
- `weather.js`: fetches the weather from Open-Meteo and draws rain and snow: three days back and a week ahead from the forecast, and earlier days from their record of past forecasts, asked for only when somebody picks one. Other dates, or no internet, get an ordinary sky for the time of year and no weather label.
- `climate.js`: the sums. Sun and moon positions, how much sunlight the record says got through, how wet the ground still is, frost, lying snow, mist, and the words on the label. No drawing, so `node scripts/street/test-climate.mjs` can check it against real days.
- `sky.js`: sky colours, three heights of cloud, the moon, sunlight and moonlight, exposure through the day. `stars.js`: the bright stars in their real places. `air.js`: haze, fog, mist and passing cloud shadows, shared by everything drawn. `damp.js`: what wet, frost and snow do to the ground.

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

To check a village: `node scripts/street/check/world.mjs "http://localhost:8130/street/index.html?still&v=lees"`. Reasons in `check/known.json` carry a `village`; one without it is for Uppermill.

Roads, steps and crossings: © OpenStreetMap contributors, ODbL. Heights: Environment Agency LIDAR, Open Government Licence v3.

Guesses: that every named side road has give way lines and that yellow lines turn the corner with the kerb wherever the main street has them; the corner radius (2.4 m, less where the pavement is narrow); that a yard or drive has neither. The junction at Athens Way in Lees is drawn without give way lines because its layout is not known.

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
6. `node <repo>/scripts/street/around/alive.mjs out`: parking bays, the network people walk on, picnic tables, and fields for sheep. Writes `alive.json`.
7. Copy those files into `app/street/data/` (not `top.png`, which is only a picture to check by).

The rules every part of this world must keep are in `RULES.md`; `node scripts/street/check/world.mjs` tests them (start the preview first). Run it before anything is published.

What is real and what is a guess:

- **From the map:** roads, paths, canal, locks, railway, walls, fences, hedges, buildings and their heights, trees, bus stops, litter and grit bins, electricity poles, speed limits, street names, stiles and gates, rock edges, the line of every named route and who may use it.
- **From the survey:** the hills, the war memorial's place and the shape of the Pots and Pans stone.
- **Worked out by rule:** where heather, bracken and moor grass grow (height, slope and size of field), each field's shade of green, loose boulders, the far fields' walls, where finger posts and markers stand.
- **A guess:** the memorial's height in the model (8.9 m) and the detail of its base, the kind of each stile and gate, the posts' wording.
- **Placed by rule:** telephone poles and their wires, green cabinets, wheelie bins, the two speed-reading signs, loose stones, ivy, weeds, moss, chimney smoke, house doors, windows and which rooms are lit.

Viewer files: `around.js` (ground, roads, houses), `country.js` (far hills, moor plants, memorial, rocks, stiles and gates), `routes.js` (the Routes button, the way on, finger posts and markers), `clutter.js` (street furniture), `wild.js` (stones, ivy, smoke, birds, ducks), `grass.js` (grass and leaves), `extras.js` (boat, flag, bus stops), `sound.js` (all sound is made in the browser; there are no recordings).

### What moves (`folk.js`, `people.js`, `cars.js`, `traffic.js`, `beasts.js`, `nearby.js`)

`life.js` starts them all. `folk.js` draws the people and works out how a leg moves so the standing foot stays put; `people.js` decides who is out, where they go and what they do; `cars.js` draws vehicles; `traffic.js` drives them, parks them and runs the buses and trains; `beasts.js` is dogs, sheep, the cat and prams; `nearby.js` makes the sounds that come from a place. Lees and Delph get the people only.

- **Published figures:** traffic is the Department for Transport's count point 7435, A670 Uppermill (15,335 motor vehicles a day in 2025: <https://roadtraffic.dft.gov.uk/manualcountpoints/7435>). Bus times are TfGM's for the 84, 184 and 350, December 2026 (<https://bustimes.org/services/84-manchester-uppermill>, <https://bustimes.org/services/184-manchester-huddersfield>, <https://bustimes.org/services/350-moorside-road-ashton-under-lyne-interchange>). Train times are TransPennine Express, winter 2026/27, for Greenfield and Huddersfield (<https://live-departures.info/rail/timetable/Greenfield/Huddersfield/>). All are typed into the top of `traffic.js`: check them when the timetables change.
- **From the map:** car parks, paths, crossings, bus stops, the railway.
- **Guesses:** how traffic spreads over the day, which days each bus runs (the pages did not say, so every day but Christmas Day), how many people are about at each hour, who they are, which bays are full, cars outside houses, which fields have sheep, minutes between the station and the viaduct. Non-stop expresses are not shown, because no times were found for them.

Credit: © OpenStreetMap contributors (ODbL); Department for Transport road traffic statistics and TfGM timetables (Open Government Licence v3.0); Environment Agency lidar (Open Government Licence v3.0).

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
