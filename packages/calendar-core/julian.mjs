export const MIN_YEAR = -2999; // 3000 BCE (astronomical year numbering: 0 = 1 BCE)
export const MAX_YEAR = 3000;  // 3000 CE
const INTERNAL_MIN_YEAR = MIN_YEAR - 2; // Cushion for prev-Sui winter solstice & Jan terms
const INTERNAL_MAX_YEAR = MAX_YEAR + 2;

const GREGORIAN_START_JD_FLOOR = 2299161; // Z for 1582-10-15 00:00 UT (JD = 2299160.5)
const GREGORIAN_START_DATE = { year: 1582, month: 10, day: 15 };
const JULIAN_END_DATE = { year: 1582, month: 10, day: 4 };

export function isLeapCivilYear(year, calendarMode = 'historical') {
  if (!Number.isInteger(year) || year < INTERNAL_MIN_YEAR || year > INTERNAL_MAX_YEAR) {
    throw new Error(`Year ${year} out of range [${MIN_YEAR}, ${MAX_YEAR}]`);
  }
  if (calendarMode === 'julian' || (calendarMode === 'historical' && year <= 1582)) {
    return ((year % 4) + 4) % 4 === 0;
  }
  const mod4 = ((year % 4) + 4) % 4 === 0;
  const mod100 = ((year % 100) + 100) % 100 === 0;
  const mod400 = ((year % 400) + 400) % 400 === 0;
  return mod4 && (!mod100 || mod400);
}

export function daysInCivilMonth(year, month, calendarMode = 'historical') {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error(`Invalid month ${month}`);
  }
  if (calendarMode === 'historical' && year === 1582 && month === 10) {
    return 31; // Oct 1..4 and Oct 15..31 are valid; Oct 5..14 are rejected in validateCivilDate
  }
  if ([4, 6, 9, 11].includes(month)) return 30;
  if (month === 2) return isLeapCivilYear(year, calendarMode) ? 29 : 28;
  return 31;
}

export function isHistoricalGregorianDate(year, month, day, calendarMode = 'historical') {
  if (calendarMode === 'proleptic_gregorian') return true;
  if (calendarMode === 'julian') return false;
  if (year > GREGORIAN_START_DATE.year) return true;
  if (year < GREGORIAN_START_DATE.year) return false;
  if (month > GREGORIAN_START_DATE.month) return true;
  if (month < GREGORIAN_START_DATE.month) return false;
  return day >= GREGORIAN_START_DATE.day;
}

export function validateCivilDate(input, calendarMode = 'historical') {
  if (!input || typeof input !== 'object') throw new Error('invalid_civil_date');
  const { year, month, day, hour = 0, minute = 0, second = 0 } = input;
  if (
    ![year, month, day, hour, minute, second].every(Number.isInteger)
    || year < INTERNAL_MIN_YEAR || year > INTERNAL_MAX_YEAR
    || month < 1 || month > 12
    || hour < 0 || hour > 23
    || minute < 0 || minute > 59
    || second < 0 || second > 59
  ) {
    throw new Error(`invalid_civil_date: ${JSON.stringify(input)}`);
  }
  const maxDay = daysInCivilMonth(year, month, calendarMode);
  if (day < 1 || day > maxDay) {
    throw new Error(`invalid_civil_date_day: ${year}-${month}-${day}`);
  }
  if (
    calendarMode === 'historical'
    && year === 1582
    && month === 10
    && day > JULIAN_END_DATE.day
    && day < GREGORIAN_START_DATE.day
  ) {
    throw new Error(`invalid_historical_gap_date: 1582-10-${day}`);
  }
  return { year, month, day, hour, minute, second };
}

export function civilToJD(input, calendarMode = 'historical') {
  const { year, month, day, hour, minute, second } = validateCivilDate(input, calendarMode);
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const useGregorian = isHistoricalGregorianDate(year, month, day, calendarMode);
  let b = 0;
  if (useGregorian) {
    const a = Math.floor(y / 100);
    b = 2 - a + Math.floor(a / 4);
  }
  const dayFraction = (hour + minute / 60 + second / 3600) / 24;
  return (
    Math.floor(365.25 * (y + 4716))
    + Math.floor(30.6001 * (m + 1))
    + day
    + dayFraction
    + b
    - 1524.5
  );
}

export function jdToCivil(jd, calendarMode = 'historical') {
  if (!Number.isFinite(jd)) throw new Error(`invalid_jd: ${jd}`);
  const shifted = jd + 0.5;
  let z = Math.floor(shifted);
  let f = shifted - z;
  let totalSeconds = Math.round(f * 86400);
  if (totalSeconds >= 86400) {
    totalSeconds -= 86400;
    z += 1;
  }

  let a = z;
  if (calendarMode === 'proleptic_gregorian' || (calendarMode === 'historical' && z >= GREGORIAN_START_JD_FLOOR)) {
    const alpha = Math.floor((z - 1867216.25) / 36524.25);
    a = z + 1 + alpha - Math.floor(alpha / 4);
  }

  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);

  const day = b - d - Math.floor(30.6001 * e);
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;

  const hour = Math.floor(totalSeconds / 3600);
  const minute = Math.floor((totalSeconds % 3600) / 60);
  const second = totalSeconds % 60;

  return { year, month, day, hour, minute, second };
}

export function beijingToJD(input, calendarMode = 'historical') {
  // Beijing standard clock is fixed UTC+08:00 across the engine
  return civilToJD(input, calendarMode) - 8 / 24;
}

export function jdToBeijing(jdUT, calendarMode = 'historical') {
  return jdToCivil(jdUT + 8 / 24, calendarMode);
}

export function beijingDayNumber(jdUT) {
  return Math.floor(jdUT + 0.5 + 8 / 24);
}

export function utDayNumber(jdUT) {
  return Math.floor(jdUT + 0.5);
}

export function dayOfWeekFromJD(jdUT) {
  // 0 = Sunday .. 6 = Saturday
  return (((Math.floor(jdUT + 1.5) % 7) + 7) % 7);
}

export function decimalYearFromJD(jd) {
  return 2000 + (jd - 2451545.0) / 365.25;
}

export function formatAstronomicalYear(year, locale = 'zh') {
  if (year > 0) return locale === 'en' ? `${year} CE` : `公元${year}年`;
  const bce = 1 - year;
  return locale === 'en' ? `${bce} BCE` : `公元前${bce}年`;
}

export function formatCivilISO(civil) {
  const { year, month, day, hour = 0, minute = 0, second = 0 } = civil;
  const pad2 = (n) => String(n).padStart(2, '0');
  const yStr = year < 0
    ? `-${String(Math.abs(year)).padStart(4, '0')}`
    : String(year).padStart(4, '0');
  return `${yStr}-${pad2(month)}-${pad2(day)}T${pad2(hour)}:${pad2(minute)}:${pad2(second)}`;
}
