import {
  beijingDayNumber,
  beijingToJD,
  jdToBeijing,
  validateCivilDate,
} from './julian.mjs';
import { getSolarTermsSpan } from './solar.mjs';

export const STEMS = Object.freeze(['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']);
export const BRANCHES = Object.freeze(['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']);

export const JIAZI_60 = Object.freeze(
  Array.from({ length: 60 }, (_, idx) => `${STEMS[idx % 10]}${BRANCHES[idx % 12]}`),
);

const JIAZI_INDEX = Object.fromEntries(JIAZI_60.map((name, idx) => [name, idx]));

// 30 NaYin pairs corresponding to 60 JiaZi (idx >> 1)
export const NAYIN_30 = Object.freeze([
  '海中金', '炉中火', '大林木', '路旁土', '剑锋金',
  '山头火', '涧下水', '城头土', '白蜡金', '杨柳木',
  '泉中水', '屋上土', '霹雳火', '松柏木', '长流水',
  '沙中金', '山下火', '平地木', '壁上土', '金箔金',
  '覆灯火', '天河水', '大驿土', '钗钏金', '桑柘木',
  '大溪水', '沙中土', '天上火', '石榴木', '大海水',
]);

export const MANSIONS_28 = Object.freeze([
  { name: '角', en: 'Jiao (Horn)', animal: '蛟', group: '东宫青龙' },
  { name: '亢', en: 'Kang (Neck)', animal: '龙', group: '东宫青龙' },
  { name: '氐', en: 'Di (Root)', animal: '貉', group: '东宫青龙' },
  { name: '房', en: 'Fang (Room)', animal: '兔', group: '东宫青龙' },
  { name: '心', en: 'Xin (Heart)', animal: '狐', group: '东宫青龙' },
  { name: '尾', en: 'Wei (Tail)', animal: '虎', group: '东宫青龙' },
  { name: '箕', en: 'Ji (Winnowing Basket)', animal: '豹', group: '东宫青龙' },
  { name: '斗', en: 'Dou (Dipper)', animal: '獬', group: '北宫玄武' },
  { name: '牛', en: 'Niu (Ox)', animal: '牛', group: '北宫玄武' },
  { name: '女', en: 'Nu (Girl)', animal: '蝠', group: '北宫玄武' },
  { name: '虚', en: 'Xu (Emptiness)', animal: '鼠', group: '北宫玄武' },
  { name: '危', en: 'Wei (Rooftop)', animal: '燕', group: '北宫玄武' },
  { name: '室', en: 'Shi (Encampment)', animal: '猪', group: '北宫玄武' },
  { name: '壁', en: 'Bi (Wall)', animal: '貐', group: '北宫玄武' },
  { name: '奎', en: 'Kui (Legs)', animal: '狼', group: '西宫白虎' },
  { name: '娄', en: 'Lou (Bond)', animal: '狗', group: '西宫白虎' },
  { name: '胃', en: 'Wei (Stomach)', animal: '雉', group: '西宫白虎' },
  { name: '昴', en: 'Mao (Hairy Head)', animal: '鸡', group: '西宫白虎' },
  { name: '毕', en: 'Bi (Net)', animal: '乌', group: '西宫白虎' },
  { name: '觜', en: 'Zui (Turtle Beak)', animal: '猴', group: '西宫白虎' },
  { name: '参', en: 'Shen (Three Stars)', animal: '猿', group: '西宫白虎' },
  { name: '井', en: 'Jing (Well)', animal: '犴', group: '南宫朱雀' },
  { name: '鬼', en: 'Gui (Ghost)', animal: '羊', group: '南宫朱雀' },
  { name: '柳', en: 'Liu (Willow)', animal: '獐', group: '南宫朱雀' },
  { name: '星', en: 'Xing (Star)', animal: '马', group: '南宫朱雀' },
  { name: '张', en: 'Zhang (Extended Net)', animal: '鹿', group: '南宫朱雀' },
  { name: '翼', en: 'Yi (Wings)', animal: '蛇', group: '南宫朱雀' },
  { name: '轸', en: 'Zhen (Chariot)', animal: '蚓', group: '南宫朱雀' },
]);

export function jiaziFromIndex(idx) {
  const safe = ((idx % 60) + 60) % 60;
  return JIAZI_60[safe];
}

export function jiaziIndex(pillar) {
  const idx = JIAZI_INDEX[pillar];
  if (idx === undefined) throw new Error(`Invalid GanZhi pillar: ${pillar}`);
  return idx;
}

export function getXun(pillar) {
  const idx = jiaziIndex(pillar);
  const start = Math.floor(idx / 10) * 10;
  return JIAZI_60[start];
}

export function getXunKong(pillar) {
  const idx = jiaziIndex(pillar);
  const start = Math.floor(idx / 10) * 10;
  const b1 = BRANCHES[(start + 10) % 12];
  const b2 = BRANCHES[(start + 11) % 12];
  return `${b1}${b2}`;
}

export function getNaYin(pillar) {
  const idx = jiaziIndex(pillar);
  return NAYIN_30[idx >> 1];
}

export function getDayMansion28(jdUT) {
  const dayNum = beijingDayNumber(jdUT);
  const idx = (((dayNum + 11) % 28) + 28) % 28;
  return { index: idx, ...MANSIONS_28[idx] };
}

export function yearGanZhiIndex(ganzhiYear) {
  return (((ganzhiYear - 4) % 60) + 60) % 60;
}

