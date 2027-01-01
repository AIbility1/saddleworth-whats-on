// What every reading is taken under: the rows of the table, the weather, the phone, and the way that is walked and driven.
// Change a number here and the new readings can no longer be set beside the old ones: say so in README.md.

export const PHONE = { width: 390, height: 844, sharpness: 2 }; // the page itself draws a touch screen at 1.5 dots at most
export const SLOW = 4; // "held to a quarter": the browser makes the page's own work take four times as long. The graphics card is not slowed

// One reading of the weather, held for the whole of the record, so that no reading depends on the day it was taken or on the weather service
const DRY = { weather_code: 1, cloud_cover: 20, cloud_cover_low: 10, cloud_cover_mid: 10, cloud_cover_high: 10, precipitation: 0, showers: 0, snowfall: 0, visibility: 30000, wind_speed_10m: 8, wind_direction_10m: 236, wind_gusts_10m: 14, temperature_2m: 18, relative_humidity_2m: 55, dew_point_2m: 9, surface_temperature: 20, snow_depth: 0, et0_fao_evapotranspiration: .2 };
const WET = { ...DRY, weather_code: 63, cloud_cover: 100, cloud_cover_low: 100, cloud_cover_mid: 90, cloud_cover_high: 60, precipitation: 2.5, visibility: 9000, wind_speed_10m: 24, wind_gusts_10m: 40, temperature_2m: 6, relative_humidity_2m: 95, dew_point_2m: 5, surface_temperature: 6, et0_fao_evapotranspiration: 0 };

// `map`: whether the small round map is up. The clear day and the rainy night have it put away, so that its own cost can be seen
export const ROWS = {
  day: { name: 'Clear day', at: '2026-06-24T12:00:00Z', weather: DRY, map: false },
  night: { name: 'Rainy night', at: '2027-01-15T21:00:00Z', weather: WET, map: false },
  map: { name: 'Clear day, small map open', at: '2026-06-24T12:00:00Z', weather: DRY, map: true },
};

// Uppermill High Street on foot, going east from where a visitor arrives; and the first ride by car, west through the village towards Greenfield
export const WALK = [[24.2, 8.3], [43.9, 8.6], [65.9, 9.2], [85.3, 9.7], [110.3, 10.7], [140.3, 10.6], [180.3, 11.3], [246.3, 11.7], [301.1, 11.5], [322, 12.6]];
export const DRIVE = [[24.2, 8.3], [0.9, 8], [-28.1, 8.1], [-61, 8.6], [-84.5, 12.9], [-110.7, 22.7], [-136.9, 37.2], [-169, 57.4], [-204.6, 83.2], [-245, 113.4], [-288.5, 147], [-322.4, 175], [-347.6, 202], [-375.8, 239.6], [-409.9, 288.9], [-441.1, 332.9], [-464.7, 380.4], [-475.4, 420], [-487, 463.4], [-497.6, 493.4]];
// where the pictures are taken apart to see what is drawn: three stands on the walk, looking along the street both ways
export const STANDS = [[24.2, 8.3], [85.3, 9.7], [180.3, 11.3]];
