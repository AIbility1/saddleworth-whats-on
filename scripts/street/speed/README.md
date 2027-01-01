# The speed kit

One command that says how fast the 3D street is, in one table:

    node scripts/street/speed/speed.mjs --out <a folder outside the repo>

It serves the site itself (port 8141, or `--port`), opens it at phone size (390x844) in a browser of its own once for each row, and for each one waits for all that follows the first picture, walks Uppermill High Street, takes the first ride by car, prints the table and ends. About ten minutes, more when it has to wait for a browser place.

- **Another version:** `--tree <its worktree>` measures that copy with this kit, so that two versions are always measured the same way. Run one after the other on the same quiet computer.
- **Only some of it:** `--rows day,night,map,draws`. `--again` prints the table from the readings already in the folder.
- **Browsers** are only started through the shared script that gives out places, `street-kit/looklong.sh` beside the main folder (or `--look <script>`). A reading that takes over 222 seconds is ended and does not count.
- **`--quiet`** when nothing else is running. Without it every timing is marked "busy computer".

| File | What it does |
| --- | --- |
| `speed.mjs` | the command: serves, runs each reading, prints |
| `conditions.mjs` | the rows, the weather, the phone, the way walked and driven. Change one and old readings can no longer be compared |
| `row.mjs`, `draws.mjs` | one reading each: a row of the table; who put each thing that is drawn into the scene |
| `page.mjs`, `browser.mjs` | opens the street under a row's conditions; starts, slows and ends the browser |
| `inpage.js` | what counts and times, put into the page from outside: nothing in `app/` knows of it |
| `table.mjs` | the readings as tables |
| `gather.mjs` | no browser, two seconds: pieces of the street joined into one draw (`build.js`) still hold every triangle |

## How to read it

- **The counts can be trusted on any computer:** draws, megabytes, files, memory. Two runs of the clear day on 1 January 2027 agreed on megabytes to the last figure and on memory within 2 MB.
- **The timings cannot, on a busy one.** The same walk at the same version gave 1, 5 and 15 pictures a second, held to a quarter, within the same quarter of an hour. "A fixed sum" is the same small piece of arithmetic every time: if it is far from the other run's, do not compare their timings.
- **Held to a quarter** slows the page's own work only. The graphics card is this computer's, so a phone's slower one is not in any figure here.
- **No figure here comes from a real phone.**
- The weather is made up and the same each time (no call to the weather service). The dates are fixed, the traffic is not: a car that is held up is set down 12 m further on, and that is counted.
- "As the live site packs it" is worked out: text files packed with Brotli at strength 5, which the live site was seen to use on 1 January 2027, and the `.gz` files as they are.
- Work in a picture is the middle one of all the pictures in that stretch.

## The first table: live, `3597faa`, 1 January 2027

Taken on a laptop shared with other jobs, in Edge without a window at 390x844 as a touch screen: a busy computer. The clear day and the rainy night 13:33 to 13:39; the small map and the taking apart of the drawing 13:50 to 13:58. Two small changes to the kit came between the two (it now notes how much of the walk the small map is up, and takes the drawing apart in fewer turns); neither touches what the first two rows measure.

Version 3597faa, 2027-01-01 13:49 UTC, 12th Gen Intel(R) Core(TM) i7-1255U, 12 threads, 16 GB; graphics: ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x000046A8) Direct3D11 vs_5_0 ps_5_0, D3D11).

|  | Clear day | Rainy night | Clear day, small map open |
| --- | --- | --- | --- |
| Weather as the page shows it, and the wet on the road | 18°, some cloud, 0 | 6°, rain, 1 | 18°, some cloud, 0 |
| A fixed sum, ms: full speed / held to 1/4, which should be 4 times as long | 68.4 / 49.6 | 47 / 286.9 | 40.8 / 158.2 |
| First picture, seconds (busy computer) | 34.7 | 19.9 | 26.8 |
| MB before the first picture: as served here / as the live site packs it | 7.01 / 5.53 in 90 files | 7.02 / 5.54 in 91 files | 7.01 / 5.53 in 90 files |
| MB once the downloads stop, before moving | 15.34 / 11.11 in 164 files | 15.33 / 11.12 in 164 files | 15.34 / 11.11 in 164 files |
| MB after the walk and the ride | 19.22 / 12.42 | 19.21 / 12.42 | 19.22 / 12.42 |
| Draws a picture, walking: usual / most | 765 / 1245 | 758 / 1304 | 764 / 1243 |
| Draws a picture, by car: usual / most | 670 / 1177 | 684 / 1233 | 657 / 1171 |
| Pictures a second walking: full speed / held to 1/4 (busy computer) | 25.7 / 6.6 | 36.5 / 9.8 | 41.1 / 7.2 |
| Pictures a second by car: full speed / held to 1/4 (busy computer) | 31.8 / 9.4 | 20.5 / 2.3 | 39.8 / 34.3 |
| Work in each picture walking, ms: full speed / held to 1/4 (busy computer) | 35.6 / 162.7 | 25 / 60.9 | 22.5 / 130.6 |
| Longest freeze, seconds: as the rest arrives / walking / first car ride (busy computer) | 3.57 / 0.13 / 0.49 | 1.81 / 0.08 / 0.72 | 1.97 / 0.06 / 0.47 |
| Metres driven at full speed, and times set down past a hold-up | 167, 1 | 136, 2 | 158, 2 |
| The car asked for until it is seen, seconds (busy computer) | 1.37 | 1.93 | 1.19 |
| Memory, MB, after a clean-up: all arrived / walked / driven | 459 / 463 / 515 | 466 / 470 / 494 | 461 / 463 / 499 |
| One step of walking, ms, at full speed (busy computer) | 0.02 | 0.02 | 0.01 |
| One step of driving, ms, at full speed (busy computer) | 0.36 | 0.77 | 0.305 |
| The small map: the share of the walk it was on the screen, and ms each time it is drawn (busy computer) | - | - | 83%, 0.19 |