// 12 Jie solar terms mapped to month order (0 = 寅月 立春 .. 11 = 丑月 小寒)
const JIE_ORDER_BY_LON = {
  315: 0, // 立春 -> 寅
  345: 1, // 惊蛰 -> 卯
  15: 2,  // 清明 -> 辰
  45: 3,  // 立夏 -> 巳
  75: 4,  // 芒种 -> 午
  105: 5, // 小暑 -> 未
  135: 6, // 立秋 -> 申
  165: 7, // 白露 -> 酉
  195: 8, // 寒露 -> 戌
  225: 9, // 立冬 -> 亥
  255: 10,// 大雪 -> 子
  285: 11,// 小寒 -> 丑
};

export function getGanzhi(input, options = {}) {
  const {
    calendarMode = 'historical',
    yearBoundary = 'lichun', // 'lichun' | 'dongzhi'
    ziHourMode = 'late_same_day', // 'late_same_day' (23:00 keeps current day pillar, hour uses next day stem) | 'split_next_day' (23:00 advances day pillar)
  } = options;

  let jdUT;
  let civil;
  if (typeof input === 'number') {
    jdUT = input;
    civil = jdToBeijing(jdUT, calendarMode);
  } else {
    validateCivilDate(input, calendarMode);
    civil = { hour: 12, minute: 0, second: 0, ...input };
    jdUT = beijingToJD(civil, calendarMode);
  }

  const terms = getSolarTermsSpan(civil.year, calendarMode);

  // Determine Lichun-based year first (required for Five Tigers month stem derivation)
  const lichunCurr = terms.find((t) => t.longitude === 315 && t.beijing.year === civil.year);
  const lichunYear = lichunCurr && jdUT >= lichunCurr.jdUT ? civil.year : civil.year - 1;
  const lichunYearIdx = yearGanZhiIndex(lichunYear);

  let effectiveYear = lichunYear;
  if (yearBoundary === 'dongzhi') {
    const dzCurr = terms.find((t) => t.longitude === 270 && t.beijing.year === civil.year);
    const dzPrev = terms.find((t) => t.longitude === 270 && t.beijing.year === civil.year - 1);
    if (dzCurr && jdUT >= dzCurr.jdUT) effectiveYear = civil.year + 1;
    else if (dzPrev && jdUT >= dzPrev.jdUT) effectiveYear = civil.year;
    else effectiveYear = civil.year - 1;
  }
  const yearIdx = yearGanZhiIndex(effectiveYear);
  const yearPillar = jiaziFromIndex(yearIdx);

  // Month pillar switches at exact Jie solar term instants
  const jieTerms = terms.filter((t) => t.isJie && t.jdUT <= jdUT);
  const activeJie = jieTerms[jieTerms.length - 1];
  const monthOrder = activeJie ? JIE_ORDER_BY_LON[activeJie.longitude] : 0;
  const lichunYearStemIdx = lichunYearIdx % 10;
  const yinMonthStemIdx = ((lichunYearStemIdx % 5) * 2 + 2) % 10;
  const monthStemIdx = (yinMonthStemIdx + monthOrder) % 10;
  const monthBranchIdx = (2 + monthOrder) % 12;
  const monthPillar = `${STEMS[monthStemIdx]}${BRANCHES[monthBranchIdx]}`;

  // Day pillar (2000-01-01 = JD 2451545 -> 戊午 index 54)
  const baseDayNum = beijingDayNumber(jdUT);
  const isLateZi = civil.hour === 23;
  const dayNumForPillar = ziHourMode === 'split_next_day' && isLateZi ? baseDayNum + 1 : baseDayNum;
  const dayIdx = (((dayNumForPillar + 49) % 60) + 60) % 60;
  const dayPillar = JIAZI_60[dayIdx];

  // Hour pillar (Five Rats: 五鼠遁)
  const dayNumForHourStem = isLateZi ? baseDayNum + 1 : baseDayNum;
  const dayStemIdxForHour = (((dayNumForHourStem + 49) % 10) + 10) % 10;
  const hourBranchIdx = Math.floor(((civil.hour + 1) % 24) / 2);
  const ziHourStemIdx = ((dayStemIdxForHour % 5) * 2) % 10;
  const hourStemIdx = (ziHourStemIdx + hourBranchIdx) % 10;
  const hourPillar = `${STEMS[hourStemIdx]}${BRANCHES[hourBranchIdx]}`;

  return {
    year: yearPillar,
    month: monthPillar,
    day: dayPillar,
    hour: hourPillar,
    yearNumber: effectiveYear,
    monthBranch: BRANCHES[monthBranchIdx],
    hourBranch: BRANCHES[hourBranchIdx],
    isLateZi,
    activeJie: activeJie ? { name: activeJie.name, en: activeJie.en, iso: activeJie.iso } : null,
    xun: {
      year: getXun(yearPillar),
      month: getXun(monthPillar),
      day: getXun(dayPillar),
      hour: getXun(hourPillar),
    },
    xunKong: {
      year: getXunKong(yearPillar),
      month: getXunKong(monthPillar),
      day: getXunKong(dayPillar),
      hour: getXunKong(hourPillar),
    },
    nayin: {
      year: getNaYin(yearPillar),
      month: getNaYin(monthPillar),
      day: getNaYin(dayPillar),
      hour: getNaYin(hourPillar),
    },
  };
}
