import assert from 'node:assert/strict';
import {
  CALENDAR_RANGE,
  CORE_VERSION,
  Lunar,
  LunarUtil,
  LunarYear,
  Solar,
  SolarUtil,
  beijingToJD,
  civilToJD,
  exactNewMoonByK,
  getSolarTermsOfYear,
  inspectDate,
  lunarToSolar,
  solarToLunar,
  validateCivilDate,
} from '../packages/calendar-core/index.mjs';

assert.equal(CORE_VERSION, 'yowayow-core-v1');
assert.deepEqual(CALENDAR_RANGE, { minYear: -2999, maxYear: 3000 });

// 1. 6,000-year range, historical 1582 Gregorian cutover, and Julian anchors
assert.throws(
  () => validateCivilDate({ year: 1582, month: 10, day: 10 }, 'historical'),
  /invalid_historical_gap_date/,
);
assert.equal(
  beijingToJD({ year: 1582, month: 10, day: 15, hour: 12 }, 'historical')
    - beijingToJD({ year: 1582, month: 10, day: 4, hour: 12 }, 'historical'),
  1,
);

const chibi = inspectDate({ year: 1082, month: 8, day: 12, hour: 12 });
assert.equal(chibi.ganzhi.year, '壬戌');
assert.equal(chibi.lunar.month, 7);
assert.equal(chibi.lunar.day, 16);

for (const y of [-2999, -2000, -1046, -221, 0, 1082, 1582, 1900, 2026, 3000]) {
  const back = solarToLunar(lunarToSolar({ year: y, month: 6, isLeap: false, day: 15 }).jdUT);
  assert.equal(back.year, y);
  assert.equal(back.month, 6);
  assert.equal(back.day, 15);
}

// 2. NASA Five Millennium Canon of Solar Eclipses (NASA/TP-2006-214141) ancient anchors
for (const [label, year, month, day, hour, minute, second] of [
  ['Catalog #00001 (-1999-06-12)', -1999, 6, 12, 3, 14, 51],
  ['Catalog #00002 (-1999-12-05)', -1999, 12, 5, 23, 45, 23],
  ['Catalog #00003 (-1998-06-01)', -1998, 6, 1, 18, 9, 16],
  ['Catalog #00004 (-1998-11-25)', -1998, 11, 25, 5, 57, 3],
  ['Bur-Sagale (-0762-06-15)', -762, 6, 15, 14, 7, 32],
  ['Thales (-0584-05-28)', -584, 5, 28, 19, 28, 50],
]) {
  const nasaJDE = civilToJD({ year, month, day, hour, minute, second }, 'historical');
  const kApprox = Math.round((year + (month - 0.5) / 12 - 2000.014) * 12.3685);
  let best = null;
  for (let dk = -3; dk <= 3; dk += 1) {
    const nm = exactNewMoonByK(kApprox + dk);
    if (!best || Math.abs(nm.jde - nasaJDE) < Math.abs(best.jde - nasaJDE)) best = nm;
  }
  const diffMin = Math.abs(best.jde - nasaJDE) * 1440;
  assert.ok(diffMin <= 8, `${label} diffMin=${diffMin.toFixed(2)}`);
}

// 3. Midnight-boundary New Moons (verified against NASA JPL)
for (const [y, m, d, expMonth, expDay] of [
  [1914, 11, 17, 9, 30],
  [1914, 11, 18, 10, 1],
  [1916, 2, 3, 12, 30],
  [1916, 2, 4, 1, 1],
  [1920, 11, 10, 9, 30],
  [1920, 11, 11, 10, 1],
  [2097, 8, 7, 6, 30],
  [2097, 8, 8, 7, 1],
]) {
  const l = solarToLunar({ year: y, month: m, day: d, hour: 12 });
  assert.equal(l.month, expMonth, `${y}-${m}-${d} month`);
  assert.equal(l.day, expDay, `${y}-${m}-${d} day`);
}

// 4. 2026 Solar terms precision sanity check
const xiaohan = getSolarTermsOfYear(2026).find((t) => t.name === '小寒');
assert.equal(xiaohan.iso, '2026-01-05T16:23:04');

// 5. BaZi deterministic golden cases (late-Zi sects, leap lunar month, before/after Lichun, Yun, Four Palaces)
const sect2 = Solar.fromYmdHms(1988, 2, 15, 23, 30, 0).getLunar().getEightChar();
sect2.setSect(2);
assert.deepEqual([sect2.getYear(), sect2.getMonth(), sect2.getDay(), sect2.getTime()], ['戊辰', '甲寅', '庚子', '戊子']);

const sect1 = Solar.fromYmdHms(1988, 2, 15, 23, 30, 0).getLunar().getEightChar();
sect1.setSect(1);
assert.deepEqual([sect1.getYear(), sect1.getMonth(), sect1.getDay(), sect1.getTime()], ['戊辰', '甲寅', '辛丑', '戊子']);

const preLichun = Solar.fromYmdHms(1988, 2, 2, 22, 30, 0).getLunar().getEightChar();
assert.deepEqual([preLichun.getYear(), preLichun.getMonth(), preLichun.getDay(), preLichun.getTime()], ['丁卯', '癸丑', '丁亥', '辛亥']);

const leapLunar = Lunar.fromYmdHms(2023, -2, 1, 12, 0, 0);
assert.equal(leapLunar.getSolar().toYmd(), '2023-03-22');
const leapEC = leapLunar.getEightChar();
assert.deepEqual([leapEC.getYear(), leapEC.getMonth(), leapEC.getDay(), leapEC.getTime()], ['癸卯', '乙卯', '己卯', '庚午']);

const yunCase = Solar.fromYmdHms(1981, 1, 29, 23, 37, 0).getLunar().getEightChar();
yunCase.setSect(2);
const yun = yunCase.getYun(0, 1);
assert.equal(yun.isForward(), false);
assert.equal(yun.getStartYear(), 8);
assert.equal(yun.getStartMonth(), 0);
assert.equal(yun.getStartDay(), 20);
assert.equal(yunCase.getTaiYuan(), '庚辰');
assert.equal(yunCase.getTaiXi(), '壬午');
assert.equal(yunCase.getMingGong(), '庚辰');
assert.equal(yunCase.getShenGong(), '戊寅');

assert.equal(SolarUtil.getDaysOfMonth(2024, 2), 29);
assert.equal(LunarUtil.NAYIN['甲午'], '沙中金');
assert.equal(LunarYear.fromYear(2025).getMonths().filter((m) => m.getYear() === 2025).length, 13);

console.log('calendar.test.mjs PASSED (6,000y + NASA ancient eclipses + midnight New Moons + BaZi golden cases)');
