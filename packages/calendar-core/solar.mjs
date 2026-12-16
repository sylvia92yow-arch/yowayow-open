import { jdEToJDUT, jdUTToJDE } from './delta-t.mjs';
import { beijingToJD, civilToJD, formatCivilISO, jdToBeijing, jdToCivil, validateCivilDate } from './julian.mjs';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function normDeg(deg) {
  const x = deg % 360;
  return x < 0 ? x + 360 : x;
}

export function signedDegDiff(a, b) {
  let d = (a - b) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

// VSOP87D Earth heliocentric longitude L0..L5 (Jean Meeus Appendix III, scaled by 1e8 rad)
const EARTH_L0 = [
  [175347046, 0, 0],
  [3341656, 4.6692568, 6283.07585],
  [34894, 4.6261, 12566.1517],
  [3497, 2.7441, 5753.3849],
  [3418, 2.8289, 3.5231],
  [3136, 3.6277, 77713.7715],
  [2676, 4.4181, 7860.4194],
  [2343, 6.1352, 3930.2097],
  [1324, 0.7425, 11506.7698],
  [1273, 2.0371, 529.691],
  [1199, 1.1096, 1577.3435],
  [990, 5.233, 5884.927],
  [902, 2.045, 26.298],
  [857, 3.508, 398.149],
  [780, 1.179, 5223.694],
  [753, 2.533, 5507.553],
  [505, 4.583, 18849.228],
  [492, 4.205, 775.523],
  [357, 2.92, 0.067],
  [317, 5.849, 11790.629],
  [284, 1.899, 796.298],
  [271, 0.315, 10977.079],
  [243, 0.345, 5486.778],
  [206, 4.806, 2544.314],
  [205, 1.869, 5573.143],
  [202, 2.458, 6069.777],
  [156, 0.833, 213.299],
  [132, 3.411, 2942.463],
  [126, 1.083, 20.775],
  [115, 0.645, 0.98],
  [103, 0.636, 4694.003],
  [102, 0.976, 15720.839],
  [102, 4.267, 7.114],
  [99, 6.21, 2146.17],
  [98, 0.68, 155.42],
  [86, 5.98, 161000.69],
  [85, 1.3, 6275.96],
  [85, 3.67, 71430.7],
  [80, 1.81, 17260.15],
  [79, 3.04, 12036.46],
  [75, 1.76, 5088.63],
  [74, 3.5, 3154.69],
  [74, 4.68, 801.82],
  [70, 0.83, 9437.76],
  [62, 3.98, 8827.39],
  [61, 1.82, 7084.9],
  [57, 2.78, 6286.6],
  [56, 4.39, 14143.5],
  [56, 3.47, 6279.55],
  [52, 0.19, 12139.55],
  [52, 1.33, 1748.02],
  [51, 0.28, 5856.48],
  [49, 0.49, 1194.45],
  [41, 5.37, 8429.24],
  [41, 2.4, 19651.05],
  [39, 6.17, 10447.39],
  [37, 6.04, 10213.29],
  [37, 2.57, 1059.38],
  [36, 1.71, 2352.87],
  [36, 1.78, 6812.77],
  [33, 0.59, 17789.85],
  [30, 0.44, 83996.85],
  [30, 2.74, 1349.87],
  [25, 3.16, 4690.48],
];

const EARTH_L1 = [
  [628331966747, 0, 0],
  [206059, 2.678235, 6283.07585],
  [4303, 2.6351, 12566.1517],
  [425, 1.59, 3.523],
  [119, 5.796, 26.298],
  [109, 2.966, 1577.344],
  [93, 2.59, 18849.23],
  [72, 1.14, 529.69],
  [68, 1.87, 398.15],
  [67, 4.41, 5507.55],
  [59, 2.89, 5223.69],
  [56, 2.17, 155.42],
  [45, 0.4, 796.3],
  [36, 0.47, 775.52],
  [29, 2.65, 7.11],
  [21, 5.34, 0.98],
  [19, 1.85, 5486.78],
  [19, 4.97, 213.3],
  [17, 2.99, 6275.96],
  [16, 0.03, 2544.31],
  [16, 1.43, 2146.17],
  [15, 1.21, 10977.08],
  [12, 2.83, 1748.02],
  [12, 3.26, 5088.63],
  [12, 5.27, 1194.45],
  [12, 2.08, 4694],
  [11, 0.77, 553.57],
  [10, 1.3, 6286.6],
  [10, 4.24, 1349.87],
  [9, 2.7, 242.73],
  [9, 5.64, 951.72],
  [8, 5.3, 2352.87],
  [6, 2.65, 9437.76],
  [6, 4.67, 4690.48],
];

const EARTH_L2 = [
  [52919, 0, 0],
  [8720, 1.0721, 6283.0758],
  [309, 0.867, 12566.152],
  [27, 0.05, 3.52],
  [16, 5.19, 26.3],
  [16, 3.68, 155.42],
  [10, 0.76, 18849.23],
  [9, 2.06, 77713.77],
  [7, 0.83, 775.52],
  [5, 4.66, 1577.34],
  [4, 1.03, 7.11],
  [4, 3.44, 5573.14],
  [3, 5.14, 796.3],
  [3, 6.05, 5507.55],
  [3, 1.19, 242.73],
  [3, 6.12, 529.69],
  [3, 0.31, 398.15],
  [3, 2.28, 553.57],
  [2, 4.38, 5223.69],
  [2, 3.75, 0.98],
];

const EARTH_L3 = [
  [289, 5.844, 6283.076],
  [35, 0, 0],
  [17, 5.49, 12566.15],
  [3, 5.2, 155.42],
  [1, 4.72, 3.52],
  [1, 5.3, 18849.23],
  [1, 5.97, 242.73],
];

const EARTH_L4 = [
  [114, 3.142, 0],
  [8, 4.13, 6283.08],
  [1, 3.84, 12566.15],
];

const EARTH_L5 = [[1, 3.14, 0]];

const EARTH_R0 = [
  [100013989, 0, 0],
  [1670700, 3.0984635, 6283.07585],
  [13956, 3.05525, 12566.1517],
  [3084, 5.1985, 77713.7715],
  [1628, 1.1739, 5753.3849],
  [1576, 2.8469, 7860.4194],
  [925, 5.453, 11506.77],
  [542, 4.564, 3930.21],
  [472, 3.661, 5884.927],
  [346, 0.964, 5507.553],
  [329, 5.9, 5223.694],
  [307, 0.299, 5573.143],
  [243, 4.273, 11790.629],
  [212, 5.847, 1577.344],
  [186, 5.022, 10977.079],
  [175, 3.012, 18849.228],
  [110, 5.055, 5486.778],
  [98, 0.89, 6069.78],
  [86, 5.69, 15720.84],
  [86, 1.27, 161000.69],
  [65, 0.27, 17260.15],
  [63, 0.92, 529.69],
  [57, 2.01, 83996.85],
  [56, 5.24, 71430.7],
  [49, 3.25, 2544.31],
  [47, 2.58, 775.52],
  [45, 5.54, 9437.76],
  [43, 6.01, 6275.96],
  [39, 5.36, 4694],
  [38, 2.39, 8827.39],
  [37, 0.83, 19651.05],
  [37, 4.9, 12139.55],
  [36, 1.67, 12036.46],
  [35, 1.84, 2942.46],
  [33, 0.24, 7084.9],
  [32, 0.18, 5088.63],
  [32, 1.78, 398.15],
  [28, 1.21, 6286.6],
  [28, 1.9, 6279.55],
  [26, 4.59, 10447.39],
];

const EARTH_R1 = [
  [103019, 1.10749, 6283.07585],
  [1721, 1.0644, 12566.1517],
  [702, 3.142, 0],
  [32, 1.02, 18849.23],
  [31, 2.84, 5507.55],
  [25, 1.32, 5223.69],
  [18, 1.42, 1577.34],
  [10, 5.91, 10977.08],
  [9, 1.42, 6275.96],
  [9, 0.27, 5486.78],
];

const EARTH_R2 = [
  [4359, 5.7846, 6283.0758],
  [124, 5.579, 12566.152],
  [12, 3.14, 0],
  [9, 3.63, 77713.77],
  [6, 1.87, 5573.14],
  [3, 5.47, 18849.23],
];

function sumSeries(terms, tau) {
  let sum = 0;
  for (let i = 0; i < terms.length; i++) {
    const [a, b, c] = terms[i];
    sum += a * Math.cos(b + c * tau);
  }
  return sum;
}

export function earthHeliocentric(jde) {
  const tau = (jde - 2451545.0) / 365250.0;
  const l = (
    sumSeries(EARTH_L0, tau)
    + tau * sumSeries(EARTH_L1, tau)
    + tau * tau * sumSeries(EARTH_L2, tau)
    + tau ** 3 * sumSeries(EARTH_L3, tau)
    + tau ** 4 * sumSeries(EARTH_L4, tau)
    + tau ** 5 * sumSeries(EARTH_L5, tau)
  ) / 1e8;

  const r = (
    sumSeries(EARTH_R0, tau)
    + tau * sumSeries(EARTH_R1, tau)
    + tau * tau * sumSeries(EARTH_R2, tau)
  ) / 1e8;

  return {
    longitudeDeg: normDeg(l * RAD_TO_DEG),
    radiusAU: r,
  };
}

// IAU 1980 Nutation (top 22 periodic terms for ~0.05" precision)
// [D, M, M', F, Omega, psi0, psiT, eps0, epsT] (0.0001 arcsec units)
const NUTATION_TERMS = [
  [0, 0, 0, 0, 1, -171996, -174.2, 92025, 8.9],
  [-2, 0, 0, 2, 2, -13187, -1.6, 5736, -3.1],
  [0, 0, 0, 2, 2, -2274, -0.2, 977, -0.5],
  [0, 0, 0, 0, 2, 2062, 0.2, -895, 0.5],
  [0, 1, 0, 0, 0, 1426, -3.4, 54, -0.1],
  [0, 0, 1, 0, 0, 712, 0.1, -7, 0],
  [-2, 1, 0, 2, 2, -517, 1.2, 224, -0.6],
  [0, 0, 0, 2, 1, -386, -0.4, 200, 0],
  [0, 0, 1, 2, 2, -301, 0, 129, -0.1],
  [-2, -1, 0, 2, 2, 217, -0.5, -95, 0.3],
  [-2, 0, 1, 0, 0, -158, 0, 0, 0],
  [-2, 0, 0, 2, 1, 129, 0.1, -70, 0],
  [0, 0, -1, 2, 2, 123, 0, -53, 0],
  [2, 0, 0, 0, 0, 63, 0, 0, 0],
  [0, 0, 1, 0, 1, 63, 0.1, -33, 0],
  [2, 0, -1, 2, 2, -59, 0, 26, 0],
  [0, 0, -1, 0, 1, -58, -0.1, 32, 0],
  [0, 0, 1, 2, 1, -51, 0, 27, 0],
  [-2, 0, 2, 0, 0, 48, 0, 0, 0],
  [0, 0, -2, 2, 1, 46, 0, -24, 0],
  [2, 0, 0, 2, 2, -38, 0, 16, 0],
  [0, 0, 2, 2, 2, -31, 0, 13, 0],
];

export function nutationAndObliquity(jde) {
  const t = (jde - 2451545.0) / 36525.0;
  const d = (297.85036 + 445267.11148 * t - 0.0019142 * t ** 2 + t ** 3 / 189474) * DEG_TO_RAD;
  const m = (357.52772 + 35999.05034 * t - 0.0001603 * t ** 2 - t ** 3 / 300000) * DEG_TO_RAD;
  const mp = (134.96298 + 477198.867398 * t + 0.0086972 * t ** 2 + t ** 3 / 56250) * DEG_TO_RAD;
  const f = (93.27191 + 483202.017538 * t - 0.0036825 * t ** 2 + t ** 3 / 327270) * DEG_TO_RAD;
  const om = (125.04452 - 1934.136261 * t + 0.0020708 * t ** 2 + t ** 3 / 450000) * DEG_TO_RAD;

  let dPsi = 0; // 0.0001"
  let dEps = 0;
  for (let i = 0; i < NUTATION_TERMS.length; i++) {
    const [kD, kM, kMp, kF, kO, p0, pT, e0, eT] = NUTATION_TERMS[i];
    const arg = kD * d + kM * m + kMp * mp + kF * f + kO * om;
    dPsi += (p0 + pT * t) * Math.sin(arg);
    dEps += (e0 + eT * t) * Math.cos(arg);
  }
  const deltaPsiDeg = dPsi / 36000000;
  const deltaEpsDeg = dEps / 36000000;

  // Laskar (1986) mean obliquity valid across ±10,000 years
  const u = t / 100;
  const eps0Arcsec = 84381.448
    - 4680.93 * u
    - 1.55 * u ** 2
    + 1999.25 * u ** 3
    - 51.38 * u ** 4
    - 249.67 * u ** 5
    - 39.05 * u ** 6
    + 7.12 * u ** 7
    + 27.87 * u ** 8
    + 5.79 * u ** 9
    + 2.45 * u ** 10;
  const trueObliquityDeg = eps0Arcsec / 3600 + deltaEpsDeg;

  return { deltaPsiDeg, deltaEpsDeg, trueObliquityDeg };
}

export function apparentSolarPosition(jde) {
  const { longitudeDeg, radiusAU } = earthHeliocentric(jde);
  const geometricSunDeg = normDeg(longitudeDeg + 180);
  const { deltaPsiDeg, trueObliquityDeg } = nutationAndObliquity(jde);
  const aberrationDeg = (-20.4898 / radiusAU) / 3600;
  const fk5DeltaDeg = -0.09033 / 3600;
  const apparentLongitudeDeg = normDeg(geometricSunDeg + fk5DeltaDeg + deltaPsiDeg + aberrationDeg);
  return {
    apparentLongitudeDeg,
    trueEclipticLongitudeDeg: normDeg(geometricSunDeg + fk5DeltaDeg + deltaPsiDeg),
    radiusAU,
    deltaPsiDeg,
    trueObliquityDeg,
  };
}

export function apparentSolarLongitude(jde) {
  return apparentSolarPosition(jde).apparentLongitudeDeg;
}

export function equationOfTimeMinutes(jde) {
  const tau = (jde - 2451545.0) / 365250.0;
  // Mean longitude of the Sun referred to the mean equinox of date (Meeus Eq. 28.3)
  const l0 = normDeg(280.4664567 + 360007.6982779 * tau + 0.03032028 * tau ** 2 + tau ** 3 / 49931 - tau ** 4 / 15300 - tau ** 5 / 2000000);
  const { apparentLongitudeDeg, deltaPsiDeg, trueObliquityDeg } = apparentSolarPosition(jde);
  const lamRad = apparentLongitudeDeg * DEG_TO_RAD;
  const epsRad = trueObliquityDeg * DEG_TO_RAD;
  const raDeg = normDeg(Math.atan2(Math.cos(epsRad) * Math.sin(lamRad), Math.cos(lamRad)) * RAD_TO_DEG);
  const eDeg = signedDegDiff(l0 - 0.0057183 + deltaPsiDeg * Math.cos(epsRad), raDeg);
  return eDeg * 4; // 1 degree = 4 minutes
}

export function toTrueSolarTime(input, calendarMode = 'historical') {
  const { year, month, day, hour = 12, minute = 0, second = 0, longitude = 120, utcOffsetMinutes = 480 } = input;
  validateCivilDate({ year, month, day, hour, minute, second }, calendarMode);
  const localWallJD = civilToJD({ year, month, day, hour, minute, second }, calendarMode);
  const localJDUT = localWallJD - utcOffsetMinutes / 1440;
  const eotMin = equationOfTimeMinutes(jdUTToJDE(localJDUT));
  const centralMeridian = (utcOffsetMinutes / 60) * 15;
  const lonOffsetMin = (longitude - centralMeridian) * 4;
  const totalShiftMin = lonOffsetMin + eotMin;
  const wall = jdToCivil(localWallJD + totalShiftMin / 1440, calendarMode);
  return {
    civil: wall,
    iso: formatCivilISO(wall),
    equationOfTimeMinutes: Number(eotMin.toFixed(3)),
    longitudeOffsetMinutes: Number(lonOffsetMin.toFixed(3)),
    totalOffsetMinutes: Number(totalShiftMin.toFixed(3)),
  };
}

// Ordered from Spring Equinox (0°), alternating 气 (Qi, even index) and 节 (Jie, odd index)
export const SOLAR_TERMS = Object.freeze([
  { index: 0, name: '春分', en: 'Spring Equinox', longitude: 0, isQi: true, isJie: false },
  { index: 1, name: '清明', en: 'Pure Brightness', longitude: 15, isQi: false, isJie: true },
  { index: 2, name: '谷雨', en: 'Grain Rain', longitude: 30, isQi: true, isJie: false },
  { index: 3, name: '立夏', en: 'Start of Summer', longitude: 45, isQi: false, isJie: true },
  { index: 4, name: '小满', en: 'Grain Buds', longitude: 60, isQi: true, isJie: false },
  { index: 5, name: '芒种', en: 'Grain in Ear', longitude: 75, isQi: false, isJie: true },
  { index: 6, name: '夏至', en: 'Summer Solstice', longitude: 90, isQi: true, isJie: false },
  { index: 7, name: '小暑', en: 'Minor Heat', longitude: 105, isQi: false, isJie: true },
  { index: 8, name: '大暑', en: 'Major Heat', longitude: 120, isQi: true, isJie: false },
  { index: 9, name: '立秋', en: 'Start of Autumn', longitude: 135, isQi: false, isJie: true },
  { index: 10, name: '处暑', en: 'Limit of Heat', longitude: 150, isQi: true, isJie: false },
  { index: 11, name: '白露', en: 'White Dew', longitude: 165, isQi: false, isJie: true },
  { index: 12, name: '秋分', en: 'Autumn Equinox', longitude: 180, isQi: true, isJie: false },
  { index: 13, name: '寒露', en: 'Cold Dew', longitude: 195, isQi: false, isJie: true },
  { index: 14, name: '霜降', en: 'Frost Descent', longitude: 210, isQi: true, isJie: false },
  { index: 15, name: '立冬', en: 'Start of Winter', longitude: 225, isQi: false, isJie: true },
  { index: 16, name: '小雪', en: 'Minor Snow', longitude: 240, isQi: true, isJie: false },
  { index: 17, name: '大雪', en: 'Major Snow', longitude: 255, isQi: false, isJie: true },
  { index: 18, name: '冬至', en: 'Winter Solstice', longitude: 270, isQi: true, isJie: false },
  { index: 19, name: '小寒', en: 'Minor Cold', longitude: 285, isQi: false, isJie: true },
  { index: 20, name: '大寒', en: 'Major Cold', longitude: 300, isQi: true, isJie: false },
  { index: 21, name: '立春', en: 'Start of Spring', longitude: 315, isQi: false, isJie: true },
  { index: 22, name: '雨水', en: 'Rain Water', longitude: 330, isQi: true, isJie: false },
  { index: 23, name: '惊蛰', en: 'Awakening of Insects', longitude: 345, isQi: false, isJie: true },
]);

export function findSolarTermJDE(approxJDE, targetDeg) {
  let jde = approxJDE;
  for (let i = 0; i < 12; i++) {
    const lon = apparentSolarLongitude(jde);
    const diff = signedDegDiff(targetDeg, lon);
    // Use actual local rate ~0.9856 deg/day; 58 * sin(diff) / 57.3 also exact, linear step converges fast
    const step = diff / 0.98564736;
    jde += step;
    if (Math.abs(diff) < 1e-8) break;
  }
  return jde;
}

function makeTermEntry(termMeta, jde, calendarMode) {
  const jdUT = jdEToJDUT(jde);
  const beijing = jdToBeijing(jdUT, calendarMode);
  return {
    ...termMeta,
    jde,
    jdUT,
    beijing,
    iso: formatCivilISO(beijing),
  };
}

const YEAR_TERMS_CACHE = new Map();

export function getSolarTermsOfYear(year, calendarMode = 'historical') {
  const key = `${calendarMode}:${year}`;
  const cached = YEAR_TERMS_CACHE.get(key);
  if (cached) return cached;

  // Compute starting from 小寒 (285°, early Jan) through 冬至 (270°, Dec) of `year`
  // Approximate Spring Equinox of year Y via Meeus Ch. 27 around Mar 20
  const marchApproxJDE = jdUTToJDE(beijingToJD({ year, month: 3, day: 20, hour: 12 }, 'proleptic_gregorian'));
  const springEquinoxJDE = findSolarTermJDE(marchApproxJDE, 0);

  const list = [];
  // 小寒 (19, 285° -> -75° before Spring Equinox), 大寒 (20), 立春 (21), 雨水 (22), 惊蛰 (23)
  for (let i = 19; i <= 23; i++) {
    const meta = SOLAR_TERMS[i];
    const approx = springEquinoxJDE + ((meta.longitude - 360) / 360) * 365.2422;
    list.push(makeTermEntry(meta, findSolarTermJDE(approx, meta.longitude), calendarMode));
  }
  // 春分 (0, 0°) through 冬至 (18, 270°)
  for (let i = 0; i <= 18; i++) {
    const meta = SOLAR_TERMS[i];
    const approx = springEquinoxJDE + (meta.longitude / 360) * 365.2422;
    list.push(makeTermEntry(meta, findSolarTermJDE(approx, meta.longitude), calendarMode));
  }

  // Ensure exact year match on rare Gregorian boundary; filter/adjust shouldn't be needed for 小寒..冬至 except check ordering
  list.sort((a, b) => a.jdUT - b.jdUT);

  if (YEAR_TERMS_CACHE.size >= 400) {
    YEAR_TERMS_CACHE.delete(YEAR_TERMS_CACHE.keys().next().value);
  }
  YEAR_TERMS_CACHE.set(key, list);
  return list;
}

export function getSolarTermsSpan(year, calendarMode = 'historical') {
  // Covers previous year's 冬至 (around Dec) through next year's 立春 (for Ganzhi & Lunar Sui)
  const prev = getSolarTermsOfYear(year - 1, calendarMode);
  const curr = getSolarTermsOfYear(year, calendarMode);
  const next = getSolarTermsOfYear(year + 1, calendarMode);
  return [
    ...prev.slice(-2), // 大雪, 冬至 of year - 1
    ...curr,
    ...next.slice(0, 4), // 小寒, 大寒, 立春, 雨水 of year + 1
  ];
}

export const WESTERN_ZODIAC_SIGNS = Object.freeze([
  { index: 0, zh: '白羊座', en: 'Aries', symbol: '♈', elementZh: '火', elementEn: 'Fire' },
  { index: 1, zh: '金牛座', en: 'Taurus', symbol: '♉', elementZh: '土', elementEn: 'Earth' },
  { index: 2, zh: '双子座', en: 'Gemini', symbol: '♊', elementZh: '风', elementEn: 'Air' },
  { index: 3, zh: '巨蟹座', en: 'Cancer', symbol: '♋', elementZh: '水', elementEn: 'Water' },
  { index: 4, zh: '狮子座', en: 'Leo', symbol: '♌', elementZh: '火', elementEn: 'Fire' },
  { index: 5, zh: '处女座', en: 'Virgo', symbol: '♍', elementZh: '土', elementEn: 'Earth' },
  { index: 6, zh: '天秤座', en: 'Libra', symbol: '♎', elementZh: '风', elementEn: 'Air' },
  { index: 7, zh: '天蝎座', en: 'Scorpio', symbol: '♏', elementZh: '水', elementEn: 'Water' },
  { index: 8, zh: '射手座', en: 'Sagittarius', symbol: '♐', elementZh: '火', elementEn: 'Fire' },
  { index: 9, zh: '摩羯座', en: 'Capricorn', symbol: '♑', elementZh: '土', elementEn: 'Earth' },
  { index: 10, zh: '水瓶座', en: 'Aquarius', symbol: '♒', elementZh: '风', elementEn: 'Air' },
  { index: 11, zh: '双鱼座', en: 'Pisces', symbol: '♓', elementZh: '水', elementEn: 'Water' },
]);

export function getSolarZodiac(jdUT) {
  const lon = apparentSolarLongitude(jdUTToJDE(jdUT));
  const idx = Math.floor(lon / 30) % 12;
  const sign = WESTERN_ZODIAC_SIGNS[idx];
  return {
    ...sign,
    longitude: Number(lon.toFixed(6)),
    degreeInSign: Number((lon - idx * 30).toFixed(4)),
  };
}
