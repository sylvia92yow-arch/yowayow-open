import { jdEToJDUT, jdUTToJDE } from './delta-t.mjs';
import {
  beijingDayNumber,
  beijingToJD,
  civilToJD,
  decimalYearFromJD,
  formatCivilISO,
  jdToBeijing,
  validateCivilDate,
} from './julian.mjs';
import {
  apparentSolarPosition,
  getSolarTermsOfYear,
  normDeg,
  nutationAndObliquity,
  signedDegDiff,
} from './solar.mjs';

const DEG_TO_RAD = Math.PI / 180;

// Meeus Ch. 47 Table 47.A: 60 periodic terms for Moon's longitude (ELP2000-82 truncated)
// [D, M, M', F, SigmaL (0.000001 deg)]
const LUNAR_L_TERMS = [
  [0, 0, 1, 0, 6288774],
  [2, 0, -1, 0, 1274027],
  [2, 0, 0, 0, 658314],
  [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793],
  [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322],
  [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923],
  [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383],
  [2, 0, 0, -2, 15327],
  [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675],
  [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548],
  [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766],
  [1, 0, -1, 0, -5163],
  [1, 1, 0, 0, 4987],
  [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994],
  [4, 0, 0, 0, 3861],
  [2, 0, -3, 0, 3665],
  [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602],
  [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348],
  [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120],
  [0, 2, 0, 0, -2069],
  [2, -2, -1, 0, 2048],
  [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595],
  [4, -1, -1, 0, 1215],
  [0, 0, 2, 2, -1110],
  [3, 0, -1, 0, -892],
  [2, 1, 1, 0, -810],
  [4, -1, -2, 0, 759],
  [0, 2, -1, 0, -713],
  [2, 2, -1, 0, -700],
  [2, 1, -2, 0, 691],
  [2, -1, 0, -2, 596],
  [4, 0, 1, 0, 549],
  [0, 0, 4, 0, 537],
  [4, -1, 0, 0, 520],
  [1, 0, -2, 0, -487],
  [2, 1, 0, -2, -399],
  [0, 0, 2, -2, -381],
  [1, 1, 1, 0, 351],
  [3, 0, -2, 0, -340],
  [4, 0, -3, 0, 330],
  [2, -1, 2, 0, 327],
  [0, 2, 1, 0, -323],
  [1, 1, -1, 0, 299],
  [2, 0, 3, 0, 294],
  [2, 0, -1, -2, 0],
];

export function apparentLunarLongitude(jde) {
  const t = (jde - 2451545.0) / 36525.0;
  const lp = normDeg(218.3164477 + 481267.88123421 * t - 0.0015786 * t ** 2 + t ** 3 / 538841 - t ** 4 / 65194000);
  const d = normDeg(297.8501921 + 445267.1114034 * t - 0.0018819 * t ** 2 + t ** 3 / 545868 - t ** 4 / 113065000) * DEG_TO_RAD;
  const m = normDeg(357.5291092 + 35999.0502909 * t - 0.0001536 * t ** 2 + t ** 3 / 24490000) * DEG_TO_RAD;
  const mp = normDeg(134.9633964 + 477198.8675055 * t + 0.0087414 * t ** 2 + t ** 3 / 69699 - t ** 4 / 14712000) * DEG_TO_RAD;
  const f = normDeg(93.2720950 + 483202.0175233 * t - 0.0036539 * t ** 2 - t ** 3 / 3526000 + t ** 4 / 863310000) * DEG_TO_RAD;

  const a1 = normDeg(119.75 + 131.849 * t) * DEG_TO_RAD;
  const a2 = normDeg(53.09 + 479264.290 * t) * DEG_TO_RAD;
  const lpRad = lp * DEG_TO_RAD;
  const e = 1 - 0.002516 * t - 0.0000074 * t * t;
  const e2 = e * e;

  let sigmaL = 0;
  for (let i = 0; i < LUNAR_L_TERMS.length; i++) {
    const [kD, kM, kMp, kF, coeff] = LUNAR_L_TERMS[i];
    if (coeff === 0) continue;
    const arg = kD * d + kM * m + kMp * mp + kF * f;
    let factor = 1;
    if (kM === 1 || kM === -1) factor = e;
    else if (kM === 2 || kM === -2) factor = e2;
    sigmaL += coeff * factor * Math.sin(arg);
  }
  sigmaL += 3958 * Math.sin(a1) + 1962 * Math.sin(lpRad - f) + 318 * Math.sin(a2);

  const { deltaPsiDeg } = nutationAndObliquity(jde);
  return normDeg(lp + sigmaL / 1000000 + deltaPsiDeg);
}

export function moonSunElongation(jde) {
  const sunLon = apparentSolarPosition(jde).trueEclipticLongitudeDeg;
  const moonLon = apparentLunarLongitude(jde);
  return normDeg(moonLon - sunLon);
}

export function approxNewMoonJDE(k) {
  const t = k / 1236.85;
  return 2451550.09766
    + 29.530588861 * k
    + 0.00015437 * t * t
    - 0.000000150 * t ** 3
    + 0.00000000073 * t ** 4;
}

