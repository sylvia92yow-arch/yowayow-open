/**
 * Zero-dependency LiuYao Najia Plate Builder
 * Builds original/changed hexagrams, Najia stem-branches, Five Elements,
 * Six Relations, Six Spirits, Shi/Ying positions, Hidden Spirits (Fei/Fu),
 * and feeds directly into the 6-stratum rule DSL (`./stratified-dsl.mjs`).
 */
import {
  beijingToJD,
  civilToJD,
  getGanzhi,
  jdToBeijing,
  validateCivilDate,
} from '../calendar-core/index.mjs';
import {
  BRANCH_ELEMENTS,
  computeXunKong,
  evaluateInquirySubgraph,
  evaluatePlateCore,
  getSixRelation,
} from './stratified-dsl.mjs';

const TRIGRAM_ORDER = ['111', '110', '101', '100', '011', '010', '001', '000'];

const TRIGRAM_META = Object.freeze({
  '111': { name: '乾', element: '金', lower: ['甲子', '甲寅', '甲辰'], upper: ['壬午', '壬申', '壬戌'] },
  '110': { name: '兑', element: '金', lower: ['丁巳', '丁卯', '丁丑'], upper: ['丁亥', '丁酉', '丁未'] },
  '101': { name: '离', element: '火', lower: ['己卯', '己丑', '己亥'], upper: ['己酉', '己未', '己巳'] },
  '100': { name: '震', element: '木', lower: ['庚子', '庚寅', '庚辰'], upper: ['庚午', '庚申', '庚戌'] },
  '011': { name: '巽', element: '木', lower: ['辛丑', '辛亥', '辛酉'], upper: ['辛未', '辛巳', '辛卯'] },
  '010': { name: '坎', element: '水', lower: ['戊寅', '戊辰', '戊午'], upper: ['戊申', '戊戌', '戊子'] },
  '001': { name: '艮', element: '土', lower: ['丙辰', '丙午', '丙申'], upper: ['丙戌', '丙子', '丙寅'] },
  '000': { name: '坤', element: '土', lower: ['乙未', '乙巳', '乙卯'], upper: ['癸丑', '癸亥', '癸酉'] },
});

const STAGE_NAMES = ['本宫', '一世', '二世', '三世', '四世', '五世', '游魂', '归魂'];
const SHI_POSITIONS = [6, 1, 2, 3, 4, 5, 4, 3];
const PALACE_MASKS = [
  [],
  [0],
  [0, 1],
  [0, 1, 2],
  [0, 1, 2, 3],
  [0, 1, 2, 3, 4],
  [0, 1, 2, 4],
  [4],
];

// King Wen sequence 1..64 keyed by bottom-to-top 6-bit string
export const KING_WEN_64 = Object.freeze([
  ['111111', 1, '乾为天'], ['000000', 2, '坤为地'], ['100010', 3, '水雷屯'], ['010001', 4, '山水蒙'],
  ['111010', 5, '水天需'], ['010111', 6, '天水讼'], ['010000', 7, '地水师'], ['000010', 8, '水地比'],
  ['111011', 9, '风天小畜'], ['110111', 10, '天泽履'], ['111000', 11, '地天泰'], ['000111', 12, '天地否'],
  ['101111', 13, '天火同人'], ['111101', 14, '火天大有'], ['001000', 15, '地山谦'], ['000100', 16, '雷地豫'],
  ['100110', 17, '泽雷随'], ['011001', 18, '山风蛊'], ['110000', 19, '地泽临'], ['000011', 20, '风地观'],
  ['100101', 21, '火雷噬嗑'], ['101001', 22, '山火贲'], ['000001', 23, '山地剥'], ['100000', 24, '地雷复'],
  ['100111', 25, '天雷无妄'], ['111001', 26, '山天大畜'], ['100001', 27, '山雷颐'], ['011110', 28, '泽风大过'],
  ['010010', 29, '坎为水'], ['101101', 30, '离为火'], ['001110', 31, '泽山咸'], ['011100', 32, '雷风恒'],
  ['001111', 33, '天山遁'], ['111100', 34, '雷天大壮'], ['000101', 35, '火地晋'], ['101000', 36, '地火明夷'],
  ['101011', 37, '风火家人'], ['110101', 38, '火泽睽'], ['001010', 39, '水山蹇'], ['010100', 40, '雷水解'],
  ['110001', 41, '山泽损'], ['100011', 42, '风雷益'], ['111110', 43, '泽天夬'], ['011111', 44, '天风姤'],
  ['000110', 45, '泽地萃'], ['011000', 46, '地风升'], ['010110', 47, '泽水困'], ['011010', 48, '水风井'],
  ['101110', 49, '泽火革'], ['011101', 50, '火风鼎'], ['100100', 51, '震为雷'], ['001001', 52, '艮为山'],
  ['001011', 53, '风山渐'], ['110100', 54, '雷泽归妹'], ['101100', 55, '雷火丰'], ['001101', 56, '火山旅'],
  ['011011', 57, '巽为风'], ['110110', 58, '兑为泽'], ['010011', 59, '风水涣'], ['110010', 60, '水泽节'],
  ['110011', 61, '风泽中孚'], ['001100', 62, '雷山小过'], ['101010', 63, '水火既济'], ['010101', 64, '火水未济'],
]);

