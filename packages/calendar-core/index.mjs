import { deltaTSeconds, jdEToJDUT, jdUTToJDE } from './delta-t.mjs';
import {
  BRANCH_WUXING,
  FLOW_MONTH_NAMES_ZH,
  STEM_WUXING,
  ZHI_HIDE_GAN,
  addCalendarSpan,
  branchIndex,
  computeYun,
  fiveTigersMonthGanZhi,
  getMingGong,
  getShenGong,
  getTaiXi,
  getTaiYuan,
  getWuXingPair,
  stemIndex,
} from './bazi-cycles.mjs';
import {
  SHENGXIAO_12,
  ZHI_XING_12,
  getDayJi,
  getDayJiShen,
  getDaySha,
  getDayTianShen,
  getDayXiongSha,
  getDayYi,
  getShaByBranchIndex,
  getTimeJi,
  getTimeSha,
  getTimeTianShen,
  getTimeYi,
  getZhiXing,
} from './almanac.mjs';
import {
  EightChar,
  Lunar,
  LunarUtil,
  LunarYear,
  Solar,
  SolarUtil,
} from './compat-lunar.mjs';
import {
  BRANCHES,
  JIAZI_60,
  MANSIONS_28,
  NAYIN_30,
  STEMS,
  getDayMansion28,
  getGanzhi,
  getNaYin,
  getXun,
  getXunKong,
  jiaziFromIndex,
  jiaziIndex,
  yearGanZhiIndex,
} from './ganzhi.mjs';
import {
  MAX_YEAR,
  MIN_YEAR,
  beijingDayNumber,
  beijingToJD,
  civilToJD,
  dayOfWeekFromJD,
  daysInCivilMonth,
  decimalYearFromJD,
  formatAstronomicalYear,
  formatCivilISO,
  isHistoricalGregorianDate,
  isLeapCivilYear,
  jdToBeijing,
  jdToCivil,
  utDayNumber,
  validateCivilDate,
} from './julian.mjs';
import {
  apparentLunarLongitude,
  approxNewMoonJDE,
  exactNewMoonByK,
  formatLunarMonthNameZh,
  getLunarMonthsOfYear,
  getMoonPhase,
  lunarToSolar,
  moonSunElongation,
  solarToLunar,
} from './lunar.mjs';
import {
  SOLAR_TERMS,
  WESTERN_ZODIAC_SIGNS,
  apparentSolarLongitude,
  apparentSolarPosition,
  earthHeliocentric,
  equationOfTimeMinutes,
  findSolarTermJDE,
  getSolarTermsOfYear,
  getSolarTermsSpan,
  getSolarZodiac,
  normDeg,
  nutationAndObliquity,
  signedDegDiff,
  toTrueSolarTime,
} from './solar.mjs';

export const CORE_VERSION = 'yowayow-core-v1';
export const CALENDAR_VERSION = CORE_VERSION;
export const CALENDAR_RANGE = Object.freeze({ minYear: MIN_YEAR, maxYear: MAX_YEAR });

export {
  BRANCHES,
  BRANCH_WUXING,
  EightChar,
  FLOW_MONTH_NAMES_ZH,
  JIAZI_60,
  Lunar,
  LunarUtil,
  LunarYear,
  MANSIONS_28,
  MAX_YEAR,
  MIN_YEAR,
  NAYIN_30,
  SHENGXIAO_12,
  SOLAR_TERMS,
  STEMS,
  STEM_WUXING,
  Solar,
  SolarUtil,
  WESTERN_ZODIAC_SIGNS,
  ZHI_HIDE_GAN,
  ZHI_XING_12,
  addCalendarSpan,
  apparentLunarLongitude,
  apparentSolarLongitude,
  apparentSolarPosition,
  approxNewMoonJDE,
  beijingDayNumber,
  beijingToJD,
  branchIndex,
  civilToJD,
  computeYun,
  dayOfWeekFromJD,
  daysInCivilMonth,
  decimalYearFromJD,
  deltaTSeconds,
  earthHeliocentric,
  equationOfTimeMinutes,
  exactNewMoonByK,
  findSolarTermJDE,
  fiveTigersMonthGanZhi,
  formatAstronomicalYear,
  formatCivilISO,
  formatLunarMonthNameZh,
  getDayJi,
  getDayJiShen,
  getDayMansion28,
  getDaySha,
  getDayTianShen,
  getDayXiongSha,
  getDayYi,
  getGanzhi,
  getLunarMonthsOfYear,
  getMingGong,
  getMoonPhase,
  getNaYin,
  getShaByBranchIndex,
  getShenGong,
  getSolarTermsOfYear,
  getSolarTermsSpan,
  getSolarZodiac,
  getTaiXi,
  getTaiYuan,
  getTimeJi,
  getTimeSha,
  getTimeTianShen,
  getTimeYi,
  getWuXingPair,
  getXun,
  getXunKong,
  getZhiXing,
  isHistoricalGregorianDate,
  isLeapCivilYear,
  jdEToJDUT,
  jdToBeijing,
  jdToCivil,
  jdUTToJDE,
  jiaziFromIndex,
  jiaziIndex,
  lunarToSolar,
  moonSunElongation,
  normDeg,
  nutationAndObliquity,
  signedDegDiff,
  solarToLunar,
  stemIndex,
  toTrueSolarTime,
  utDayNumber,
  validateCivilDate,
  yearGanZhiIndex,
};

