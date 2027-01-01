// What the people in the street share: what may be worn, how high the joints are, and the names of the numbers each of them carries to the graphics card.
// what may be worn: each is a piece of the one body, shown or not
export const WEAR = { coat: 1, longhair: 2, beanie: 4, hood: 8, scarf: 16, pack: 32, bag: 64, santa: 128, sleeves: 256, shorts: 512, cap: 1024, carrier: 2048, phone: 4096, beard: 8192, bald: 16384, skirt: 32768 };
// round things set down on the pavement after the map was made, each [x, z, how far out it goes]: whoever walks by goes round them (people.js)
export const GO_ROUND = [];
// stretches of pavement that are spoken for, [x, z, how far out]: no pub sets its chalkboard there (life.js). The busker's, his banner's and his board's (music.js)
export const SPOKEN = [[181.5, 6, 1.3], [183, 6, 1.5]];
export const HIP = .905, KNEE = .475, ANK = .08, SHO = 1.39, ELB = 1.11, NECK = 1.49;
export const NAMES = ['iA', 'iB', 'iL', 'iF', 'iM', 'iN', 'iX', 'iC', 'iD'];