const HEXAGRAM_INFO_BY_BITS = new Map(
  KING_WEN_64.map(([bits, number, name]) => [bits, { bits, number, name }]),
);

const PALACE_BY_BITS = new Map();
const PURE_PALACE_LINES = new Map();

for (const base of TRIGRAM_ORDER) {
  const palaceMeta = TRIGRAM_META[base];
  const pureBits = `${base}${base}`.split('');
  const pureNajia = [...palaceMeta.lower, ...palaceMeta.upper].map((ganzhi, idx) => {
    const branch = ganzhi[1];
    const element = BRANCH_ELEMENTS[branch];
    return {
      position: idx + 1,
      ganzhi,
      branch,
      element,
      relation: getSixRelation(palaceMeta.element, element),
    };
  });
  PURE_PALACE_LINES.set(base, pureNajia);

  PALACE_MASKS.forEach((mask, idx) => {
    const bits = [...pureBits];
    for (const pos of mask) bits[pos] = bits[pos] === '1' ? '0' : '1';
    const key = bits.join('');
    const shi = SHI_POSITIONS[idx];
    PALACE_BY_BITS.set(key, {
      palaceCode: base,
      palaceName: palaceMeta.name,
      palaceElement: palaceMeta.element,
      stageIndex: idx,
      stageName: STAGE_NAMES[idx],
      shi,
      ying: ((shi + 2) % 6) + 1,
    });
  });
}

export const SIX_SPIRITS = Object.freeze(['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武']);
const SIX_SPIRIT_START = Object.freeze({
  甲: 0, 乙: 0, 丙: 1, 丁: 1, 戊: 2, 己: 3, 庚: 4, 辛: 4, 壬: 5, 癸: 5,
});
const SIX_RELATIONS = ['兄弟', '子孙', '妻财', '官鬼', '父母'];

export function getNajiaForBits(bits) {
  if (typeof bits !== 'string' || !/^[01]{6}$/.test(bits)) {
    throw new Error(`Invalid 6-bit hexagram code: ${bits}`);
  }
  const lower = TRIGRAM_META[bits.slice(0, 3)];
  const upper = TRIGRAM_META[bits.slice(3, 6)];
  return [...lower.lower, ...upper.upper].map((ganzhi) => ({
    ganzhi,
    stem: ganzhi[0],
    branch: ganzhi[1],
    element: BRANCH_ELEMENTS[ganzhi[1]],
  }));
}

export function getSixSpirits(dayStem) {
  const start = SIX_SPIRIT_START[dayStem];
  if (start == null) throw new Error(`Invalid day stem: ${dayStem}`);
  return Array.from({ length: 6 }, (_, i) => SIX_SPIRITS[(start + i) % 6]);
}

