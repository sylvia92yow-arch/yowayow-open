import {
  BRANCHES,
  JIAZI_60,
  STEMS,
  getGanzhi,
  getNaYin,
  getXun,
  getXunKong,
  jiaziFromIndex,
  jiaziIndex,
  yearGanZhiIndex,
} from './ganzhi.mjs';
import {
  beijingDayNumber,
  beijingToJD,
  daysInCivilMonth,
  jdToBeijing,
  validateCivilDate,
} from './julian.mjs';
import { getSolarTermsSpan } from './solar.mjs';

export const STEM_WUXING = Object.freeze({
  甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土',
  己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
});

export const BRANCH_WUXING = Object.freeze({
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
  午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
});

export const ZHI_HIDE_GAN = Object.freeze({
  子: ['癸'],
  丑: ['己', '癸', '辛'],
  寅: ['甲', '丙', '戊'],
  卯: ['乙'],
  辰: ['戊', '乙', '癸'],
  巳: ['丙', '庚', '戊'],
  午: ['丁', '己'],
  未: ['己', '丁', '乙'],
  申: ['庚', '壬', '戊'],
  酉: ['辛'],
  戌: ['戊', '辛', '丁'],
  亥: ['壬', '甲'],
});

export const FLOW_MONTH_NAMES_ZH = Object.freeze([
  '正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊',
]);

export function getWuXingPair(pillar) {
  if (!pillar || pillar.length < 2) return '';
  return `${STEM_WUXING[pillar[0]] || ''}${BRANCH_WUXING[pillar[1]] || ''}`;
}

export function stemIndex(stem) {
  return STEMS.indexOf(stem);
}

export function branchIndex(branch) {
  return BRANCHES.indexOf(branch);
}

export function fiveTigersMonthGanZhi(yearGanIdx, monthZhiIdx) {
  const safeYearGan = ((yearGanIdx % 10) + 10) % 10;
  const safeZhi = ((monthZhiIdx % 12) + 12) % 12;
  const yinStem = ((safeYearGan % 5) * 2 + 2) % 10;
  const offset = ((safeZhi - 2) % 12 + 12) % 12;
  return `${STEMS[(yinStem + offset) % 10]}${BRANCHES[safeZhi]}`;
}

export function getTaiYuan(monthGanZhi) {
  const mGan = stemIndex(monthGanZhi[0]);
  const mZhi = branchIndex(monthGanZhi[1]);
  const ganZhi = `${STEMS[(mGan + 1) % 10]}${BRANCHES[(mZhi + 3) % 12]}`;
  return { ganZhi, naYin: getNaYin(ganZhi) };
}

export function getTaiXi(dayGanZhi) {
  const dGan = stemIndex(dayGanZhi[0]);
  const dZhi = branchIndex(dayGanZhi[1]);
  const ganZhi = `${STEMS[(dGan + 5) % 10]}${BRANCHES[((13 - dZhi) % 12 + 12) % 12]}`;
  return { ganZhi, naYin: getNaYin(ganZhi) };
}

export function getMingGong(yearGanIdx, monthZhiIdx, hourZhiIdx) {
  const zhiIdx = ((5 - monthZhiIdx - hourZhiIdx) % 12 + 12) % 12;
  const ganZhi = fiveTigersMonthGanZhi(yearGanIdx, zhiIdx);
  return { ganZhi, naYin: getNaYin(ganZhi) };
}

export function getShenGong(yearGanIdx, monthZhiIdx, hourZhiIdx) {
  const zhiIdx = ((monthZhiIdx + hourZhiIdx + 1) % 12 + 12) % 12;
  const ganZhi = fiveTigersMonthGanZhi(yearGanIdx, zhiIdx);
  return { ganZhi, naYin: getNaYin(ganZhi) };
}

/**
 * Add calendar years (clamping Feb 29), then months (clamping month-end), then days.
 */
export function addCalendarSpan(civil, addYears = 0, addMonths = 0, addDays = 0, calendarMode = 'historical') {
  validateCivilDate(civil, calendarMode);
  const year1 = civil.year + addYears;
  const day1 = Math.min(civil.day, daysInCivilMonth(year1, civil.month, calendarMode));

  const totalMonths = year1 * 12 + (civil.month - 1) + addMonths;
  const year2 = Math.floor(totalMonths / 12);
  const month2 = ((totalMonths % 12) + 12) % 12 + 1;
  const day2 = Math.min(day1, daysInCivilMonth(year2, month2, calendarMode));

  const baseJD = beijingToJD(
    {
      year: year2,
      month: month2,
      day: day2,
      hour: civil.hour ?? 0,
      minute: civil.minute ?? 0,
      second: civil.second ?? 0,
    },
    calendarMode,
  );
  const shifted = jdToBeijing(baseJD + addDays, calendarMode);
  // Keep exact wall time to prevent sub-second floating drift
  return {
    year: shifted.year,
    month: shifted.month,
    day: shifted.day,
    hour: civil.hour ?? 0,
    minute: civil.minute ?? 0,
    second: civil.second ?? 0,
  };
}

function shichenRawForYunSect1(hour) {
  // Traditional 12-shichen index within a civil day (00h -> 0, ..., 21..23h -> 11)
  return hour === 23 ? 11 : Math.floor((hour + 1) / 2);
}

