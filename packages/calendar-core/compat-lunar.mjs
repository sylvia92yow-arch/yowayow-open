import {
  BRANCHES,
  JIAZI_60,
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
  beijingDayNumber,
  beijingToJD,
  civilToJD,
  daysInCivilMonth,
  jdToBeijing,
  validateCivilDate,
} from './julian.mjs';
import {
  getLunarMonthsOfYear,
  lunarToSolar,
  solarToLunar,
} from './lunar.mjs';
import { getSolarTermsOfYear, getSolarTermsSpan } from './solar.mjs';
import {
  ZHI_HIDE_GAN,
  addCalendarSpan,
  branchIndex,
  computeYun,
  getMingGong,
  getShenGong,
  getTaiXi,
  getTaiYuan,
  getWuXingPair,
  stemIndex,
} from './bazi-cycles.mjs';
import {
  SHENGXIAO_12,
  getDayJi,
  getDayJiShen,
  getDaySha,
  getDayXiongSha,
  getDayYi,
  getTimeJi,
  getTimeSha,
  getTimeYi,
} from './almanac.mjs';

const CALENDAR_MODE = 'historical';

const NAYIN_MAP = Object.freeze(
  Object.fromEntries(JIAZI_60.map((pillar) => [pillar, getNaYin(pillar)])),
);

const DIGITS_ZH = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

function pad2(value) {
  return String(value).padStart(2, '0');
}

function formatYearDigits(year) {
  if (year < 0) return `前${formatYearDigits(1 - year)}`;
  return String(year)
    .padStart(4, '0')
    .split('')
    .map((ch) => DIGITS_ZH[Number(ch)] ?? ch)
    .join('');
}

// Civil Western Zodiac cutoffs matching traditional Solar.getXingZuo()
const XINGZUO_CUTOFFS = [
  [1, 20, '水瓶'], [2, 19, '双鱼'], [3, 21, '白羊'], [4, 20, '金牛'],
  [5, 21, '双子'], [6, 22, '巨蟹'], [7, 23, '狮子'], [8, 23, '处女'],
  [9, 23, '天秤'], [10, 24, '天蝎'], [11, 23, '射手'], [12, 22, '摩羯'],
];

function getCivilXingZuo(month, day) {
  for (let i = XINGZUO_CUTOFFS.length - 1; i >= 0; i--) {
    const [m, d, name] = XINGZUO_CUTOFFS[i];
    if (month > m || (month === m && day >= d)) return name;
  }
  return '摩羯';
}

export const SolarUtil = {
  getDaysOfMonth(year, month) {
    return daysInCivilMonth(year, month, CALENDAR_MODE);
  },
};

export const LunarUtil = {
  ZHI_HIDE_GAN,
  NAYIN: NAYIN_MAP,
  getXun(ganZhi) {
    if (!ganZhi || ganZhi.length !== 2) return '';
    try {
      return getXun(ganZhi);
    } catch {
      return '';
    }
  },
  getXunKong(ganZhi) {
    if (!ganZhi || ganZhi.length !== 2) return '';
    try {
      return getXunKong(ganZhi);
    } catch {
      return '';
    }
  },
};

function makeJieQiWrapper(term) {
  if (!term) return null;
  const solar = Solar.fromYmdHms(
    term.beijing.year,
    term.beijing.month,
    term.beijing.day,
    term.beijing.hour,
    term.beijing.minute,
    term.beijing.second,
  );
  return {
    getName: () => term.name,
    getSolar: () => solar,
    toString: () => term.name,
  };
}

class YunCompat {
  constructor(eightChar, gender = 1, sect = 1) {
    const lunar = eightChar._lunar;
    const solar = lunar.getSolar();
    const civil = {
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay(),
      hour: solar.getHour(),
      minute: solar.getMinute(),
      second: solar.getSecond(),
    };
    const ziHourMode = eightChar._sect === 1 ? 'split_next_day' : 'late_same_day';
    this._data = computeYun({
      birthCivil: civil,
      birthJDUT: beijingToJD(civil, CALENDAR_MODE),
      gender: Number(gender),
      sect: Number(sect),
      ziHourMode,
      calendarMode: CALENDAR_MODE,
      yearGanZhi: eightChar.getYear(),
      monthGanZhi: eightChar.getMonth(),
      hourGanZhi: eightChar.getTime(),
    });
  }

  isForward() {
    return this._data.forward;
  }

  getStartYear() {
    return this._data.startYear;
  }

  getStartMonth() {
    return this._data.startMonth;
  }

  getStartDay() {
    return this._data.startDay;
  }