const NEW_MOON_CACHE = new Map();

export function exactNewMoonByK(k) {
  const cached = NEW_MOON_CACHE.get(k);
  if (cached) return cached;

  let jde = approxNewMoonJDE(k);
  for (let i = 0; i < 12; i++) {
    const sunLon = apparentSolarPosition(jde).trueEclipticLongitudeDeg;
    const moonLon = apparentLunarLongitude(jde);
    const diff = signedDegDiff(moonLon, sunLon); // want 0
    if (Math.abs(diff) < 1e-7) break;
    // Mean synodic rate ~12.190749 deg/day; secant refinement after step 0
    jde -= diff / 12.19074912;
  }
  const jdUT = jdEToJDUT(jde);
  const entry = {
    k,
    jde,
    jdUT,
    dayNum: beijingDayNumber(jdUT),
  };
  if (NEW_MOON_CACHE.size >= 4000) {
    NEW_MOON_CACHE.delete(NEW_MOON_CACHE.keys().next().value);
  }
  NEW_MOON_CACHE.set(k, entry);
  return entry;
}

const MOON_PHASE_NAMES = [
  { zh: '新月（朔）', en: 'New Moon' },
  { zh: '峨眉月', en: 'Waxing Crescent' },
  { zh: '上弦月', en: 'First Quarter' },
  { zh: '盈凸月', en: 'Waxing Gibbous' },
  { zh: '满月（望）', en: 'Full Moon' },
  { zh: '亏凸月', en: 'Waning Gibbous' },
  { zh: '下弦月', en: 'Last Quarter' },
  { zh: '残月', en: 'Waning Crescent' },
];

export function getMoonPhase(jdUT) {
  const jde = jdUTToJDE(jdUT);
  const elongationDeg = moonSunElongation(jde);
  const illumination = (1 - Math.cos(elongationDeg * DEG_TO_RAD)) / 2;
  // Center New/Full/Quarter phases on narrow +/- 7.5 deg windows for clear traditional naming
  let idx;
  if (elongationDeg < 7.5 || elongationDeg >= 352.5) idx = 0;
  else if (elongationDeg < 82.5) idx = 1;
  else if (elongationDeg < 97.5) idx = 2;
  else if (elongationDeg < 172.5) idx = 3;
  else if (elongationDeg < 187.5) idx = 4;
  else if (elongationDeg < 262.5) idx = 5;
  else if (elongationDeg < 277.5) idx = 6;
  else idx = 7;

  return {
    elongationDeg: Number(elongationDeg.toFixed(4)),
    illuminationFraction: Number(illumination.toFixed(4)),
    ageDaysApprox: Number(((elongationDeg / 360) * 29.530588861).toFixed(2)),
    ...MOON_PHASE_NAMES[idx],
  };
}

function findNewMoonKBeforeOrOnDay(dayNum) {
  const y = decimalYearFromJD(dayNum - 0.5);
  let k = Math.round((y - 2000.014) * 12.3685);
  while (exactNewMoonByK(k + 1).dayNum <= dayNum) k += 1;
  while (exactNewMoonByK(k).dayNum > dayNum) k -= 1;
  return k;
}

const SUI_CACHE = new Map();

/**
 * GB/T 33661-2017 Chinese Lunar Sui (from Winter Solstice of `wsYear` to next Winter Solstice)
 */
function buildLunarSui(wsYear, calendarMode = 'historical') {
  const key = `${calendarMode}:${wsYear}`;
  const cached = SUI_CACHE.get(key);
  if (cached) return cached;

  const termsCurr = getSolarTermsOfYear(wsYear, calendarMode);
  const termsNext = getSolarTermsOfYear(wsYear + 1, calendarMode);
  const ws0 = termsCurr[termsCurr.length - 1]; // 冬至 of wsYear
  const ws1 = termsNext[termsNext.length - 1]; // 冬至 of wsYear + 1

  const ws0Day = beijingDayNumber(ws0.jdUT);
  const ws1Day = beijingDayNumber(ws1.jdUT);

  const k0 = findNewMoonKBeforeOrOnDay(ws0Day);
  const kEnd = findNewMoonKBeforeOrOnDay(ws1Day); // Month containing ws1 (excluded from this Sui)
  const monthCount = kEnd - k0; // 12 or 13

  // Collect all Major Solar Terms (中气, multiples of 30°) strictly starting from ws0 through ws1 - 1
  const qiCandidates = [
    ...termsCurr.filter((t) => t.isQi && beijingDayNumber(t.jdUT) >= ws0Day),
    ...termsNext.filter((t) => t.isQi && beijingDayNumber(t.jdUT) < ws1Day),
  ];
  const qiDays = qiCandidates.map((t) => beijingDayNumber(t.jdUT));

  const newMoons = [];
  for (let k = k0; k <= kEnd; k++) {
    newMoons.push(exactNewMoonByK(k));
  }

  let leapAssigned = false;
  let seqNum = 11; // Always begins at Month 11 (冬月) containing ws0
  const months = [];

  for (let i = 0; i < monthCount; i++) {
    const startDay = newMoons[i].dayNum;
    const endDay = newMoons[i + 1].dayNum;
    const dayCount = endDay - startDay;
    const hasQi = qiDays.some((q) => q >= startDay && q < endDay);

    let isLeap = false;
    let monthNum;
    if (monthCount === 13 && i > 0 && !leapAssigned && !hasQi) {
      isLeap = true;
      leapAssigned = true;
      monthNum = months[i - 1].month;
    } else {
      monthNum = seqNum;
      seqNum = seqNum === 12 ? 1 : seqNum + 1;
    }

    // Determine nominal lunar year after stepping past Month 12 -> Month 1
    let lunarYear;
    if (i === 0) lunarYear = wsYear;
    else if (months[i - 1].month === 12 && !isLeap && monthNum === 1) lunarYear = wsYear + 1;
    else if (monthNum >= 11 && months[0].lunarYear === wsYear && !months.some((m) => m.month === 1)) lunarYear = wsYear;
    else lunarYear = months[i - 1].lunarYear;

    const startCivil = jdToBeijing(newMoons[i].jdUT, calendarMode);
    months.push({
      lunarYear,
      month: monthNum,
      isLeap,
      dayCount,
      startDay,
      endDay,
      startJDUT: newMoons[i].jdUT,
      startCivil,
    });
  }

  if (SUI_CACHE.size >= 300) {
    SUI_CACHE.delete(SUI_CACHE.keys().next().value);
  }
  SUI_CACHE.set(key, months);
  return months;
}