export function inspectDate(input, options = {}) {
  const {
    calendarMode = 'historical',
    longitude = 120,
    utcOffsetMinutes = 480,
    yearBoundary = 'lichun',
    ziHourMode = 'late_same_day',
  } = options;

  let jdUT;
  let wallCivil;
  if (typeof input === 'number') {
    jdUT = input;
    wallCivil = jdToBeijing(jdUT, calendarMode);
  } else {
    const validated = validateCivilDate({ hour: 12, minute: 0, second: 0, ...input }, calendarMode);
    wallCivil = validated;
    jdUT = civilToJD(validated, calendarMode) - utcOffsetMinutes / 1440;
  }

  const beijing = jdToBeijing(jdUT, calendarMode);
  const jde = jdUTToJDE(jdUT);
  const deltaT = deltaTSeconds(decimalYearFromJD(jdUT));
  const beijingDay = beijingDayNumber(jdUT);

  const termsSpan = getSolarTermsSpan(beijing.year, calendarMode);
  let prevTerm = null;
  let nextTerm = null;
  let exactDayTerm = null;
  for (const term of termsSpan) {
    if (beijingDayNumber(term.jdUT) === beijingDay) {
      exactDayTerm = term;
    }
    if (term.jdUT <= jdUT) prevTerm = term;
    else if (!nextTerm) nextTerm = term;
  }

  const lunar = solarToLunar(jdUT, calendarMode);
  const ganzhi = getGanzhi(jdUT, { calendarMode, yearBoundary, ziHourMode });
  const zodiac = getSolarZodiac(jdUT);
  const moonPhase = getMoonPhase(jdUT);
  const mansion28 = getDayMansion28(jdUT);
  const trueSolar = utcOffsetMinutes === 480 && longitude === 120
    ? {
        equationOfTimeMinutes: Number(equationOfTimeMinutes(jde).toFixed(3)),
        longitudeOffsetMinutes: 0,
        totalOffsetMinutes: Number(equationOfTimeMinutes(jde).toFixed(3)),
      }
    : toTrueSolarTime({ ...wallCivil, longitude, utcOffsetMinutes }, calendarMode);

  return {
    version: CALENDAR_VERSION,
    calendarMode,
    jdUT,
    jde,
    deltaTSeconds: Number(deltaT.toFixed(3)),
    beijing: {
      ...beijing,
      iso: formatCivilISO(beijing),
      dayOfWeek: dayOfWeekFromJD(jdUT),
      yearLabelZh: formatAstronomicalYear(beijing.year, 'zh'),
      yearLabelEn: formatAstronomicalYear(beijing.year, 'en'),
    },
    trueSolar,
    lunar,
    solarTerm: {
      currentDay: exactDayTerm ? { name: exactDayTerm.name, en: exactDayTerm.en, iso: exactDayTerm.iso } : null,
      prev: prevTerm ? { name: prevTerm.name, en: prevTerm.en, iso: prevTerm.iso, jdUT: prevTerm.jdUT } : null,
      next: nextTerm ? { name: nextTerm.name, en: nextTerm.en, iso: nextTerm.iso, jdUT: nextTerm.jdUT } : null,
    },
    ganzhi,
    zodiac,
    moonPhase,
    mansion28,
  };
}