  getStartHour() {
    return this._data.startHour;
  }

  getStartSolar() {
    const s = this._data.startSolar;
    return Solar.fromYmdHms(s.year, s.month, s.day, s.hour, s.minute, s.second);
  }

  getDaYun(count = 10) {
    return this._data.getDaYun(count).map((dy) => ({
      getIndex: () => dy.index,
      getGanZhi: () => dy.ganZhi,
      getXun: () => dy.xun,
      getXunKong: () => dy.xunKong,
      getStartYear: () => dy.startYear,
      getEndYear: () => dy.endYear,
      getStartAge: () => dy.startAge,
      getEndAge: () => dy.endAge,
      getLiuNian: () => dy.liuNian.map((ln) => ({
        getIndex: () => ln.index,
        getYear: () => ln.year,
        getAge: () => ln.age,
        getGanZhi: () => ln.ganZhi,
        getXun: () => ln.xun,
        getXunKong: () => ln.xunKong,
        getLiuYue: () => ln.liuYue.map((ly) => ({
          getIndex: () => ly.index,
          getMonthInChinese: () => ly.monthName,
          getGanZhi: () => ly.ganZhi,
          getXun: () => ly.xun,
          getXunKong: () => ly.xunKong,
        })),
      })),
      getXiaoYun: () => dy.xiaoYun.map((xy) => ({
        getIndex: () => xy.index,
        getYear: () => xy.year,
        getAge: () => xy.age,
        getGanZhi: () => xy.ganZhi,
        getXun: () => xy.xun,
        getXunKong: () => xy.xunKong,
        getLiuYue: () => [],
      })),
    }));
  }
}

export class EightChar {
  constructor(lunar) {
    this._lunar = lunar;
    this._sect = 2; // Default matches lunar-javascript sect=2 (late Zi does NOT change day pillar)
  }

  setSect(sect) {
    this._sect = Number(sect) === 1 ? 1 : 2;
  }

  getSect() {
    return this._sect;
  }

  _pillars() {
    return this._sect === 1 ? this._lunar._gzSplit : this._lunar._gzLateSame;
  }

  getYear() {
    return this._lunar.getYearInGanZhiExact();
  }

  getYearGan() {
    return this.getYear()[0];
  }

  getYearZhi() {
    return this.getYear()[1];
  }

  getYearWuXing() {
    return getWuXingPair(this.getYear());
  }

  getYearNaYin() {
    return getNaYin(this.getYear());
  }

  getYearXun() {
    return getXun(this.getYear());
  }

  getYearXunKong() {
    return getXunKong(this.getYear());
  }

  getMonth() {
    return this._lunar.getMonthInGanZhiExact();
  }

  getMonthGan() {
    return this.getMonth()[0];
  }

  getMonthZhi() {
    return this.getMonth()[1];
  }

  getMonthWuXing() {
    return getWuXingPair(this.getMonth());
  }

  getMonthNaYin() {
    return getNaYin(this.getMonth());
  }

  getMonthXun() {
    return getXun(this.getMonth());
  }

  getMonthXunKong() {
    return getXunKong(this.getMonth());
  }

  getDay() {
    return this._pillars().day;
  }

  getDayGan() {
    return this.getDay()[0];
  }

  getDayZhi() {
    return this.getDay()[1];
  }

  getDayWuXing() {
    return getWuXingPair(this.getDay());
  }

  getDayNaYin() {
    return getNaYin(this.getDay());
  }

  getDayXun() {
    return getXun(this.getDay());
  }

  getDayXunKong() {
    return getXunKong(this.getDay());
  }

  getTime() {
    return this._pillars().hour;
  }

  getTimeGan() {
    return this.getTime()[0];
  }

  getTimeZhi() {
    return this.getTime()[1];
  }

  getTimeWuXing() {
    return getWuXingPair(this.getTime());
  }

  getTimeNaYin() {
    return getNaYin(this.getTime());
  }

  getTimeXun() {
    return getXun(this.getTime());
  }

  getTimeXunKong() {
    return getXunKong(this.getTime());
  }

  getTaiYuan() {
    return getTaiYuan(this.getMonth()).ganZhi;
  }

  getTaiYuanNaYin() {
    return getTaiYuan(this.getMonth()).naYin;
  }

  getTaiXi() {
    return getTaiXi(this.getDay()).ganZhi;
  }

  getTaiXiNaYin() {
    return getTaiXi(this.getDay()).naYin;
  }

  getMingGong() {
    const yearGanIdx = stemIndex(this.getYearGan());
    const monthZhiIdx = branchIndex(this.getMonthZhi());
    const hourZhiIdx = branchIndex(this.getTimeZhi());
    return getMingGong(yearGanIdx, monthZhiIdx, hourZhiIdx).ganZhi;
  }