function parseDateTimeInput(datetime, utcOffsetMinutes = 480) {
  let civil;
  if (!datetime) {
    const now = new Date();
    const d = new Date(now.getTime() + utcOffsetMinutes * 60000);
    civil = {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth() + 1,
      day: d.getUTCDate(),
      hour: d.getUTCHours(),
      minute: d.getUTCMinutes(),
      second: d.getUTCSeconds(),
    };
  } else if (typeof datetime === 'string') {
    const m = /^(-?\d{1,4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/.exec(datetime.trim());
    if (!m) throw new Error(`Unable to parse datetime: ${datetime}`);
    civil = {
      year: Number(m[1]),
      month: Number(m[2]),
      day: Number(m[3]),
      hour: Number(m[4] ?? 12),
      minute: Number(m[5] ?? 0),
      second: Number(m[6] ?? 0),
    };
  } else {
    civil = { hour: 12, minute: 0, second: 0, ...datetime };
  }
  validateCivilDate(civil, 'historical');
  const jdUT = utcOffsetMinutes === 480
    ? beijingToJD(civil, 'historical')
    : civilToJD(civil, 'historical') - utcOffsetMinutes / 1440;
  return { civil, beijing: jdToBeijing(jdUT, 'historical'), jdUT };
}

/**
 * Build a complete deterministic LiuYao Najia plate.
 */
export function buildLiuyaoPlate({
  lines,
  datetime,
  utcOffsetMinutes = 480,
  ziHourMode = 'late_same_day',
}) {
  if (!Array.isArray(lines) || lines.length !== 6 || !lines.every((v) => v === 6 || v === 7 || v === 8 || v === 9)) {
    throw new Error(`lines must be 6 bottom-to-top integers in {6,7,8,9}, got: ${JSON.stringify(lines)}`);
  }

  const time = parseDateTimeInput(datetime, utcOffsetMinutes);
  const gz = getGanzhi(time.jdUT, { ziHourMode });
  const dayStem = gz.day[0];
  const dayBranch = gz.day[1];
  const monthBranch = gz.monthBranch;
  const xunKong = computeXunKong(dayStem, dayBranch);

  const origBits = lines.map((v) => (v === 7 || v === 9 ? '1' : '0')).join('');
  const movingFlags = lines.map((v) => v === 6 || v === 9);
  const isStatic = movingFlags.every((m) => !m);
  const chgBits = lines.map((v, idx) => {
    const b = origBits[idx];
    return movingFlags[idx] ? (b === '1' ? '0' : '1') : b;
  }).join('');

  const origInfo = HEXAGRAM_INFO_BY_BITS.get(origBits);
  const origPalace = PALACE_BY_BITS.get(origBits);
  const chgInfo = isStatic ? null : HEXAGRAM_INFO_BY_BITS.get(chgBits);
  const chgPalace = isStatic ? null : PALACE_BY_BITS.get(chgBits);

  const origNajia = getNajiaForBits(origBits);
  const chgNajia = isStatic ? null : getNajiaForBits(chgBits);
  const sixSpirits = getSixSpirits(dayStem);

  const origWithRel = origNajia.map((n) => ({
    ...n,
    relation: getSixRelation(origPalace.palaceElement, n.element),
  }));
  const presentRelations = new Set(origWithRel.map((l) => l.relation));

  const pureLines = PURE_PALACE_LINES.get(origPalace.palaceCode);
  const hiddenByPos = new Map();
  for (const missingRel of SIX_RELATIONS) {
    if (presentRelations.has(missingRel)) continue;
    const candidates = pureLines.filter((l) => l.relation === missingRel);
    if (candidates.length >= 1) {
      hiddenByPos.set(candidates[0].position, candidates[0]);
    }
  }

  const fullLines = lines.map((val, idx) => {
    const position = idx + 1;
    const orig = origWithRel[idx];
    const isMoving = movingFlags[idx];
    const chg = isMoving && chgNajia
      ? {
          ...chgNajia[idx],
          relation: getSixRelation(origPalace.palaceElement, chgNajia[idx].element),
        }
      : null;
    const hid = hiddenByPos.get(position) || null;
    return {
      position,
      lineRef: `L${position}`,
      value: val,
      isYang: origBits[idx] === '1',
      isMoving,
      isShi: position === origPalace.shi,
      isYing: position === origPalace.ying,
      spirit: sixSpirits[idx],
      original: orig,
      changed: chg,
      hidden: hid ? { ganzhi: hid.ganzhi, branch: hid.branch, element: hid.element, relation: hid.relation } : null,
    };
  });

  const dslPlate = {
    bits: origBits,
    hexName: origInfo.name,
    lines: fullLines.map((l) => ({
      position: l.position,
      lineRef: l.lineRef,
      isShi: l.isShi,
      isYing: l.isYing,
      isMoving: l.isMoving,
      original: {
        relation: l.original.relation,
        ganzhi: l.original.ganzhi,
        branch: l.original.branch,
        element: l.original.element,
      },
      changed: l.changed
        ? {
            relation: l.changed.relation,
            ganzhi: l.changed.ganzhi,
            branch: l.changed.branch,
            element: l.changed.element,
          }
        : null,
      hidden: l.hidden,
    })),
  };

  return {
    hexagram: { ...origInfo, ...origPalace },
    changedHexagram: chgInfo ? { ...chgInfo, ...chgPalace } : null,
    isStatic,
    movingPositions: fullLines.filter((l) => l.isMoving).map((l) => l.position),
    calendar: {
      beijing: time.beijing,
      yearGanzhi: gz.year,
      monthGanzhi: gz.month,
      monthBranch,
      dayGanzhi: gz.day,
      dayStem,
      dayBranch,
      hourGanzhi: gz.hour,
      xunKong,
    },
    lines: fullLines,
    dslPlate,
    dslCalendar: { monthBranch, dayStem, dayBranch, xunKong },
  };
}

/**
 * Convenience helper: cast plate + run full 6-stratum rule DSL + optional inquiries.
 */
export function castAndEvaluate({
  lines,
  datetime,
  utcOffsetMinutes = 480,
  ziHourMode = 'late_same_day',
  inquiries = [],
}) {
  const plate = buildLiuyaoPlate({ lines, datetime, utcOffsetMinutes, ziHourMode });
  const core = evaluatePlateCore(plate.dslPlate, plate.dslCalendar);
  const subgraphs = inquiries.map((inq, idx) =>
    evaluateInquirySubgraph(core, { id: `q${idx + 1}`, shape: 'closure', ...inq }),
  );
  return { plate, core, subgraphs };
}
