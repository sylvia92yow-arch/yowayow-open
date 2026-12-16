import {
  CALENDAR_RANGE,
  CORE_VERSION,
  Solar,
  getSolarTermsOfYear,
  inspectDate,
} from '../packages/calendar-core/index.mjs';

console.log(`=== ${CORE_VERSION} (${CALENDAR_RANGE.minYear} .. ${CALENDAR_RANGE.maxYear}) ===`);

// 1. Historical Julian calendar example: Su Shi's Red Cliffs Ode (1082-08-12 Julian -> 壬戌 七月十六)
const redCliffs = inspectDate({ year: 1082, month: 8, day: 12, hour: 20 });
console.log('1082-08-12 (Julian):', {
  lunar: `${redCliffs.ganzhi.year}年 ${redCliffs.lunar.monthNameZh}${redCliffs.lunar.dayNameZh}`,
  moonPhase: redCliffs.moonPhase.zh,
  mansion28: redCliffs.mansion28.name,
});

// 2. Precise 2026 Solar Terms (Beijing UTC+8)
const terms2026 = getSolarTermsOfYear(2026)
  .filter((t) => ['立春', '春分', '夏至', '秋分', '冬至'].includes(t.name))
  .map((t) => `${t.name} ${t.iso}`);
console.log('2026 Solar Terms:', terms2026.join(' | '));

// 3. BaZi Four Pillars, Four Palaces, Late-Zi comparison, and DaYun Luck Cycles
const solar = Solar.fromYmdHms(1990, 1, 1, 8, 30, 0);
const ec = solar.getLunar().getEightChar();
const yun = ec.getYun(1, 1); // male, sect 1
const daYun = yun.getDaYun(5);

console.log('BaZi 1990-01-01 08:30 male:', {
  pillars: [ec.getYear(), ec.getMonth(), ec.getDay(), ec.getTime()],
  taiYuan: ec.getTaiYuan(),
  taiXi: ec.getTaiXi(),
  mingGong: ec.getMingGong(),
  shenGong: ec.getShenGong(),
  yunStart: `${yun.getStartYear()}y ${yun.getStartMonth()}m ${yun.getStartDay()}d (${yun.getStartSolar().toYmd()})`,
  first3DaYun: daYun.slice(1, 4).map((d) => `${d.getGanZhi()}(${d.getStartYear()}-${d.getEndYear()})`),
});
