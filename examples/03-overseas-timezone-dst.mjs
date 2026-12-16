import {
  getGanzhi,
  inspectDate,
  toTrueSolarTime,
} from '../packages/calendar-core/index.mjs';

/**
 * Common pitfall for global metaphysics apps:
 * Solar terms (24 节气) happen at physical astronomical instants (normally anchored
 * in China Standard Time UTC+8). You must convert overseas local wall clock (with DST)
 * -> UTC instant (JD UT) -> Beijing clock / physical term instant, NEVER feed overseas
 * wall clock hours directly into a China-standard calendar table.
 */

// Case 1: Born 1990-02-03 22:00 EST (UTC-5) in New York (-74.006°E)
// In Beijing UTC+8 this instant is 1990-02-04 11:00 -> AFTER 1990 立春 (10:14 Beijing time)!
const utcOffsetMinutes = -5 * 60;
const nyYearInfo = inspectDate(
  { year: 1990, month: 2, day: 3, hour: 22, minute: 0, second: 0 },
  { utcOffsetMinutes, longitude: -74.006 },
);

console.log('New York 1990-02-03 22:00 EST:');
console.log('  Converted Beijing time:', nyYearInfo.beijing.iso);
console.log('  True Solar offset (NY):', nyYearInfo.trueSolar);
console.log('  BaZi Year / Month Pillars (physical Lichun check):', nyYearInfo.ganzhi.year, nyYearInfo.ganzhi.month);

// Contrast with feeding 1990-02-03 22:00 as if it were UTC+8 (wrong by 13h -> gives old year!)
const naiveWrong = getGanzhi({ year: 1990, month: 2, day: 3, hour: 22, minute: 0, second: 0 });
console.log('Naive (wrong) local-clock lookup:', naiveWrong.year, naiveWrong.month);

// True Solar Time standalone helper for DST day (2026-03-08 03:30 EDT, UTC-4)
const nyDstSolar = toTrueSolarTime({
  year: 2026,
  month: 3,
  day: 8,
  hour: 3,
  minute: 30,
  second: 0,
  utcOffsetMinutes: -4 * 60,
  longitude: -74,
});
console.log('2026-03-08 03:30 EDT True Solar:', nyDstSolar);