Reading a map file, held to 1/4 (busy computer): around.json 1.74 MB 19.2 ms; r/greenfield-1/around.json 1.54 MB 15.8 ms
Still missing after the longest wait: nothing
Faults in the page: none


Work in one picture, standing on the High Street (busy computer): the quietest of four turns

|  | Clear day, full speed | held to 1/4 | Rainy night, full speed | held to 1/4 |
| --- | --- | --- | --- | --- |
| As it is | 19.6 ms, 742 draws | 16.9 ms, 744 draws | 35.4 ms, 737 draws | 41.7 ms, 739 draws |
| The same draws on a sixteenth of the dots | 16.8 ms, 743 draws | 18.4 ms, 744 draws | 33.8 ms, 737 draws | 36.4 ms, 740 draws |
| Every other thing left out | 15.1 ms, 356 draws | 13.6 ms, 356 draws | 26.9 ms, 352 draws | 50.4 ms, 354 draws |
| Everything got ready, nothing drawn | 7.1 ms, 0 draws | 34.7 ms, 0 draws | 13 ms, 0 draws | 15 ms, 0 draws |
| The drawing not begun | 2.1 ms, 0 draws | 4.4 ms, 0 draws | 2.6 ms, 0 draws | 5.4 ms, 0 draws |

Who the draws belong to, clear day, the mean of 6 views on the High Street (marks: in time)

| Put there by | Draws in the picture | in the mirrors | in the one picture that renews the shadows | Separate things | Different materials | Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| the modelled street | 266.3 | 0 | 230.3 | 266 | 48 | 244744 |
| around.js | 133.8 | 0 | 11.5 | 134 | 20 | 106351 |
| extras.js | 110.8 | 0 | 8.6 | 110 | 41 | 22150 |
| styles.js | 77 | 0 | 72.4 | 77 | 4 | 120684 |
| country.js | 22.7 | 0 | 2.2 | 23 | 5 | 84528 |
| cars.js | 15.3 | 0 | 6.5 | 16 | 2 | 47350 |
| life.js | 11 | 0 | 0 | 11 | 7 | 143 |
| street.js | 9.8 | 0 | 0 | 10 | 9 | 11468 |
| finds.js | 8.9 | 0 | 0 | 9 | 4 | 15331 |
| folk.js | 5.2 | 0 | 0 | 5 | 3 | 27473 |
| landmarks.js | 4.5 | 0 | 3.6 | 5 | 5 | 1085 |
| clutter.js | 4.2 | 0 | 1.4 | 4 | 4 | 533 |
| look.js | 4 | 0 | 0 | 4 | 4 | 4 |
| transport.js | 2 | 0 | 0 | 2 | 2 | 72 |
| All | 682 | 0 | 370 | 680 | 162 | 687044 |

The modelled street, by its own parts: grass 18, dark 14, slate 14, buff 13, grd 12, flag 12, tar 9, glass 9, lintel 8, wframe 8, kerb 8, black 7, quoin 7, yellow 6, bmetal 6, blackp 6

Who the draws belong to, rainy night, the mean of 6 views on the High Street (marks: in time)

