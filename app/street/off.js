// What is finished in the code but not shown on the map, all in one place. To put one back, change its false to true: its button, prompt and line in the panel come back with it.
// To try one without changing anything, add it to the address: ?try=cricket or ?try=cricket,riddles
const asked = typeof location === 'undefined' ? [] : (new URLSearchParams(location.search).get('try') || '').split(',');
const SHOWN = {
  photo: true,    // the camera and its list of views (photo.js; asked for in finds.js)
  riddles: true,  // the gentleman in the park who asks where the band left its things (finds.js). Switched off, he still sits there, and the clues on the band's own page stay
  boat: true,     // the narrowboat on the canal (boat.js; asked for in machines.js). Switched off, the tunnel and its mouths, the arch and the locks are still there
  bowls: true,    // crown green bowls (bowls.js; asked for in sports.js). Switched off, the greens are still there to look at
  cricket: true,  // cricket (cricket.js; asked for in sports.js): batting in the nets all year, and out in the middle from mid April to the end of September
};
export const shown = (id) => SHOWN[id] === true || asked.includes(id);
