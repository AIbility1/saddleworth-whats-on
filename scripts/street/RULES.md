# Rules for the 3D world

These hold everywhere: every village, road and path, now and as the map grows. Most came from someone local spotting what was wrong. Build to them by default, so a new area is right before anybody looks at it. `check/world.mjs` tests the ones marked **(checked)** across the whole map. Run it before anything is published. A new rule goes here first, then into the checker, then into the code that builds the thing, and never only into the one place where the fault was seen.

## Where the truth comes from
1. What someone local tells us, then the aerial height survey, then the map, then photographs, then a guess. Guesses are listed in README.md and never stated as fact.
2. Build from data with general code. A hand-made fix for one spot is the last resort, and is kept as a line of data (`villages.js`, `fix-ground.mjs`), not as code.

## Roads
3. **A road is never crossed by a pavement, kerb, wall or step. (checked)** Where one road meets another, the tarmac or setts carry straight on. The pavement and its kerb stop and turn the corner (`mouths.js`).
4. **Roads meet at the same level. (checked)** No lip, hump or dip along the middle of any road.
5. **Kerbs and yellow lines join up.** Round a corner they run on without a gap or a sideways jump, and paint is never broken by the ground showing through (`check/fit-mouths.js` measures what to join to).
   **An opening stays clear of the walls on either side. (checked)** A building, planter or bench never stands in the road, and a kerb never runs into a wall.
6. **A carriageway lies a kerb's drop below the pavement beside it, about 13 cm, with a kerb you can see. (checked)** Setts and cobbles used as a road count as carriageway (`levels.js`).
7. **A road goes only as far as it really goes, and ends in something. (checked)** Another road, steps, a wall, a gate, a building or a turning place. It never fades out into grass.
8. **Everything a car may use, a car fits through. (checked)** Loops can be driven all the way round.
9. **Nothing stands in a road. (checked)** No lamppost, pole, sign, bin, tree or parked thing in the way.

## Paths and steps
10. **Steps on the map are steps in the model, (checked)** with a handrail where the map says so (`steps.js`).
11. Everywhere a person can really walk can be walked: no invisible walls, no falling through, nowhere to get stuck.

## Surfaces
12. **Setts and cobbles are separate stones,** each one domed, with sunken joints, so they catch the light and wet one by one. The same goes for anything laid by hand: flags, walls and slates are never one flat printed sheet.

## What grows and what stands
13. **Nothing grows through tarmac, setts, paving or a bridge. (checked)** A few small tufts at the foot of a wall are the most. Leaves gather against walls, not across the road. **The joints between slabs and along kerbs are dark grit. (checked)** At most a dull, patchy moss in the damp shade at the foot of a wall, and never a line of it: at phone size a green joint reads as grass.
14. Nothing floats and nothing is sunk: chimneys stand on roofs, poles and doorsteps on the ground, things on the setts at the level of the setts.
15. Poles and cabinets never stand in front of a door.
16. No ruler-straight change from one ground to another unless there is an edge there in real life.

17. **Lanes and main roads have the walls they have in life.** Dry stone or mortared gritstone on field edges, low walls with a way in before older houses, a retaining wall wherever ground is held up. They come from the map, then the height survey, then a guess; where the survey sees a line and cannot say what it is, a photograph decides (`around/walls.mjs`).
18. **A wall never stands in a road, a pavement, a gateway, a path or a bus stop, or across a door,** and one that meets a pavement stands at its back in one even line.
25. **A bus stop stands at the front or the back of its own pavement, on the left for its buses. (checked)** Pole, flag and shelter are clear of walls, hedges, houses, trees and the road, nothing is between them and the road, and a stop the map has twice is put up once. A challenge flag stands as clear, and says what it is (`stops.mjs`, `check/stops.mjs`).
26. **A trunk never stands in a wall, fence, building, road or sett. (checked)** The survey is good to about two metres, three for a tree over 10 m, so the trunk moves and the wall does not. One that is moved gets 0.3 m of air; one that was clear already stays where it was seen.
28. **No trunk comes up through a car park's tarmac. (checked)** At the edge it stands on the verge; further in it has ground of its own, and the bay gives way. Trees close together share one bed, of earth with rough grass, and where the car park is surfaced a low kerb goes round it. No pole, sign, lamp or bin stands on the tarmac: it stands in the verge or a bed (`check/beds.mjs`).

## Pitches
21. **A pitch is where the real one is, and nothing stands on it. (checked)** Its lines are a true rectangle on the ground as it lies, its goals and posts stand on the goal lines and face in, and no tree, wall, fence, bench, road or building is inside the lines (`check/pitch.mjs`). One whose exact place is not known is not drawn.
22. **A ball goes through nothing and hits nobody. (checked)** The ground, posts, nets, walls and houses stop it, people step clear, and it always comes home (`check/kick.mjs`, `check/ball.mjs`).
23. **A game is played where it is really played, and leaves nothing behind. (checked)** Every hole can be finished from its own tee, a green or court that is not on the map is not offered, and Stop puts the walker, the view and the buttons back (`check/games.mjs`, `check/sport.mjs`).
24. **Nobody passes through what they hold, sit on or stand by. (checked)** Where a hold cannot be made clean, the hands rest clear of it (`check/holds.mjs`).

## Before it is published
19. The checker finds nothing new. Whatever it does find is fixed, or written in `check/known.json` with the reason.
20. It is looked at from eye level and from above, on a phone size too, at each kind of place that changed, by someone who did not build it.