| Put there by | Draws in the picture | in the mirrors | in the one picture that renews the shadows | Separate things | Different materials | Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| the modelled street | 266.3 | 0 | 270 | 266 | 48 | 244744 |
| around.js | 133.8 | 0 | 19.6 | 134 | 20 | 106351 |
| extras.js | 110.8 | 0 | 9.5 | 110 | 41 | 22150 |
| styles.js | 75 | 0 | 92.4 | 75 | 3 | 66769 |
| life.js | 26 | 0 | 0 | 26 | 18 | 926 |
| country.js | 22.7 | 0 | 2 | 23 | 5 | 84528 |
| cars.js | 12.5 | 0 | 5.1 | 13 | 2 | 30721 |
| street.js | 9.8 | 0 | 1.3 | 10 | 9 | 11468 |
| finds.js | 6.7 | 0 | 0 | 6 | 3 | 12786 |
| folk.js | 5 | 0 | 0 | 5 | 4 | 20916 |
| landmarks.js | 4.5 | 0 | 4.8 | 5 | 5 | 1085 |
| clutter.js | 4.2 | 0 | 2 | 4 | 4 | 533 |
| look.js | 4 | 0 | 0 | 4 | 4 | 4 |
| transport.js | 2.5 | 0 | 1.3 | 3 | 3 | 88 |
| All | 691 | 0 | 443 | 689 | 175 | 609067 |

The modelled street, by its own parts: grass 18, dark 14, slate 14, buff 13, grd 12, flag 12, tar 9, glass 9, lintel 8, wframe 8, kerb 8, black 7, quoin 7, yellow 6, bmetal 6, blackp 6

## What the first table says

- **The draws are the largest single cost of a picture, but not the whole of it.** Standing on the High Street at full speed, a picture is 19.6 ms of work: 12.5 ms (64%) goes on 742 draws, 5 ms (26%) on going through everything in the street to decide what to draw, and 2 ms (11%) on all the rest. The four turns of each agreed within 4 ms. The rainy night was measured at a busier moment, twice as slow, and divides the same way: 63% on the draws.
- **Halving the draws saves about a quarter,** not half: 356 draws took 15.1 ms. Left out there, the things were still gone through; joined together for good, that part shrinks as well.
- **A coarser picture saves little here:** a sixteenth of the dots saved 2.8 ms. That is this computer's graphics card; a phone's may be another matter.
- **The three largest groups** are three quarters of the draws: the modelled street (266: 48 materials, each cut into stretches of 30 m), the country's pieces (`around.js`, 134) and the stops, signs and small things (`extras.js`, 111, in 41 materials). The trees (`styles.js`, 75) come next.
- **Every 9 m you move, the shadows are drawn again:** 310 to 560 more draws in that one picture, which is where "most" comes from. By car that is more than once a second.
- **The wet road and the windows mirror nothing in the look visitors get,** so there is nothing to save there.
- **Moving yourself costs next to nothing:** a step on foot is about 0.02 ms and by car 0.3 to 0.8 ms, so a steady clock that takes several steps in a slow picture can be afforded on foot, and by car needs watching.

## The village centre joined, 1 January 2027, 14:38 to 14:47

The same kit on the same laptop, as busy, an hour after the first table; no real phone. `d2b53c5` against `3597faa`. Paints that differ only in colour share a draw, and the stretches are 60 m.

|  | Clear day, before / after | Rainy night, before / after |
| --- | --- | --- |
| Draws a picture for the modelled street, mean of six views | 266 / 104 | 266 / 104 |
| Different materials in it | 48 / 19 | 48 / 19 |
| Draws for it in the picture that renews the shadows | 230 / 63 | 270 / 71 |
| Draws a picture, walking: usual, most | 765, 1245 / 607, 887 | 758, 1304 / 596, 915 |
| Draws a picture, by car: usual, most | 670, 1177 / 454, 787 | 684, 1233 / 480, 831 |
| MB before the first picture, once downloads stop | 7.01, 15.34 / the same | 7.02, 15.33 / 7.02, 15.34 |
| Memory, MB: arrived, walked, driven | 459, 463, 515 / 460, 463, 502 | 466, 470, 494 / 464, 468, 512 |
| Triangles in the whole picture | 687,000 / 748,000 | 609,000 / 661,000 |

The price is the last line: longer stretches bring in more that is out of sight.

**Put right the same afternoon** (`c92bb6d`, one reading, 15:48 to 15:55, the same laptop, busy, no real phone). That version left on the screen the old grass that the country takes away, and could turn round shapes that lie in one plane. Mended, and watched by `check/joined.mjs`. What it gave back, the clear day, live / as first joined / mended:

| | |
| --- | --- |
| Draws a picture for the modelled street, mean of six views | 266 / 104 / 121 |
| Draws a picture, walking: usual, most | 765, 1245 / 607, 887 / 619, 937 |
| Draws a picture, by car: usual, most | 670, 1177 / 454, 787 / 480, 826 |
| Triangles in the whole picture | 687,000 / 748,000 / 713,000 |
| Memory, MB: arrived, walked, driven | 459, 463, 515 / 460, 463, 502 / 461, 461, 470 |

## To take again on a quiet computer

Every figure marked "busy computer": seconds to the first picture, pictures a second, work in a picture while walking, freezes, the car's arrival, the step by car, and reading a map file. Held to a quarter most of all: the fixed sum should take four times as long there, and on this run it took from 0.7 to 6 times. Draws, megabytes, files and memory can stand.