  getMingGongNaYin() {
    return getNaYin(this.getMingGong());
  }

  getShenGong() {
    const yearGanIdx = stemIndex(this.getYearGan());
    const monthZhiIdx = branchIndex(this.getMonthZhi());
    const hourZhiIdx = branchIndex(this.getTimeZhi());
    return getShenGong(yearGanIdx, monthZhiIdx, hourZhiIdx).ganZhi;
  }

  getShenGongNaYin() {
    return getNaYin(this.getShenGong());
  }

  getYun(gender = 1, sect = 1) {
    return new YunCompat(this, gender, sect);
  }
}

export class Lunar {
  constructor(solar, lunarInfo = null) {
    this._solar = solar;
    const civil = solar._civil;
    this._jdUT = beijingToJD(civil, CALENDAR_MODE);
    this._lunar = lunarInfo || solarToLunar(this._jdUT, CALENDAR_MODE);
    this._termsSpan = getSolarTermsSpan(civil.year, CALENDAR_MODE);
    this._gzLateSame = getGanzhi(this._jdUT, {
      calendarMode: CALENDAR_MODE,
      yearBoundary: 'lichun',
      ziHourMode: 'late_same_day',
    });
    this._gzSplit = getGanzhi(this._jdUT, {
      calendarMode: CALENDAR_MODE,
      yearBoundary: 'lichun',
      ziHourMode: 'split_next_day',
    });
    // Day-level Ganzhi (noon of today Beijing civil day, matching wholeDay convention)
    this._dayNoonJDUT = beijingToJD(
      { year: civil.year, month: civil.month, day: civil.day, hour: 12, minute: 0, second: 0 },
      CALENDAR_MODE,
    );
    this._gzWholeDay = null;
    this._eightChar = null;
  }

  static fromSolar(solar) {
    return new Lunar(solar);
  }

  static fromYmdHms(lunarYear, lunarMonth, lunarDay, hour = 0, minute = 0, second = 0) {
    const isLeap = lunarMonth < 0;
    const { civil: solarCivil } = lunarToSolar(
      {
        year: lunarYear,
        month: Math.abs(lunarMonth),
        isLeap,
        day: lunarDay,
        hour,
        minute,
        second,
      },
      CALENDAR_MODE,
    );
    const solar = Solar.fromYmdHms(
      solarCivil.year,
      solarCivil.month,
      solarCivil.day,
      solarCivil.hour,
      solarCivil.minute,
      solarCivil.second,
    );
    return new Lunar(solar);
  }

  static fromYmd(lunarYear, lunarMonth, lunarDay) {
    return Lunar.fromYmdHms(lunarYear, lunarMonth, lunarDay, 0, 0, 0);
  }

  static fromDate(date) {
    return Solar.fromDate(date).getLunar();
  }

  getSolar() {
    return this._solar;
  }

  getYear() {
    return this._lunar.year;
  }

  getMonth() {
    return this._lunar.isLeap ? -this._lunar.month : this._lunar.month;
  }

  getDay() {
    return this._lunar.day;
  }

  getMonthInChinese() {
    const name = this._lunar.monthNameZh;
    return name.endsWith('月') ? name.slice(0, -1) : name;
  }

  getDayInChinese() {
    return this._lunar.dayNameZh;
  }

  toString() {
    return `${formatYearDigits(this._lunar.year)}年${this.getMonthInChinese()}月${this.getDayInChinese()}`;
  }

  _wholeDayGZ() {
    if (!this._gzWholeDay) {
      // Whole-day convention treats any JieQi occurring on this civil day as active from 00:00
      const endOfDayJD = beijingToJD(
        {
          year: this._solar._civil.year,
          month: this._solar._civil.month,
          day: this._solar._civil.day,
          hour: 23,
          minute: 59,
          second: 59,
        },
        CALENDAR_MODE,
      );
      this._gzWholeDay = getGanzhi(endOfDayJD, {
        calendarMode: CALENDAR_MODE,
        yearBoundary: 'lichun',
        ziHourMode: 'late_same_day',
      });
    }
    return this._gzWholeDay;
  }

  getYearInGanZhi() {
    return jiaziFromIndex(yearGanZhiIndex(this._lunar.year));
  }

  getYearInGanZhiExact() {
    return this._gzLateSame.year;
  }

  getYearGanIndexExact() {
    return stemIndex(this._gzLateSame.year[0]);
  }