const LUNAR_MONTH_NAMES_ZH = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
const LUNAR_DAY_NAMES_ZH = [
  '',
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];

export function formatLunarMonthNameZh(month, isLeap = false) {
  return `${isLeap ? '闰' : ''}${LUNAR_MONTH_NAMES_ZH[month - 1]}月`;
}

export function getLunarMonthsOfYear(lunarYear, calendarMode = 'historical') {
  const prevSui = buildLunarSui(lunarYear - 1, calendarMode);
  const currSui = buildLunarSui(lunarYear, calendarMode);
  return [...prevSui, ...currSui].filter((m) => m.lunarYear === lunarYear);
}

export function solarToLunar(input, calendarMode = 'historical') {
  let jdUT;
  let beijingCivil;
  if (typeof input === 'number') {
    jdUT = input;
    beijingCivil = jdToBeijing(jdUT, calendarMode);
  } else {
    validateCivilDate(input, calendarMode);
    jdUT = beijingToJD(input, calendarMode);
    beijingCivil = { hour: 12, minute: 0, second: 0, ...input };
  }

  const dayNum = beijingDayNumber(jdUT);
  const y = beijingCivil.year;

  // A civil date in year `y` always falls in either Sui(y - 1) or Sui(y)
  let found = buildLunarSui(y - 1, calendarMode).find((m) => dayNum >= m.startDay && dayNum < m.endDay);
  if (!found) {
    found = buildLunarSui(y, calendarMode).find((m) => dayNum >= m.startDay && dayNum < m.endDay);
  }
  if (!found) {
    found = buildLunarSui(y - 2, calendarMode).find((m) => dayNum >= m.startDay && dayNum < m.endDay);
  }
  if (!found) {
    throw new Error(`Unable to map JD ${jdUT} (${formatCivilISO(beijingCivil)}) to lunar calendar`);
  }

  const day = dayNum - found.startDay + 1;
  return {
    year: found.lunarYear,
    month: found.month,
    isLeap: found.isLeap,
    day,
    monthDayCount: found.dayCount,
    monthNameZh: formatLunarMonthNameZh(found.month, found.isLeap),
    dayNameZh: LUNAR_DAY_NAMES_ZH[day] || `${day}日`,
  };
}

export function lunarToSolar(input, calendarMode = 'historical') {
  const { year, month, isLeap = false, day, hour = 12, minute = 0, second = 0 } = input || {};
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(day) || day < 1) {
    throw new Error(`invalid_lunar_date: ${JSON.stringify(input)}`);
  }
  const months = getLunarMonthsOfYear(year, calendarMode);
  const target = months.find((m) => m.month === month && m.isLeap === Boolean(isLeap));
  if (!target) {
    throw new Error(`nonexistent_lunar_month: ${year}-${isLeap ? 'leap-' : ''}${month}`);
  }
  if (day > target.dayCount) {
    throw new Error(`invalid_lunar_day: ${year}-${isLeap ? 'leap-' : ''}${month}-${day} (max ${target.dayCount})`);
  }

  const targetBeijingDayNum = target.startDay + (day - 1);
  // Beijing midnight at start of targetBeijingDayNum is targetBeijingDayNum - 0.5 - 8/24 UT
  const jdUT = targetBeijingDayNum - 0.5 + (hour - 8 + minute / 60 + second / 3600) / 24;
  const civil = jdToBeijing(jdUT, calendarMode);
  validateCivilDate(civil, calendarMode);
  return {
    civil,
    iso: formatCivilISO(civil),
    jdUT,
    solarJDForNoon: civilToJD({ ...civil, hour: 12, minute: 0, second: 0 }, calendarMode),
  };
}