export function computeYun(options) {
  const {
    birthCivil,
    birthJDUT = beijingToJD(birthCivil, options.calendarMode || 'historical'),
    gender = 1,
    sect = 1,
    ziHourMode = 'late_same_day',
    calendarMode = 'historical',
    yearGanZhi: explicitYearGZ,
    monthGanZhi: explicitMonthGZ,
    hourGanZhi: explicitHourGZ,
  } = options;

  const gz = getGanzhi(birthJDUT, { calendarMode, yearBoundary: 'lichun', ziHourMode });
  const yearGanZhi = explicitYearGZ || gz.year;
  const monthGanZhi = explicitMonthGZ || gz.month;
  const hourGanZhi = explicitHourGZ || gz.hour;

  const yearGanIdx = stemIndex(yearGanZhi[0]);
  const yearYang = yearGanIdx % 2 === 0;
  const forward = (yearYang && gender === 1) || (!yearYang && gender === 0);

  const terms = getSolarTermsSpan(birthCivil.year, calendarMode).filter((t) => t.isJie);
  let prevJie = null;
  let nextJie = null;
  for (const term of terms) {
    if (term.jdUT <= birthJDUT) prevJie = term;
    else if (!nextJie) nextJie = term;
  }

  const startJD = forward ? birthJDUT : prevJie.jdUT;
  const endJD = forward ? nextJie.jdUT : birthJDUT;
  const startCivilRef = forward ? birthCivil : prevJie.beijing;
  const endCivilRef = forward ? nextJie.beijing : birthCivil;

  let startYear = 0;
  let startMonth = 0;
  let startDay = 0;
  let startHour = 0;

  if (sect === 2) {
    const minutesDiff = Math.max(0, Math.floor((endJD - startJD) * 1440));
    startYear = Math.floor(minutesDiff / 4320);
    let remMinutes = minutesDiff % 4320;
    startMonth = Math.floor(remMinutes / 360);
    remMinutes %= 360;
    startDay = Math.floor(remMinutes / 12);
    remMinutes %= 12;
    startHour = remMinutes * 2;
  } else {
    const dayDiff = beijingDayNumber(endJD) - beijingDayNumber(startJD);
    const totalShichen = Math.max(
      0,
      dayDiff * 12 + (shichenRawForYunSect1(endCivilRef.hour) - shichenRawForYunSect1(startCivilRef.hour)),
    );
    const days = Math.floor(totalShichen / 12);
    const remShichen = totalShichen % 12;
    startYear = Math.floor(days / 3);
    const remDays = days % 3;
    startMonth = remDays * 4 + Math.floor(remShichen / 3);
    startDay = (remShichen % 3) * 10;
    startHour = 0;
  }

  let startSolar = addCalendarSpan(birthCivil, startYear, startMonth, startDay, calendarMode);
  if (startHour > 0) {
    const jdPlusHour = beijingToJD(startSolar, calendarMode) + startHour / 24;
    startSolar = jdToBeijing(jdPlusHour, calendarMode);
  }

  const monthIdx60 = jiaziIndex(monthGanZhi);
  const hourIdx60 = jiaziIndex(hourGanZhi);

  function buildLiuYueForYear(yearGanZhiItem) {
    const yGan = stemIndex(yearGanZhiItem[0]);
    const list = [];
    for (let m = 0; m < 12; m++) {
      const zhiIdx = (2 + m) % 12;
      const gzMonth = fiveTigersMonthGanZhi(yGan, zhiIdx);
      list.push({
        index: m,
        monthName: FLOW_MONTH_NAMES_ZH[m],
        ganZhi: gzMonth,
        xun: getXun(gzMonth),
        xunKong: getXunKong(gzMonth),
      });
    }
    return list;
  }

  function buildCycleYears(startY, endY, baseStartAge) {
    const liuNian = [];
    const xiaoYun = [];
    if (endY < startY) return { liuNian, xiaoYun };
    const count = endY - startY + 1;
    for (let i = 0; i < count; i++) {
      const y = startY + i;
      const age = baseStartAge + i;
      const lnGZ = jiaziFromIndex(yearGanZhiIndex(y));
      liuNian.push({
        index: i,
        year: y,
        age,
        ganZhi: lnGZ,
        xun: getXun(lnGZ),
        xunKong: getXunKong(lnGZ),
        liuYue: buildLiuYueForYear(lnGZ),
      });
      const xyGZ = JIAZI_60[(((hourIdx60 + (forward ? age : -age)) % 60) + 60) % 60];
      xiaoYun.push({
        index: i,
        year: y,
        age,
        ganZhi: xyGZ,
        xun: getXun(xyGZ),
        xunKong: getXunKong(xyGZ),
        liuYue: [],
      });
    }
    return { liuNian, xiaoYun };
  }

  function getDaYun(count = 10) {
    const items = [];
    const birthYear = birthCivil.year;
    const firstStartYear = startSolar.year;
    for (let i = 0; i < count; i++) {
      let sy;
      let ey;
      let sa;
      let ea;
      let ganZhi;
      if (i === 0) {
        sy = birthYear;
        ey = firstStartYear - 1;
        sa = 1;
        ea = ey - birthYear + 1;
        ganZhi = '';
      } else {
        sy = firstStartYear + (i - 1) * 10;
        ey = sy + 9;
        sa = firstStartYear - birthYear + 1 + (i - 1) * 10;
        ea = sa + 9;
        ganZhi = JIAZI_60[(((monthIdx60 + (forward ? i : -i)) % 60) + 60) % 60];
      }
      const { liuNian, xiaoYun } = buildCycleYears(sy, ey, sa);
      items.push({
        index: i,
        ganZhi,
        xun: ganZhi ? getXun(ganZhi) : '',
        xunKong: ganZhi ? getXunKong(ganZhi) : '',
        startYear: sy,
        endYear: ey,
        startAge: sa,
        endAge: ea,
        liuNian,
        xiaoYun,
      });
    }
    return items;
  }

  return {
    forward,
    gender,
    sect,
    startYear,
    startMonth,
    startDay,
    startHour,
    startSolar,
    prevJie,
    nextJie,
    getDaYun,
  };
}