  getYearZhiIndexExact() {
    return branchIndex(this._gzLateSame.year[1]);
  }

  getYearShengXiao() {
    return SHENGXIAO_12[branchIndex(this.getYearInGanZhi()[1])];
  }

  getYearShengXiaoExact() {
    return SHENGXIAO_12[this.getYearZhiIndexExact()];
  }

  getYearXunExact() {
    return this._gzLateSame.xun.year;
  }

  getYearXunKongExact() {
    return this._gzLateSame.xunKong.year;
  }

  getMonthInGanZhi() {
    return this._wholeDayGZ().month;
  }

  getMonthInGanZhiExact() {
    return this._gzLateSame.month;
  }

  getMonthZhiIndexExact() {
    return branchIndex(this._gzLateSame.month[1]);
  }

  getMonthXunExact() {
    return this._gzLateSame.xun.month;
  }

  getMonthXunKongExact() {
    return this._gzLateSame.xunKong.month;
  }

  getDayInGanZhi() {
    return this._gzLateSame.day;
  }

  getDayInGanZhiExact() {
    return this._gzSplit.day;
  }

  getDayGan() {
    return this._gzLateSame.day[0];
  }

  getDayZhi() {
    return this._gzLateSame.day[1];
  }

  getDayGanIndex() {
    return stemIndex(this._gzLateSame.day[0]);
  }

  getDayZhiIndex() {
    return branchIndex(this._gzLateSame.day[1]);
  }

  getTimeInGanZhi() {
    return this._gzLateSame.hour;
  }

  getTimeZhi() {
    return this._gzLateSame.hour[1];
  }

  getTimeXun() {
    return this._gzLateSame.xun.hour;
  }

  getTimeXunKong() {
    return this._gzLateSame.xunKong.hour;
  }

  getXiu() {
    return getDayMansion28(this._jdUT).name;
  }

  getJieQi() {
    const todayNum = beijingDayNumber(this._jdUT);
    const term = this._termsSpan.find((t) => beijingDayNumber(t.jdUT) === todayNum);
    return term ? term.name : '';
  }

  getJieQiTable() {
    const y = this._solar._civil.year;
    const prevTerms = getSolarTermsOfYear(y - 1, CALENDAR_MODE);
    const currTerms = getSolarTermsOfYear(y, CALENDAR_MODE);
    const nextTerms = getSolarTermsOfYear(y + 1, CALENDAR_MODE);

    const toSolar = (t) => Solar.fromYmdHms(
      t.beijing.year,
      t.beijing.month,
      t.beijing.day,
      t.beijing.hour,
      t.beijing.minute,
      t.beijing.second,
    );

    const table = {};
    const prevDaXue = prevTerms.find((t) => t.name === '大雪');
    const prevDongZhi = prevTerms.find((t) => t.name === '冬至');
    if (prevDaXue) table.DA_XUE = toSolar(prevDaXue);
    if (prevDongZhi) table['冬至'] = toSolar(prevDongZhi);

    //小寒..大雪 of current civil year (index 0..22 in getSolarTermsOfYear output)
    for (const term of currTerms) {
      if (term.name === '冬至') continue;
      table[term.name] = toSolar(term);
    }

    const currDongZhi = currTerms.find((t) => t.name === '冬至');
    if (currDongZhi) table.DONG_ZHI = toSolar(currDongZhi);

    const aliasMap = [
      ['小寒', 'XIAO_HAN'],
      ['大寒', 'DA_HAN'],
      ['立春', 'LI_CHUN'],
      ['雨水', 'YU_SHUI'],
      ['惊蛰', 'JING_ZHE'],
    ];
    for (const [cn, alias] of aliasMap) {
      const nextT = nextTerms.find((t) => t.name === cn);
      if (nextT) table[alias] = toSolar(nextT);
    }

    return table;
  }

  _findJieQi(isPrev, wholeDay, jieOnly) {
    const todayNum = beijingDayNumber(this._jdUT);
    const pool = jieOnly ? this._termsSpan.filter((t) => t.isJie) : this._termsSpan;
    if (isPrev) {
      let found = null;
      for (const term of pool) {
        const cond = wholeDay ? beijingDayNumber(term.jdUT) <= todayNum : term.jdUT <= this._jdUT;
        if (cond) found = term;
      }
      return makeJieQiWrapper(found);
    }
    for (const term of pool) {
      const cond = wholeDay ? beijingDayNumber(term.jdUT) > todayNum : term.jdUT > this._jdUT;
      if (cond) return makeJieQiWrapper(term);
    }
    return null;
  }

  getPrevJieQi(wholeDay = false) {
    return this._findJieQi(true, Boolean(wholeDay), false);
  }

  getNextJieQi(wholeDay = false) {
    return this._findJieQi(false, Boolean(wholeDay), false);
  }

  getPrevJie(wholeDay = false) {
    return this._findJieQi(true, Boolean(wholeDay), true);
  }

  getNextJie(wholeDay = false) {
    return this._findJieQi(false, Boolean(wholeDay), true);
  }

  getDayJiShen() {
    return getDayJiShen(this.getMonthZhiIndexExact(), this.getDayInGanZhi());
  }

  getDayXiongSha() {
    return getDayXiongSha(this.getMonthZhiIndexExact(), this.getDayInGanZhi());
  }

  getDaySha() {
    return getDaySha(this.getDayZhi());
  }

  getTimeSha() {
    return getTimeSha(this.getTimeZhi());
  }

  getDayYi() {
    return getDayYi(this.getMonthZhiIndexExact(), this.getDayInGanZhi());
  }

  getDayJi() {
    return getDayJi(this.getMonthZhiIndexExact(), this.getDayInGanZhi());
  }

  getTimeYi() {
    return getTimeYi(this.getDayInGanZhi(), this.getTimeInGanZhi());
  }

  getTimeJi() {
    return getTimeJi(this.getDayInGanZhi(), this.getTimeInGanZhi());
  }

  getEightChar() {
    if (!this._eightChar) {
      this._eightChar = new EightChar(this);
    }
    return this._eightChar;
  }
}

export class Solar {
  constructor(year, month, day, hour = 0, minute = 0, second = 0) {
    this._civil = validateCivilDate({ year, month, day, hour, minute, second }, CALENDAR_MODE);
  }

  static fromYmd(year, month, day) {
    return new Solar(year, month, day, 0, 0, 0);
  }

  static fromYmdHms(year, month, day, hour = 0, minute = 0, second = 0) {
    return new Solar(year, month, day, hour, minute, second);
  }

  static fromDate(date) {
    const target = date instanceof Date ? date : new Date(date);
    return new Solar(
      target.getFullYear(),
      target.getMonth() + 1,
      target.getDate(),
      target.getHours(),
      target.getMinutes(),
      target.getSeconds(),
    );
  }

  getYear() {
    return this._civil.year;
  }

  getMonth() {
    return this._civil.month;
  }

  getDay() {
    return this._civil.day;
  }

  getHour() {
    return this._civil.hour;
  }

  getMinute() {
    return this._civil.minute;
  }

  getSecond() {
    return this._civil.second;
  }

  toYmd() {
    const y = this._civil.year >= 0
      ? String(this._civil.year).padStart(4, '0')
      : `-${String(Math.abs(this._civil.year)).padStart(4, '0')}`;
    return `${y}-${pad2(this._civil.month)}-${pad2(this._civil.day)}`;
  }

  toYmdHms() {
    return `${this.toYmd()} ${pad2(this._civil.hour)}:${pad2(this._civil.minute)}:${pad2(this._civil.second)}`;
  }

  getJulianDay() {
    return civilToJD(this._civil, CALENDAR_MODE);
  }

  nextDay(days) {
    const targetJD = beijingToJD(this._civil, CALENDAR_MODE) + days;
    const shifted = jdToBeijing(targetJD, CALENDAR_MODE);
    return new Solar(
      shifted.year,
      shifted.month,
      shifted.day,
      this._civil.hour,
      this._civil.minute,
      this._civil.second,
    );
  }

  nextYear(years) {
    const shifted = addCalendarSpan(this._civil, years, 0, 0, CALENDAR_MODE);
    return new Solar(
      shifted.year,
      shifted.month,
      shifted.day,
      shifted.hour,
      shifted.minute,
      shifted.second,
    );
  }

  getXingZuo() {
    return getCivilXingZuo(this._civil.month, this._civil.day);
  }

  getXingzuo() {
    return this.getXingZuo();
  }

  getLunar() {
    return Lunar.fromSolar(this);
  }
}

export class LunarYear {
  constructor(year) {
    this._year = year;
    this._months = getLunarMonthsOfYear(year, CALENDAR_MODE).map((m) => ({
      getYear: () => m.lunarYear,
      getMonth: () => (m.isLeap ? -m.month : m.month),
      getDayCount: () => m.dayCount,
    }));
  }

  static fromYear(year) {
    return new LunarYear(year);
  }

  getYear() {
    return this._year;
  }

  getMonths() {
    return this._months;
  }
}

export default {
  Solar,
  Lunar,
  LunarYear,
  EightChar,
  LunarUtil,
  SolarUtil,
};
