/**
 * YOWAYOW Traditional Liuyao — Zero-Dependency Stratified Rule-DSL + Discrete Strength Lattice
 *
 * Architecture:
 *   Stratum 0: Atomic Plate, Calendar & Whole-Hexagram Structural Classification (六冲/六合/反吟/伏吟/游魂/归魂)
 *   Stratum 1: Single-Node Temporal Lattice (4-tier ordered strength), Clash/Void/Break/Tomb
 *   Stratum 2: Local Transformation Self-Adjudication (Month-break cap, symmetric void-deferred return-generate/control, clash-control scatter)
 *   Stratum 3: Multi-Gate Mover Qualification & Conjunctive Suspension (moverGates[]: Month-break, Day-combine, Pair-combine, Void, Day-tomb, Hua-mu)
 *   Stratum 4: Multi-Line Synthesis, Anchor/Shi-Line Reception & Complete Mover Ledger (anchorLineRef, Triads, Greedy-generation mediation, Wealth-controls-Shi split)
 *   Stratum 5: Stateful Counterfactual Timing Delta (Re-evaluates candidate pillar transitions across Strata 1..4; requires Shi readiness before landing)
 *
 * Formal Guarantees (verified offline over all 2,949,120 plates = 64 hexagrams x 64 moving masks x 12 months x 60 JiaZi days):
 *   I1. Stratification & Termination: Acyclic 6-stratum evaluation, unique minimal fixpoint, O(1) bounded steps.
 *   I2. Mutual Exclusion of Day-Clash: No node is simultaneously DarkMoving and DayBroken.
 *   I3. Mover Partition Completeness: Every moving/dark-moving original line partitions uniquely into
 *       CanActNow (moverGates.length === 0) (+) SuspendedMover (moverGates.length >= 1, all suspension) (+) DisqualifiedMover.
 *   I4. Local Scope of Changed Lines: Zero cross-position source/taboo attack edges originate from stage='changed'.
 *   I5. Static Non-Aggression: Zero active control edges originate from a static line onto a moving/dark-moving line.
 *   I6. Soundness of Greedy-Generation Mediation: Taboo->Target control is nullified by mediation IFF a viable,
 *       unbroken, unbound, non-void, active Source node simultaneously receives Taboo generation and generates Target.
 *   I7. Inquiry Independence: Multi-goal inquiries preserve isomorphic Pro/Counter/Pending proof subgraphs
 *       identical to single-goal evaluations on the same plate (zero scalar blending).
 *   I8. Counterfactual Multi-Lock & Cascade Timing Soundness: Partial unlock of a multi-gated mover/target/shi (or Target
 *       unlocking while distinct Shi remains gated) never prematurely marks closing; deferred void return-control/boost triggers on void exit.
 *   I9. Whole-Hexagram Structural Completeness: Exact identification of 10 六冲卦, 8 六合卦, 反吟 (爻变/卦变), 伏吟 (内/外/全), 游魂 (8), 归魂 (8).
 *   I10. Shi-Reception, Month-Break Cap & Anti-Hallucination Mover Ledger: Month-broken lines without day-fill never exceed MODERATE in-month;
 *        every base mover emits an explicit deterministic five-element ledger entry relative to Target and Shi.
 */

export const DSL_ENGINE_VERSION = 'traditional-liuyao-stratified-dsl-v5.3.0';

export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

export const BRANCH_ELEMENTS = Object.freeze({
  子: '水', 亥: '水',
  寅: '木', 卯: '木',
  巳: '火', 午: '火',
  申: '金', 酉: '金',
  辰: '土', 戌: '土', 丑: '土', 未: '土',
});

export const GENERATES = Object.freeze({ 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' });
export const CONTROLS = Object.freeze({ 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' });
export const GENERATED_BY = Object.freeze({ 火: '木', 土: '火', 金: '土', 水: '金', 木: '水' });
export const CONTROLLED_BY = Object.freeze({ 土: '木', 水: '土', 火: '水', 金: '火', 木: '金' });

export const OPPOSITE_BRANCH = Object.freeze({
  子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅',
  卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳',
});

export const COMBINE_BRANCH = Object.freeze({
  子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯',
  辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午',
});

// Post-Heaven Eight-Trigram Opposites (后天八卦方位对冲：《增删卜易·反吟章》乾巽、坎离、震兑、艮坤)
const TRIGRAM_OPPOSITE = Object.freeze({
  '111': '011', '011': '111', // 乾 <-> 巽
  '010': '101', '101': '010', // 坎 <-> 离
  '100': '110', '110': '100', // 震 <-> 兑
  '001': '000', '000': '001', // 艮 <-> 坤
});

// Compact Canonical 64-Hexagram Registry for O(1) Whole-Hexagram Structure Resolution
const CANONICAL_HEX64 = Object.freeze([{"bits":"111111","name":"乾为天","palaceElement":"金","shi":6,"ying":3,"soul":"ba_chun","ganzhi":["甲子","甲寅","甲辰","壬午","壬申","壬戌"],"branches":["子","寅","辰","午","申","戌"]},{"bits":"000000","name":"坤为地","palaceElement":"土","shi":6,"ying":3,"soul":"ba_chun","ganzhi":["乙未","乙巳","乙卯","癸丑","癸亥","癸酉"],"branches":["未","巳","卯","丑","亥","酉"]},{"bits":"100010","name":"水雷屯","palaceElement":"水","shi":2,"ying":5,"soul":"normal","ganzhi":["庚子","庚寅","庚辰","戊申","戊戌","戊子"],"branches":["子","寅","辰","申","戌","子"]},{"bits":"010001","name":"山水蒙","palaceElement":"火","shi":4,"ying":1,"soul":"normal","ganzhi":["戊寅","戊辰","戊午","丙戌","丙子","丙寅"],"branches":["寅","辰","午","戌","子","寅"]},{"bits":"111010","name":"水天需","palaceElement":"土","shi":4,"ying":1,"soul":"you_hun","ganzhi":["甲子","甲寅","甲辰","戊申","戊戌","戊子"],"branches":["子","寅","辰","申","戌","子"]},{"bits":"010111","name":"天水讼","palaceElement":"火","shi":4,"ying":1,"soul":"you_hun","ganzhi":["戊寅","戊辰","戊午","壬午","壬申","壬戌"],"branches":["寅","辰","午","午","申","戌"]},{"bits":"010000","name":"地水师","palaceElement":"水","shi":3,"ying":6,"soul":"gui_hun","ganzhi":["戊寅","戊辰","戊午","癸丑","癸亥","癸酉"],"branches":["寅","辰","午","丑","亥","酉"]},{"bits":"000010","name":"水地比","palaceElement":"土","shi":3,"ying":6,"soul":"gui_hun","ganzhi":["乙未","乙巳","乙卯","戊申","戊戌","戊子"],"branches":["未","巳","卯","申","戌","子"]},{"bits":"111011","name":"风天小畜","palaceElement":"木","shi":1,"ying":4,"soul":"normal","ganzhi":["甲子","甲寅","甲辰","辛未","辛巳","辛卯"],"branches":["子","寅","辰","未","巳","卯"]},{"bits":"110111","name":"天泽履","palaceElement":"土","shi":5,"ying":2,"soul":"normal","ganzhi":["丁巳","丁卯","丁丑","壬午","壬申","壬戌"],"branches":["巳","卯","丑","午","申","戌"]},{"bits":"111000","name":"地天泰","palaceElement":"土","shi":3,"ying":6,"soul":"normal","ganzhi":["甲子","甲寅","甲辰","癸丑","癸亥","癸酉"],"branches":["子","寅","辰","丑","亥","酉"]},{"bits":"000111","name":"天地否","palaceElement":"金","shi":3,"ying":6,"soul":"normal","ganzhi":["乙未","乙巳","乙卯","壬午","壬申","壬戌"],"branches":["未","巳","卯","午","申","戌"]},{"bits":"101111","name":"天火同人","palaceElement":"火","shi":3,"ying":6,"soul":"gui_hun","ganzhi":["己卯","己丑","己亥","壬午","壬申","壬戌"],"branches":["卯","丑","亥","午","申","戌"]},{"bits":"111101","name":"火天大有","palaceElement":"金","shi":3,"ying":6,"soul":"gui_hun","ganzhi":["甲子","甲寅","甲辰","己酉","己未","己巳"],"branches":["子","寅","辰","酉","未","巳"]},{"bits":"001000","name":"地山谦","palaceElement":"金","shi":5,"ying":2,"soul":"normal","ganzhi":["丙辰","丙午","丙申","癸丑","癸亥","癸酉"],"branches":["辰","午","申","丑","亥","酉"]},{"bits":"000100","name":"雷地豫","palaceElement":"木","shi":1,"ying":4,"soul":"normal","ganzhi":["乙未","乙巳","乙卯","庚午","庚申","庚戌"],"branches":["未","巳","卯","午","申","戌"]},{"bits":"100110","name":"泽雷随","palaceElement":"木","shi":3,"ying":6,"soul":"gui_hun","ganzhi":["庚子","庚寅","庚辰","丁亥","丁酉","丁未"],"branches":["子","寅","辰","亥","酉","未"]},{"bits":"011001","name":"山风蛊","palaceElement":"木","shi":3,"ying":6,"soul":"gui_hun","ganzhi":["辛丑","辛亥","辛酉","丙戌","丙子","丙寅"],"branches":["丑","亥","酉","戌","子","寅"]},{"bits":"110000","name":"地泽临","palaceElement":"土","shi":2,"ying":5,"soul":"normal","ganzhi":["丁巳","丁卯","丁丑","癸丑","癸亥","癸酉"],"branches":["巳","卯","丑","丑","亥","酉"]},{"bits":"000011","name":"风地观","palaceElement":"金","shi":4,"ying":1,"soul":"normal","ganzhi":["乙未","乙巳","乙卯","辛未","辛巳","辛卯"],"branches":["未","巳","卯","未","巳","卯"]},{"bits":"100101","name":"火雷噬嗑","palaceElement":"木","shi":5,"ying":2,"soul":"normal","ganzhi":["庚子","庚寅","庚辰","己酉","己未","己巳"],"branches":["子","寅","辰","酉","未","巳"]},{"bits":"101001","name":"山火贲","palaceElement":"土","shi":1,"ying":4,"soul":"normal","ganzhi":["己卯","己丑","己亥","丙戌","丙子","丙寅"],"branches":["卯","丑","亥","戌","子","寅"]},{"bits":"000001","name":"山地剥","palaceElement":"金","shi":5,"ying":2,"soul":"normal","ganzhi":["乙未","乙巳","乙卯","丙戌","丙子","丙寅"],"branches":["未","巳","卯","戌","子","寅"]},{"bits":"100000","name":"地雷复","palaceElement":"土","shi":1,"ying":4,"soul":"normal","ganzhi":["庚子","庚寅","庚辰","癸丑","癸亥","癸酉"],"branches":["子","寅","辰","丑","亥","酉"]},{"bits":"100111","name":"天雷无妄","palaceElement":"木","shi":4,"ying":1,"soul":"normal","ganzhi":["庚子","庚寅","庚辰","壬午","壬申","壬戌"],"branches":["子","寅","辰","午","申","戌"]},{"bits":"111001","name":"山天大畜","palaceElement":"土","shi":2,"ying":5,"soul":"normal","ganzhi":["甲子","甲寅","甲辰","丙戌","丙子","丙寅"],"branches":["子","寅","辰","戌","子","寅"]},{"bits":"100001","name":"山雷颐","palaceElement":"木","shi":4,"ying":1,"soul":"you_hun","ganzhi":["庚子","庚寅","庚辰","丙戌","丙子","丙寅"],"branches":["子","寅","辰","戌","子","寅"]},{"bits":"011110","name":"泽风大过","palaceElement":"木","shi":4,"ying":1,"soul":"you_hun","ganzhi":["辛丑","辛亥","辛酉","丁亥","丁酉","丁未"],"branches":["丑","亥","酉","亥","酉","未"]},{"bits":"010010","name":"坎为水","palaceElement":"水","shi":6,"ying":3,"soul":"ba_chun","ganzhi":["戊寅","戊辰","戊午","戊申","戊戌","戊子"],"branches":["寅","辰","午","申","戌","子"]},{"bits":"101101","name":"离为火","palaceElement":"火","shi":6,"ying":3,"soul":"ba_chun","ganzhi":["己卯","己丑","己亥","己酉","己未","己巳"],"branches":["卯","丑","亥","酉","未","巳"]},{"bits":"001110","name":"泽山咸","palaceElement":"金","shi":3,"ying":6,"soul":"normal","ganzhi":["丙辰","丙午","丙申","丁亥","丁酉","丁未"],"branches":["辰","午","申","亥","酉","未"]},{"bits":"011100","name":"雷风恒","palaceElement":"木","shi":3,"ying":6,"soul":"normal","ganzhi":["辛丑","辛亥","辛酉","庚午","庚申","庚戌"],"branches":["丑","亥","酉","午","申","戌"]},{"bits":"001111","name":"天山遁","palaceElement":"金","shi":2,"ying":5,"soul":"normal","ganzhi":["丙辰","丙午","丙申","壬午","壬申","壬戌"],"branches":["辰","午","申","午","申","戌"]},{"bits":"111100","name":"雷天大壮","palaceElement":"土","shi":4,"ying":1,"soul":"normal","ganzhi":["甲子","甲寅","甲辰","庚午","庚申","庚戌"],"branches":["子","寅","辰","午","申","戌"]},{"bits":"000101","name":"火地晋","palaceElement":"金","shi":4,"ying":1,"soul":"you_hun","ganzhi":["乙未","乙巳","乙卯","己酉","己未","己巳"],"branches":["未","巳","卯","酉","未","巳"]},{"bits":"101000","name":"地火明夷","palaceElement":"水","shi":4,"ying":1,"soul":"you_hun","ganzhi":["己卯","己丑","己亥","癸丑","癸亥","癸酉"],"branches":["卯","丑","亥","丑","亥","酉"]},{"bits":"101011","name":"风火家人","palaceElement":"木","shi":2,"ying":5,"soul":"normal","ganzhi":["己卯","己丑","己亥","辛未","辛巳","辛卯"],"branches":["卯","丑","亥","未","巳","卯"]},{"bits":"110101","name":"火泽睽","palaceElement":"土","shi":4,"ying":1,"soul":"normal","ganzhi":["丁巳","丁卯","丁丑","己酉","己未","己巳"],"branches":["巳","卯","丑","酉","未","巳"]},{"bits":"001010","name":"水山蹇","palaceElement":"金","shi":4,"ying":1,"soul":"normal","ganzhi":["丙辰","丙午","丙申","戊申","戊戌","戊子"],"branches":["辰","午","申","申","戌","子"]},{"bits":"010100","name":"雷水解","palaceElement":"木","shi":2,"ying":5,"soul":"normal","ganzhi":["戊寅","戊辰","戊午","庚午","庚申","庚戌"],"branches":["寅","辰","午","午","申","戌"]},{"bits":"110001","name":"山泽损","palaceElement":"土","shi":3,"ying":6,"soul":"normal","ganzhi":["丁巳","丁卯","丁丑","丙戌","丙子","丙寅"],"branches":["巳","卯","丑","戌","子","寅"]},{"bits":"100011","name":"风雷益","palaceElement":"木","shi":3,"ying":6,"soul":"normal","ganzhi":["庚子","庚寅","庚辰","辛未","辛巳","辛卯"],"branches":["子","寅","辰","未","巳","卯"]},{"bits":"111110","name":"泽天夬","palaceElement":"土","shi":5,"ying":2,"soul":"normal","ganzhi":["甲子","甲寅","甲辰","丁亥","丁酉","丁未"],"branches":["子","寅","辰","亥","酉","未"]},{"bits":"011111","name":"天风姤","palaceElement":"金","shi":1,"ying":4,"soul":"normal","ganzhi":["辛丑","辛亥","辛酉","壬午","壬申","壬戌"],"branches":["丑","亥","酉","午","申","戌"]},{"bits":"000110","name":"泽地萃","palaceElement":"金","shi":2,"ying":5,"soul":"normal","ganzhi":["乙未","乙巳","乙卯","丁亥","丁酉","丁未"],"branches":["未","巳","卯","亥","酉","未"]},{"bits":"011000","name":"地风升","palaceElement":"木","shi":4,"ying":1,"soul":"normal","ganzhi":["辛丑","辛亥","辛酉","癸丑","癸亥","癸酉"],"branches":["丑","亥","酉","丑","亥","酉"]},{"bits":"010110","name":"泽水困","palaceElement":"金","shi":1,"ying":4,"soul":"normal","ganzhi":["戊寅","戊辰","戊午","丁亥","丁酉","丁未"],"branches":["寅","辰","午","亥","酉","未"]},{"bits":"011010","name":"水风井","palaceElement":"木","shi":5,"ying":2,"soul":"normal","ganzhi":["辛丑","辛亥","辛酉","戊申","戊戌","戊子"],"branches":["丑","亥","酉","申","戌","子"]},{"bits":"101110","name":"泽火革","palaceElement":"水","shi":4,"ying":1,"soul":"normal","ganzhi":["己卯","己丑","己亥","丁亥","丁酉","丁未"],"branches":["卯","丑","亥","亥","酉","未"]},{"bits":"011101","name":"火风鼎","palaceElement":"火","shi":2,"ying":5,"soul":"normal","ganzhi":["辛丑","辛亥","辛酉","己酉","己未","己巳"],"branches":["丑","亥","酉","酉","未","巳"]},{"bits":"100100","name":"震为雷","palaceElement":"木","shi":6,"ying":3,"soul":"ba_chun","ganzhi":["庚子","庚寅","庚辰","庚午","庚申","庚戌"],"branches":["子","寅","辰","午","申","戌"]},{"bits":"001001","name":"艮为山","palaceElement":"土","shi":6,"ying":3,"soul":"ba_chun","ganzhi":["丙辰","丙午","丙申","丙戌","丙子","丙寅"],"branches":["辰","午","申","戌","子","寅"]},{"bits":"001011","name":"风山渐","palaceElement":"土","shi":3,"ying":6,"soul":"gui_hun","ganzhi":["丙辰","丙午","丙申","辛未","辛巳","辛卯"],"branches":["辰","午","申","未","巳","卯"]},{"bits":"110100","name":"雷泽归妹","palaceElement":"金","shi":3,"ying":6,"soul":"gui_hun","ganzhi":["丁巳","丁卯","丁丑","庚午","庚申","庚戌"],"branches":["巳","卯","丑","午","申","戌"]},{"bits":"101100","name":"雷火丰","palaceElement":"水","shi":5,"ying":2,"soul":"normal","ganzhi":["己卯","己丑","己亥","庚午","庚申","庚戌"],"branches":["卯","丑","亥","午","申","戌"]},{"bits":"001101","name":"火山旅","palaceElement":"火","shi":1,"ying":4,"soul":"normal","ganzhi":["丙辰","丙午","丙申","己酉","己未","己巳"],"branches":["辰","午","申","酉","未","巳"]},{"bits":"011011","name":"巽为风","palaceElement":"木","shi":6,"ying":3,"soul":"ba_chun","ganzhi":["辛丑","辛亥","辛酉","辛未","辛巳","辛卯"],"branches":["丑","亥","酉","未","巳","卯"]},{"bits":"110110","name":"兑为泽","palaceElement":"金","shi":6,"ying":3,"soul":"ba_chun","ganzhi":["丁巳","丁卯","丁丑","丁亥","丁酉","丁未"],"branches":["巳","卯","丑","亥","酉","未"]},{"bits":"010011","name":"风水涣","palaceElement":"火","shi":5,"ying":2,"soul":"normal","ganzhi":["戊寅","戊辰","戊午","辛未","辛巳","辛卯"],"branches":["寅","辰","午","未","巳","卯"]},{"bits":"110010","name":"水泽节","palaceElement":"水","shi":1,"ying":4,"soul":"normal","ganzhi":["丁巳","丁卯","丁丑","戊申","戊戌","戊子"],"branches":["巳","卯","丑","申","戌","子"]},{"bits":"110011","name":"风泽中孚","palaceElement":"土","shi":4,"ying":1,"soul":"you_hun","ganzhi":["丁巳","丁卯","丁丑","辛未","辛巳","辛卯"],"branches":["巳","卯","丑","未","巳","卯"]},{"bits":"001100","name":"雷山小过","palaceElement":"金","shi":4,"ying":1,"soul":"you_hun","ganzhi":["丙辰","丙午","丙申","庚午","庚申","庚戌"],"branches":["辰","午","申","午","申","戌"]},{"bits":"101010","name":"水火既济","palaceElement":"水","shi":3,"ying":6,"soul":"normal","ganzhi":["己卯","己丑","己亥","戊申","戊戌","戊子"],"branches":["卯","丑","亥","申","戌","子"]},{"bits":"010101","name":"火水未济","palaceElement":"火","shi":3,"ying":6,"soul":"normal","ganzhi":["戊寅","戊辰","戊午","己酉","己未","己巳"],"branches":["寅","辰","午","酉","未","巳"]}]);
const CANONICAL_BY_BITS = new Map(CANONICAL_HEX64.map((h) => [h.bits, h]));
const CANONICAL_BY_GANZHI = new Map(CANONICAL_HEX64.map((h) => [h.ganzhi.join(','), h]));
const CANONICAL_BY_BRANCH_REL = new Map(
  CANONICAL_HEX64.map((h) => [`${h.branches.join('')}:L1=${getSixRelation(h.palaceElement, BRANCH_ELEMENTS[h.branches[0]])}:S=${h.shi}`, h]),
);

// Mainstream《增删卜易·生旺墓绝章》: 木墓未、火墓戌、金墓丑、水土俱墓于辰
export const ELEMENT_TOMB = Object.freeze({
  木: '未',
  火: '戌',
  金: '丑',
  水: '辰',
  土: '辰',
});

export const ELEMENT_EXTINCTION = Object.freeze({
  木: '申',
  火: '亥',
  金: '寅',
  水: '巳',
  土: '巳',
});

export const JIN_TUI_MAP = Object.freeze({
  '亥-子': '进神', '寅-卯': '进神', '巳-午': '进神', '申-酉': '进神',
  '丑-辰': '进神', '辰-未': '进神', '未-戌': '进神', '戌-丑': '进神',
  '子-亥': '退神', '卯-寅': '退神', '午-巳': '退神', '酉-申': '退神',
  '辰-丑': '退神', '未-辰': '退神', '戌-未': '退神', '丑-戌': '退神',
});

export const TRIAD_BUREAUS = Object.freeze([
  { branches: ['申', '子', '辰'], center: '子', element: '水', name: '申子辰水局' },
  { branches: ['巳', '酉', '丑'], center: '酉', element: '金', name: '巳酉丑金局' },
  { branches: ['寅', '午', '戌'], center: '午', element: '火', name: '寅午戌火局' },
  { branches: ['亥', '卯', '未'], center: '卯', element: '木', name: '亥卯未木局' },
]);

// Ordered Discrete Strength Lattice (0..3)
export const LATTICE = Object.freeze({
  WEAK: 0,      // 衰绝无根
  MODERATE: 1,  // 休囚带气 / 旺而带伤 / 破而有救
  STRONG: 2,    // 旺相有力 / 得日生扶
  PEAK: 3,      // 得令极强（日月同扶或旺动化回头生/进神）
});

export const LATTICE_LABEL = Object.freeze({
  0: '衰绝无根',
  1: '休囚带气',
  2: '旺相有力',
  3: '得令极强',
});

export function getSeasonState(monthElement, lineElement) {
  if (!monthElement || !lineElement) return '平';
  if (monthElement === lineElement) return '旺';
  if (GENERATES[monthElement] === lineElement) return '相';
  if (GENERATES[lineElement] === monthElement) return '休';
  if (CONTROLS[lineElement] === monthElement) return '囚';
  if (CONTROLS[monthElement] === lineElement) return '死';
  return '平';
}

export function getSixRelation(palaceElement, lineElement) {
  if (palaceElement === lineElement) return '兄弟';
  if (GENERATES[lineElement] === palaceElement) return '父母';
  if (GENERATES[palaceElement] === lineElement) return '子孙';
  if (CONTROLS[palaceElement] === lineElement) return '妻财';
  if (CONTROLS[lineElement] === palaceElement) return '官鬼';
  return '';
}

export function computeXunKong(dayStem, dayBranch) {
  const sIdx = STEMS.indexOf(dayStem);
  const bIdx = BRANCHES.indexOf(dayBranch);
  if (sIdx < 0 || bIdx < 0) return '';
  const diff = (bIdx - sIdx + 12) % 12;
  const k1 = BRANCHES[(diff + 10) % 12];
  const k2 = BRANCHES[(diff + 11) % 12];
  return `${k1}${k2}`;
}

export function composeGateSummary(gates) {
  if (!gates || gates.length === 0) return null;
  if (gates.length === 1) return gates[0];
  const uniqueBranches = [];
  for (const g of gates) {
    for (const br of g.unlockBranches || []) {
      if (!uniqueBranches.includes(br)) uniqueBranches.push(br);
    }
  }
  return {
    rule: gates.map((g) => g.rule).join('+'),
    rules: gates.map((g) => g.rule),
    kind: gates.some((g) => g.kind === 'disqualified') ? 'disqualified' : 'multi_suspended',
    isMultiGate: true,
    gateCount: gates.length,
    reason: gates.map((g) => g.reason).join('，且'),
    unlockBranches: uniqueBranches,
    unlockOnLeaveXun: gates.every((g) => Boolean(g.unlockOnLeaveXun)),
    unlockOnLeaveMonth: gates.every((g) => Boolean(g.unlockOnLeaveMonth)),
    unlockAction: `须同时解除${gates.length}重限制：${gates.map((g, idx) => `(${idx + 1})${g.unlockAction || g.reason}`).join('；')}`,
  };
}

function isSixClashBranches(b) {
  return b.length === 6
    && OPPOSITE_BRANCH[b[0]] === b[3]
    && OPPOSITE_BRANCH[b[1]] === b[4]
    && OPPOSITE_BRANCH[b[2]] === b[5];
}

function isSixCombineBranches(b) {
  return b.length === 6
    && COMBINE_BRANCH[b[0]] === b[3]
    && COMBINE_BRANCH[b[1]] === b[4]
    && COMBINE_BRANCH[b[2]] === b[5];
}

/**
 * STRATUM 0b: Whole-Hexagram Structural Classifier (六冲/六合/反吟/伏吟/游魂/归魂)
 */
export function evaluateHexagramStructure(plate) {
  // Worker rows arrive top-down. Canonical Najia and masks start at the first line.
  const rawLines = [...(plate.lines || [])].sort((a, b) => a.position - b.position);
  if (rawLines.length !== 6) {
    return {
      originalHexName: plate.hexName || null,
      changedHexName: null,
      isStaticHexagram: true,
      movingMask: 0,
      originalIsLiuChong: false,
      originalIsLiuHe: false,
      changedIsLiuChong: false,
      changedIsLiuHe: false,
      clashCombinePattern: 'none',
      fanYinMode: 'none',
      fuYinMode: 'none',
      soulMode: 'normal',
      tags: [],
    };
  }

  let movingMask = 0;
  for (let i = 0; i < 6; i += 1) {
    if (rawLines[i].isMoving) movingMask |= (1 << i);
  }
  const isStaticHexagram = movingMask === 0;

  const ganzhiKey = rawLines.map((l) => l.original?.ganzhi || '').join(',');
  const shiPos = rawLines.find((l) => l.isShi)?.position || 0;
  const brRelKey = `${rawLines.map((l) => l.original?.branch || '').join('')}:L1=${rawLines[0].original?.relation || ''}:S=${shiPos}`;

  const origCanon = (plate.bits && CANONICAL_BY_BITS.get(plate.bits))
    || CANONICAL_BY_GANZHI.get(ganzhiKey)
    || CANONICAL_BY_BRANCH_REL.get(brRelKey)
    || null;

  let chgCanon = null;
  if (!isStaticHexagram && origCanon) {
    const chgBits = origCanon.bits.split('').map((b, idx) => ((movingMask & (1 << idx)) !== 0 ? (b === '1' ? '0' : '1') : b)).join('');
    chgCanon = CANONICAL_BY_BITS.get(chgBits) || null;
  }

  const origBranches = origCanon ? origCanon.branches : rawLines.map((l) => l.original?.branch || '');
  const chgBranches = !isStaticHexagram
    ? (chgCanon
      ? chgCanon.branches
      : rawLines.map((l) => (l.isMoving && l.changed?.branch ? l.changed.branch : l.original?.branch || '')))
    : origBranches;

  const originalIsLiuChong = isSixClashBranches(origBranches);
  const originalIsLiuHe = isSixCombineBranches(origBranches);
  const changedIsLiuChong = !isStaticHexagram && isSixClashBranches(chgBranches);
  const changedIsLiuHe = !isStaticHexagram && isSixCombineBranches(chgBranches);

  let clashCombinePattern = 'none';
  if (originalIsLiuHe && changedIsLiuChong) clashCombinePattern = 'he_bian_chong';
  else if (originalIsLiuChong && changedIsLiuHe) clashCombinePattern = 'chong_bian_he';
  else if (originalIsLiuChong && changedIsLiuChong) clashCombinePattern = 'chong_bian_chong';
  else if (originalIsLiuHe && changedIsLiuHe) clashCombinePattern = 'he_bian_he';
  else if (changedIsLiuChong) clashCombinePattern = 'bian_liu_chong';
  else if (changedIsLiuHe) clashCombinePattern = 'bian_liu_he';
  else if (originalIsLiuChong) clashCombinePattern = 'ben_liu_chong';
  else if (originalIsLiuHe) clashCombinePattern = 'ben_liu_he';

  const innerMoved = (movingMask & 0b000111) !== 0;
  const outerMoved = (movingMask & 0b111000) !== 0;

  let fuYinMode = 'none';
  if (!isStaticHexagram) {
    const inSame = innerMoved && [0, 1, 2].every((i) => origBranches[i] === chgBranches[i]);
    const outSame = outerMoved && [3, 4, 5].every((i) => origBranches[i] === chgBranches[i]);
    if (inSame && outSame) fuYinMode = 'full_fu_yin';
    else if (inSame) fuYinMode = 'inner_fu_yin';
    else if (outSame) fuYinMode = 'outer_fu_yin';
  }

  let fanYinMode = 'none';
  if (!isStaticHexagram) {
    const inOppBr = innerMoved && [0, 1, 2].every((i) => OPPOSITE_BRANCH[origBranches[i]] === chgBranches[i]);
    const outOppBr = outerMoved && [3, 4, 5].every((i) => OPPOSITE_BRANCH[origBranches[i]] === chgBranches[i]);
    if (inOppBr && outOppBr) {
      fanYinMode = 'full_branch_fan_yin';
    } else if (
      origCanon && chgCanon
      && innerMoved && outerMoved
      && TRIGRAM_OPPOSITE[origCanon.bits.slice(0, 3)] === chgCanon.bits.slice(0, 3)
      && TRIGRAM_OPPOSITE[origCanon.bits.slice(3, 6)] === chgCanon.bits.slice(3, 6)
    ) {
      fanYinMode = 'full_trigram_fan_yin';
    } else if (inOppBr) {
      fanYinMode = 'inner_branch_fan_yin';
    } else if (outOppBr) {
      fanYinMode = 'outer_branch_fan_yin';
    }
  }

  const soulMode = origCanon ? origCanon.soul : 'normal';
  const tags = [];
  const PATTERN_LABEL = {
    he_bian_chong: '六合变六冲',
    chong_bian_he: '六冲变六合',
    chong_bian_chong: '六冲变六冲',
    he_bian_he: '六合变六合',
    bian_liu_chong: '卦变六冲',
    bian_liu_he: '卦变六合',
    ben_liu_chong: '本卦六冲',
    ben_liu_he: '本卦六合',
  };
  if (PATTERN_LABEL[clashCombinePattern]) tags.push(PATTERN_LABEL[clashCombinePattern]);

  const FANYIN_LABEL = {
    full_branch_fan_yin: '内外六爻反吟',
    full_trigram_fan_yin: '整卦对冲反吟',
    inner_branch_fan_yin: '内卦反吟',
    outer_branch_fan_yin: '外卦反吟',
  };
  if (FANYIN_LABEL[fanYinMode]) tags.push(FANYIN_LABEL[fanYinMode]);

  const FUYIN_LABEL = {
    full_fu_yin: '内外卦伏吟',
    inner_fu_yin: '内卦伏吟',
    outer_fu_yin: '外卦伏吟',
  };
  if (FUYIN_LABEL[fuYinMode]) tags.push(FUYIN_LABEL[fuYinMode]);

  if (soulMode === 'you_hun') tags.push('游魂卦');
  else if (soulMode === 'gui_hun') tags.push('归魂卦');

  return {
    originalHexName: origCanon?.name || plate.hexName || null,
    changedHexName: !isStaticHexagram ? (chgCanon?.name || null) : null,
    isStaticHexagram,
    movingMask,
    originalIsLiuChong,
    originalIsLiuHe,
    changedIsLiuChong,
    changedIsLiuHe,
    clashCombinePattern,
    fanYinMode,
    fuYinMode,
    soulMode,
    tags,
  };
}

// ============================================================================
// STRATUM 1: Single-Node Temporal Lattice & Clash / Void / Break / Tomb
// ============================================================================
export function evaluateNodeStratum1(node, calendar, { checkTomb = false } = {}) {
  const { branch, element, isMoving = false, stage = 'original' } = node;
  const { monthBranch, dayBranch, xunKong } = calendar;
  const monthElement = BRANCH_ELEMENTS[monthBranch];
  const dayElement = BRANCH_ELEMENTS[dayBranch];

  const monthState = getSeasonState(monthElement, element);
  const isSeasonStrong = monthState === '旺' || monthState === '相';
  const isMonthBreak = branch === OPPOSITE_BRANCH[monthBranch];
  const isDayClash = branch === OPPOSITE_BRANCH[dayBranch];
  const isDayCombine = branch === COMBINE_BRANCH[dayBranch];
  const isDayEqual = branch === dayBranch;
  const isEmpty = Boolean(xunKong && xunKong.includes(branch));

  const dayGenerates = GENERATES[dayElement] === element;
  const daySame = dayElement === element;
  const dayControls = CONTROLS[dayElement] === element;
  const daySupport = !isDayClash && (isDayEqual || dayGenerates || daySame);
  const hasDayMonthBreakRescue = Boolean(daySupport || isDayCombine);

  // Rule R1_DAY_CLASH_SPLIT (Strict Priority Decision Tree)
  let dayClashMode = 'none';
  let schoolNote = null;
  if (isDayClash) {
    if (stage === 'hidden') {
      dayClashMode = 'hidden_day_clash_trigger';
    } else if (stage === 'changed') {
      dayClashMode = isSeasonStrong ? 'changed_day_clash' : 'day_break';
    } else if (isMoving) {
      dayClashMode = isSeasonStrong || isMonthBreak === false ? 'active_day_clash' : 'moving_clashed_weak';
      if (!isSeasonStrong && dayControls) schoolNote = 'moving_clashed_and_controlled_by_day';
    } else if (isMonthBreak) {
      dayClashMode = 'day_break';
    } else if (isSeasonStrong) {
      dayClashMode = 'dark_move';
      if (dayControls) schoolNote = 'dark_move_under_day_control';
    } else {
      dayClashMode = 'day_break';
    }
  }

  const isDarkMove = dayClashMode === 'dark_move';
  const isDayBreak = dayClashMode === 'day_break';

  // Discrete Lattice Base Tier (0..3) — Zero magic floats
  let baseTier = LATTICE.MODERATE;
  const proof = [];

  if (isMonthBreak) {
    if (isDayEqual) {
      // 月破逢日建临值填实（不作破论）
      baseTier = LATTICE.MODERATE;
      proof.push('R1_MONTH_BREAK_DAY_FILLED');
    } else if (hasDayMonthBreakRescue) {
      baseTier = LATTICE.MODERATE;
      proof.push('R1_MONTH_BREAK_DAY_RESCUED');
    } else {
      // 无日建填合生扶之月破爻（即便明动，本位底气仍属破损，须看变爻有无回头生救应）
      baseTier = LATTICE.WEAK;
      proof.push('R1_MONTH_BREAK_UNSUPPORTED');
    }
  } else if (isDayBreak) {
    baseTier = LATTICE.WEAK;
    proof.push('R1_DAY_BREAK');
  } else if (isSeasonStrong && (daySupport || isDarkMove)) {
    baseTier = LATTICE.PEAK;
    proof.push('R1_SEASON_AND_DAY_PEAK');
  } else if (isSeasonStrong) {
    baseTier = dayControls ? LATTICE.MODERATE : LATTICE.STRONG;
    proof.push(dayControls ? 'R1_SEASON_STRONG_DAY_CONTROLLED' : 'R1_SEASON_STRONG');
  } else if (daySupport) {
    baseTier = LATTICE.STRONG;
    proof.push('R1_DAY_SUPPORTS_OUT_OF_SEASON');
  } else if (monthState === '死' || dayControls) {
    baseTier = LATTICE.WEAK;
    proof.push('R1_OUT_OF_SEASON_CONTROLLED');
  } else {
    baseTier = LATTICE.MODERATE;
    proof.push('R1_NEUTRAL_REST');
  }

  // Rule R1_VOID_SPLIT
  let voidMode = 'not_void';
  if (isEmpty) {
    if (isDayClash) {
      voidMode = 'void_clashed_open'; // 冲空/冲实（若休囚动爻逢日冲克则由 Stratum 2/3 判冲散）
      proof.push('R1_VOID_CLASHED_OPEN');
    } else if (isMoving || stage === 'changed') {
      voidMode = 'moving_void_pending'; // 动空/化空待出旬
      proof.push('R1_MOVING_VOID_PENDING');
    } else if (baseTier >= LATTICE.STRONG) {
      voidMode = 'supported_void_pending'; // 旺相有气旬空
      proof.push('R1_SUPPORTED_VOID');
    } else {
      voidMode = 'weak_void'; // 休囚无气旬空
      proof.push('R1_WEAK_VOID');
    }
  }

  // Rule R1_DAY_TOMB (《增删卜易》仅世爻、用神、明动爻论入日墓；临日建不作入墓)
  let dayTombMode = 'none';
  if (checkTomb && stage === 'original') {
    const tombBranch = ELEMENT_TOMB[element];
    if (tombBranch === dayBranch && branch !== dayBranch) {
      dayTombMode = baseTier >= LATTICE.STRONG ? 'tomb_recoverable' : 'tomb_trapped';
      proof.push(dayTombMode === 'tomb_recoverable' ? 'R1_DAY_TOMB_RECOVERABLE' : 'R1_DAY_TOMB_TRAPPED');
    }
  }

  return {
    monthState,
    isSeasonStrong,
    isMonthBreak,
    hasDayMonthBreakRescue,
    postMonthRecoverable: isMonthBreak ? Boolean(hasDayMonthBreakRescue || isMoving) : true,
    isDayClash,
    isDayCombine,
    isDayEqual,
    dayGenerates,
    daySame,
    dayControls,
    dayClashMode,
    isDarkMove,
    isDayBreak,
    isEmpty,
    voidMode,
    dayTombMode,
    baseTier,
    effectiveTier: baseTier,
    schoolNote,
    proof,
  };
}

function detectPairCombines(lines, excludedKeys = null) {
  const candidates = lines.filter((l) => l.isMoving && l.moverStatus !== 'disqualified');
  const pairCombines = [];
  if (candidates.length >= 2) {
    for (let i = 0; i < candidates.length; i += 1) {
      for (let j = i + 1; j < candidates.length; j += 1) {
        const a = candidates[i];
        const b = candidates[j];
        if (COMBINE_BRANCH[a.original.branch] === b.original.branch) {
          const key = `${a.lineRef}+${b.lineRef}`;
          if (excludedKeys && excludedKeys.has(key)) continue;
          const unlockBranches = [OPPOSITE_BRANCH[a.original.branch], OPPOSITE_BRANCH[b.original.branch]];
          pairCombines.push({
            key,
            lineA: a.lineRef,
            lineB: b.lineRef,
            branchA: a.original.branch,
            branchB: b.original.branch,
            branches: `${a.original.branch}${b.original.branch}合`,
            unlockBranches,
            unlockAction: `逢${unlockBranches[0]}或${unlockBranches[1]}冲开${a.original.branch}${b.original.branch}合局`,
          });
        }
      }
    }
  }
  return pairCombines;
}

function detectTriadBureaus(lines, calendar, pairCombines = [], extraTemporalBranch = null) {
  const triads = [];
  for (const bureau of TRIAD_BUREAUS) {
    const movingParticipants = [];
    const branchCoveredBy = new Map();
    for (const l of lines) {
      if ((l.isMoving || l.s1Orig.isDarkMove) && l.moverStatus !== 'disqualified') {
        if (bureau.branches.includes(l.original.branch)) {
          const boundOutside = pairCombines.some(
            (pc) => (pc.lineA === l.lineRef && !bureau.branches.includes(pc.branchB))
              || (pc.lineB === l.lineRef && !bureau.branches.includes(pc.branchA)),
          );
          movingParticipants.push({
            lineRef: l.lineRef,
            stage: 'original',
            branch: l.original.branch,
            suspended: l.moverStatus === 'suspended' || boundOutside,
          });
          branchCoveredBy.set(l.original.branch, l.lineRef);
        }
        if (l.isMoving && l.changed && bureau.branches.includes(l.changed.branch) && l.localTransform?.changedViableNow && !l.localTransform?.changedPendingVoid) {
          if (!branchCoveredBy.has(l.changed.branch)) {
            branchCoveredBy.set(l.changed.branch, `${l.lineRef}:changed`);
          }
        }
      }
    }
    if (movingParticipants.length >= 2) {
      if (bureau.branches.includes(calendar.monthBranch) && !branchCoveredBy.has(calendar.monthBranch)) {
        branchCoveredBy.set(calendar.monthBranch, 'month');
      }
      if (bureau.branches.includes(calendar.dayBranch) && !branchCoveredBy.has(calendar.dayBranch)) {
        branchCoveredBy.set(calendar.dayBranch, 'day');
      }
      if (extraTemporalBranch && bureau.branches.includes(extraTemporalBranch) && !branchCoveredBy.has(extraTemporalBranch)) {
        branchCoveredBy.set(extraTemporalBranch, 'timing_pillar');
      }
      if (branchCoveredBy.size === 3) {
        const hasSuspendedMember = movingParticipants.some((m) => m.suspended);
        triads.push({
          name: bureau.name,
          element: bureau.element,
          status: hasSuspendedMember ? 'suspended' : 'active_now',
          participants: Object.fromEntries(branchCoveredBy),
          missingBranch: null,
        });
      } else if (branchCoveredBy.size === 2 && movingParticipants.filter((m) => m.stage === 'original').length === 2) {
        const missing = bureau.branches.find((br) => !branchCoveredBy.has(br));
        triads.push({
          name: bureau.name,
          element: bureau.element,
          status: 'pending_one_branch',
          participants: Object.fromEntries(branchCoveredBy),
          missingBranch: missing,
        });
      }
    }
  }
  return triads;
}

// ============================================================================
// STRATUM 2 & 3: Local Transformation Self-Adjudication & Multi-Gate Partition
// ============================================================================
export function evaluatePlateCore(plate, calendar) {
  const hexagramStructure = evaluateHexagramStructure(plate);

  const lines = plate.lines.map((raw) => {
    const s1Orig = evaluateNodeStratum1(
      { ...raw.original, isMoving: raw.isMoving, stage: 'original' },
      calendar,
      { checkTomb: Boolean(raw.isShi || raw.isMoving) },
    );
    const s1Changed = raw.isMoving && raw.changed
      ? evaluateNodeStratum1({ ...raw.changed, isMoving: false, stage: 'changed' }, calendar)
      : null;
    const s1Hidden = raw.hidden
      ? evaluateNodeStratum1({ ...raw.hidden, isMoving: false, stage: 'hidden' }, calendar)
      : null;

    // Stratum 2: Local Transformation Self-Adjudication (Strict local scope)
    let localTransform = null;
    let effectiveTier = s1Orig.baseTier;
    let selfCancelledReason = null;
    let selfSuspendedGate = null;
    let hasReturnRescue = false;

    if (raw.isMoving && raw.changed && s1Changed) {
      const origEl = raw.original.element;
      const chgEl = raw.changed.element;
      const origBr = raw.original.branch;
      const chgBr = raw.changed.branch;
      const jinTui = JIN_TUI_MAP[`${origBr}-${chgBr}`] || null;
      const isFanYin = OPPOSITE_BRANCH[origBr] === chgBr;
      const isFuYin = origBr === chgBr;
      const isPairCombine = COMBINE_BRANCH[origBr] === chgBr;

      let kind = 'neutral_change';
      if (GENERATES[chgEl] === origEl) kind = 'return_generate';
      else if (CONTROLS[chgEl] === origEl) kind = 'return_control';
      else if (GENERATES[origEl] === chgEl) kind = 'original_generates_change';
      else if (CONTROLS[origEl] === chgEl) kind = 'original_controls_change';
      else if (origEl === chgEl) kind = 'same_element_change';

      const changedViableNow = !s1Changed.isDayBreak
        && !(s1Changed.isMonthBreak && !s1Changed.hasDayMonthBreakRescue)
        && s1Changed.voidMode !== 'weak_void';
      const changedPendingVoid = s1Changed.voidMode === 'moving_void_pending';

      let deferredRisk = null;
      let deferredRiskDetail = null;
      let deferredBoost = null;
      let deferredBoostDetail = null;

      if ((kind === 'return_generate' || jinTui === '进神') && changedViableNow) {
        hasReturnRescue = true;
        if (!changedPendingVoid) {
          effectiveTier = Math.min(LATTICE.PEAK, effectiveTier + 1);
        } else {
          // 化生空亡 / 化进空亡：变爻当前旬空暂未得力，待变爻出空填实方得其助
          deferredBoost = kind === 'return_generate' ? 'return_generate_on_void_exit' : 'jin_shen_on_void_exit';
          deferredBoostDetail = {
            rule: 'R2_DEFERRED_RETURN_BOOST',
            code: deferredBoost,
            changedBranch: chgBr,
            changedGanzhi: raw.changed.ganzhi,
            changedRelation: raw.changed.relation,
            triggerBranches: [chgBr, OPPOSITE_BRANCH[chgBr]],
            triggerOnLeaveXun: true,
            reason: `动化${raw.changed.relation}${raw.changed.ganzhi}${kind === 'return_generate' ? '回头生' : '进神'}（变爻当前旬空暂未得生，待出空填实方得助力）`,
          };
        }
      } else if (kind === 'return_control') {
        if (changedViableNow && !changedPendingVoid) {
          selfCancelledReason = 'R2_SELF_CANCEL_RETURN_CONTROL';
          effectiveTier = LATTICE.WEAK;
        } else if (changedViableNow && changedPendingVoid) {
          deferredRisk = 'return_control_on_void_exit';
          deferredRiskDetail = {
            rule: 'R2_DEFERRED_RETURN_CONTROL',
            code: 'return_control_on_void_exit',
            changedBranch: chgBr,
            changedGanzhi: raw.changed.ganzhi,
            changedRelation: raw.changed.relation,
            triggerBranches: [chgBr, OPPOSITE_BRANCH[chgBr]],
            triggerOnLeaveXun: true,
            reason: `动化${raw.changed.relation}${raw.changed.ganzhi}回头克（变爻当前旬空暂未克伤，待出空填实即受回头克）`,
          };
        }
      } else if (jinTui === '退神') {
        effectiveTier = Math.max(LATTICE.WEAK, effectiveTier - 1);
        if (s1Orig.baseTier <= LATTICE.MODERATE) {
          selfCancelledReason = 'R2_SELF_CANCEL_WEAK_TUI_SHEN';
        }
      } else if (chgBr === ELEMENT_EXTINCTION[origEl] && s1Orig.baseTier <= LATTICE.MODERATE && !isPairCombine) {
        selfCancelledReason = 'R2_SELF_CANCEL_HUA_JUE';
        effectiveTier = LATTICE.WEAK;
      }

      if (
        !selfCancelledReason
        && !deferredRisk
        && kind !== 'return_generate'
        && jinTui !== '进神'
        && !isFanYin
        && chgBr === ELEMENT_TOMB[origEl]
        && origBr !== chgBr
        && s1Orig.baseTier <= LATTICE.MODERATE
      ) {
        const unlockBr = OPPOSITE_BRANCH[chgBr];
        selfSuspendedGate = {
          rule: 'R2_SUSPENDED_HUA_MU',
          kind: 'hua_mu',
          tombBranch: chgBr,
          reason: `动化${chgBr}墓暂困`,
          unlockBranch: unlockBr,
          unlockBranches: [unlockBr],
          unlockOnLeaveXun: false,
          unlockAction: `逢${unlockBr}冲墓`,
        };
      }

      localTransform = {
        ...(deferredRisk ? { deferredRisk, deferredRiskDetail } : {}),
        ...(deferredBoost ? { deferredBoost, deferredBoostDetail } : {}),
        kind,
        jinTui,
        isFanYin,
        isFuYin,
        isPairCombine,
        changedViableNow,
        changedPendingVoid,
      };
    }

    // Rule R2_MONTH_BREAK_CAP: 当月临月破且未逢日建临值填实之爻，当月有效强度最高封顶为 MODERATE(1: 破而有救)，严禁标为旺相有力(2)
    if (s1Orig.isMonthBreak && !s1Orig.isDayEqual) {
      effectiveTier = Math.min(LATTICE.MODERATE, effectiveTier);
    }

    // Rule R2_DAY_CLASH_CONTROL_SCATTER:《增删卜易》休囚无助之明动爻逢日辰正冲且克，谓之冲散失力
    if (
      !selfCancelledReason
      && raw.isMoving
      && !s1Orig.isSeasonStrong
      && s1Orig.isDayClash
      && s1Orig.dayControls
      && !hasReturnRescue
      && effectiveTier === LATTICE.WEAK
    ) {
      selfCancelledReason = 'R3_DAY_CLASH_CONTROL_SCATTER';
    }

    // Stratum 3: Mover Qualification & Conjunctive Multi-Gate Suspension Partition
    const isBaseMover = Boolean(raw.isMoving || s1Orig.isDarkMove);
    let moverStatus = 'static_passive';
    const moverGates = [];

    if (isBaseMover) {
      if (selfCancelledReason) {
        moverStatus = 'disqualified';
        const reasonText = selfCancelledReason === 'R3_DAY_CLASH_CONTROL_SCATTER'
          ? `休囚无助又逢日支${calendar.dayBranch}冲克（冲散失力），失去对外生克权`
          : '动变自损，失去对外生克权';
        moverGates.push({
          rule: selfCancelledReason,
          kind: 'disqualified',
          reason: reasonText,
          unlockBranches: [],
          unlockOnLeaveXun: false,
        });
      } else if (
        s1Orig.isMonthBreak
        && !s1Orig.isDayEqual
        && !s1Orig.isDayCombine
        && effectiveTier === LATTICE.WEAK
        && !hasReturnRescue
      ) {
        moverStatus = 'disqualified';
        moverGates.push({
          rule: 'R3_MONTH_BROKEN_NO_ROOT',
          kind: 'disqualified',
          reason: '临月破且无日建生合与回头生救应，当月失力',
          unlockBranches: [],
          unlockOnLeaveXun: false,
        });
      } else {
        if (s1Orig.isMonthBreak && !s1Orig.isDayEqual && !s1Orig.isDayCombine) {
          const ub = [raw.original.branch, COMBINE_BRANCH[raw.original.branch]];
          moverGates.push({
            rule: 'R3_MONTH_BREAK_GATE',
            kind: 'month_break_pending',
            brokenBranch: raw.original.branch,
            reason: '临月破暂困（虽有生扶救应，当月破损未复）',
            unlockBranches: ub,
            unlockOnLeaveXun: false,
            unlockOnLeaveMonth: true,
            unlockAction: `待出月、逢${ub[0]}填实或逢${ub[1]}合破`,
          });
        }
        if (raw.isMoving && s1Orig.isDayCombine) {
          const ub = [OPPOSITE_BRANCH[raw.original.branch], OPPOSITE_BRANCH[calendar.dayBranch]];
          moverGates.push({
            rule: 'R3_DAY_COMBINE_BIND',
            kind: 'day_combine_bind',
            boundWithBranch: calendar.dayBranch,
            reason: `与日支${calendar.dayBranch}相合受绊（贪合忘生克）`,
            unlockBranches: ub,
            unlockOnLeaveXun: false,
            unlockAction: `逢${ub[0]}或${ub[1]}冲开合绊`,
          });
        }
        if (s1Orig.voidMode === 'moving_void_pending') {
          const ub = [raw.original.branch, OPPOSITE_BRANCH[raw.original.branch]];
          moverGates.push({
            rule: 'R3_MOVING_VOID_GATE',
            kind: 'moving_void',
            voidBranch: raw.original.branch,
            reason: '动而旬空，眼下悬而未实',
            unlockBranches: ub,
            unlockOnLeaveXun: true,
            unlockAction: `待出旬填实（${ub[0]}）或逢${ub[1]}冲实`,
          });
        }
        if (s1Orig.dayTombMode !== 'none') {
          const ub = [OPPOSITE_BRANCH[calendar.dayBranch], OPPOSITE_BRANCH[raw.original.branch]];
          moverGates.push({
            rule: 'R3_DAY_TOMB_GATE',
            kind: 'day_tomb',
            tombBranch: calendar.dayBranch,
            reason: `入日辰${calendar.dayBranch}墓受困`,
            unlockBranches: ub,
            unlockOnLeaveXun: false,
            unlockAction: `逢${ub[0]}冲墓或${ub[1]}冲爻`,
          });
        }
        if (selfSuspendedGate) {
          moverGates.push(selfSuspendedGate);
        }
        moverStatus = moverGates.length > 0 ? 'suspended' : 'can_act_now';
      }
    }

    const moverGate = composeGateSummary(moverGates);

    return {
      ...raw,
      s1Orig,
      s1Changed,
      s1Hidden,
      hasReturnRescue,
      effectiveTier,
      localTransform,
      isBaseMover,
      moverStatus,
      moverGates,
      moverGate,
    };
  });

  const pairCombines = detectPairCombines(lines);
  const triads = detectTriadBureaus(lines, calendar, pairCombines);

  return {
    calendar,
    hexagramStructure,
    lines,
    shiLine: lines.find((l) => l.isShi) || null,
    yingLine: lines.find((l) => l.isYing) || null,
    pairCombines,
    triads,
    timingContext: null,
  };
}

// Helper: Describe exact 5-element directional relation from actorEl onto refEl (zero ambiguity for LLM Writer)
function describeElementDirection(actorEl, refEl, refLabel, actorLabel) {
  if (!actorEl || !refEl) return '';
  if (GENERATES[actorEl] === refEl) return `${actorLabel}${actorEl}生${refLabel}${refEl}`;
  if (CONTROLS[actorEl] === refEl) return `${actorLabel}${actorEl}克${refLabel}${refEl}`;
  if (GENERATES[refEl] === actorEl) return `五行泄耗${refLabel}之气（乃${refLabel}之${refEl}生本爻之${actorEl}，绝非本爻生扶${refLabel}）`;
  if (CONTROLS[refEl] === actorEl) return `${refLabel}${refEl}克${actorLabel}${actorEl}`;
  return `五行与${refLabel}比和（皆属${actorEl}）`;
}

// Helper: Clean gate/condition text for non-timing prompts so LLM Writer does not mistake branch hints for calendar dates
function sanitizeTimingSpoilerText(text) {
  if (!text) return '';
  return text
    .replace(/，?须同时解除\d+重限制：.*$/u, '（多重限制并存，眼下暂未解封）')
    .replace(/，?(?:须待|待|逢)[^，。；]*?(?:冲开合绊|冲开[^，。；]*合局|冲墓|冲实|填实|合破|冲爻|冲身)[^，。；]*/gu, '（当前挂起未解）')
    .replace(/（待出空填实[^）]*）/gu, '（变爻旬空暂未生效）');
}

// ============================================================================
// STRATUM 4b: Per-Inquiry Goal Proof Subgraph (Anchor + Shi Reception + Mover Ledger)
// ============================================================================
export function evaluateInquirySubgraph(core, inquiry) {
  // inquiry: { id, meaning, relation, anchorLineRef?, targetLineRef?, shape = 'closure', intent? }
  const { lines, calendar, pairCombines, triads, shiLine, hexagramStructure = null, timingContext = null } = core;
  const preferredAnchorRef = timingContext?.fixedTargetLineRef || inquiry.anchorLineRef || inquiry.targetLineRef || null;
  const anchorCandidate = preferredAnchorRef ? lines.find((l) => l.lineRef === preferredAnchorRef) || null : null;

  const targetRel = (inquiry.anchorLineRef || !inquiry.relation || inquiry.relation === '应爻' || inquiry.relation === '世爻') && anchorCandidate
    ? anchorCandidate.original.relation
    : inquiry.relation;

  // Strictly trust upstream semantic shape / intent (zero keyword regex guessing inside adjudication engine)
  const isDispersionOrRiskInquiry = inquiry.shape === 'risk'
    || inquiry.shape === 'dispersion'
    || inquiry.intent === 'avoidance'
    || inquiry.intent === 'dispersion';

  // 1. Locate Target Coordinates (Explicit Anchor > Direct > Hidden + Emerging > Hidden > Emerging)
  const directNodes = lines.filter((l) => l.original.relation === targetRel);
  const hiddenNodes = lines.filter((l) => l.hidden?.relation === targetRel && l.original.relation !== targetRel);
  const emergingNodes = lines.filter((l) => l.isMoving && l.changed?.relation === targetRel && l.original.relation !== targetRel);

  let coordinateMode = 'missing';
  let primaryTargetLine = null;
  let targetElement = '';
  let targetBranch = '';
  let targetTier = LATTICE.WEAK;
  let targetTombInDay = 'none';
  let targetTombBranch = null;
  let flyHiddenProof = null;
  let latentEmergedOnPillar = false;

  if (anchorCandidate && (anchorCandidate.original.relation === targetRel || !inquiry.relation || inquiry.relation === '应爻' || inquiry.relation === '世爻')) {
    coordinateMode = 'direct';
    primaryTargetLine = anchorCandidate;
  } else if (directNodes.length > 0) {
    coordinateMode = 'direct';
    primaryTargetLine = [...directNodes].sort((a, b) => (
      (b.effectiveTier - a.effectiveTier)
      || (Number(b.isMoving || b.s1Orig.isDarkMove) - Number(a.isMoving || a.s1Orig.isDarkMove))
      || (Number(b.isShi || b.isYing) - Number(a.isShi || a.isYing))
      || (b.position - a.position)
    ))[0];
  }

  if (coordinateMode === 'direct' && primaryTargetLine) {
    targetElement = primaryTargetLine.original.element;
    targetBranch = primaryTargetLine.original.branch;
    targetTier = primaryTargetLine.effectiveTier;

    const tombBr = ELEMENT_TOMB[targetElement];
    if (!timingContext) {
      if (tombBr === calendar.dayBranch && targetBranch !== calendar.dayBranch) {
        targetTombInDay = targetTier >= LATTICE.STRONG ? 'tomb_recoverable' : 'tomb_trapped';
        targetTombBranch = calendar.dayBranch;
      }
    } else {
      const origDayBr = timingContext.originalCalendar.dayBranch;
      const candBr = timingContext.branch;
      const wasInOrigDayTomb = tombBr === origDayBr && targetBranch !== origDayBr;
      if (wasInOrigDayTomb) {
        const cleared = candBr === OPPOSITE_BRANCH[origDayBr]
          || candBr === OPPOSITE_BRANCH[targetBranch];
        if (!cleared) {
          targetTombInDay = targetTier >= LATTICE.STRONG ? 'tomb_recoverable' : 'tomb_trapped';
          targetTombBranch = origDayBr;
        }
      } else if (!timingContext.isMonthWindow && tombBr === candBr && targetBranch !== candBr && targetTier <= LATTICE.MODERATE) {
        targetTombInDay = 'tomb_trapped';
        targetTombBranch = candBr;
      }
    }
  } else if (hiddenNodes.length > 0) {
    coordinateMode = emergingNodes.length > 0 ? 'latent_and_emerging' : 'latent';
    primaryTargetLine = (preferredAnchorRef && hiddenNodes.find((l) => l.lineRef === preferredAnchorRef)) || hiddenNodes[0];
    targetElement = primaryTargetLine.hidden.element;
    targetBranch = primaryTargetLine.hidden.branch;
    targetTier = primaryTargetLine.s1Hidden.baseTier;

    const flyEl = primaryTargetLine.original.element;
    const flyBr = primaryTargetLine.original.branch;
    const flyGeneratesHidden = GENERATES[flyEl] === targetElement;
    const flyControlsHidden = CONTROLS[flyEl] === targetElement;
    const flyBrokenOrEmpty = primaryTargetLine.s1Orig.isMonthBreak
      || primaryTargetLine.s1Orig.isDayBreak
      || primaryTargetLine.s1Orig.voidMode !== 'not_void'
      || primaryTargetLine.effectiveTier === LATTICE.WEAK;
    const activeMoverClashesOrControlsFly = lines.some((m) => (
      m.lineRef !== primaryTargetLine.lineRef
      && m.moverStatus === 'can_act_now'
      && (OPPOSITE_BRANCH[m.original.branch] === flyBr
          || CONTROLS[m.original.element] === flyEl)
    ));
    const hiddenDayTriggered = primaryTargetLine.s1Hidden.dayClashMode === 'hidden_day_clash_trigger';

    const canEmerge = Boolean(
      hiddenDayTriggered
      || (targetTier >= LATTICE.STRONG && (flyGeneratesHidden || flyBrokenOrEmpty || activeMoverClashesOrControlsFly)),
    );

    if (timingContext) {
      const candBr = timingContext.branch;
      const candEl = BRANCH_ELEMENTS[candBr];
      latentEmergedOnPillar = Boolean(
        candBr === targetBranch
        || (candBr === OPPOSITE_BRANCH[flyBr] && CONTROLS[candEl] !== targetElement)
        || (candBr === OPPOSITE_BRANCH[targetBranch] && (canEmerge || targetTier >= LATTICE.STRONG)),
      );
    }

    flyHiddenProof = {
      carrierLineRef: primaryTargetLine.lineRef,
      flyGanzhi: primaryTargetLine.original.ganzhi,
      flyRelation: primaryTargetLine.original.relation,
      flyInteraction: flyGeneratesHidden ? '飞生伏' : flyControlsHidden ? '飞克伏' : '飞伏比泄',
      flyBrokenOrEmpty,
      activeMoverClashesOrControlsFly,
      hiddenDayTriggered,
      emergenceStatus: latentEmergedOnPillar ? 'emerged_on_pillar' : (canEmerge ? 'recoverable_latent' : 'suppressed_latent'),
    };
  } else if (emergingNodes.length > 0) {
    coordinateMode = 'emerging';
    primaryTargetLine = (preferredAnchorRef && emergingNodes.find((l) => l.lineRef === preferredAnchorRef)) || emergingNodes[0];
    targetElement = primaryTargetLine.changed.element;
    targetBranch = primaryTargetLine.changed.branch;
    targetTier = primaryTargetLine.s1Changed.baseTier;
  }

  // 2. Collect Directed Candidate Edges onto Target (ONLY from Original Lines + Active Triads!)
  const edges = [];
  const targetIsMovingOrDark = Boolean(
    coordinateMode === 'direct' && primaryTargetLine && (primaryTargetLine.isMoving || primaryTargetLine.s1Orig.isDarkMove),
  );
  const targetLineRef = coordinateMode === 'direct' ? primaryTargetLine?.lineRef : null;

  const sourceEl = GENERATED_BY[targetElement] || '';
  const tabooEl = CONTROLLED_BY[targetElement] || '';

  const findPairBindPartner = (lineRef) => pairCombines.find(
    (p) => (p.lineA === lineRef && p.lineB !== targetLineRef)
        || (p.lineB === lineRef && p.lineA !== targetLineRef),
  );

  const viableMediators = lines.filter((l) => (
    l.lineRef !== targetLineRef
    && l.original.element === sourceEl
    && l.moverStatus === 'can_act_now'
    && !findPairBindPartner(l.lineRef)
    && l.effectiveTier >= LATTICE.MODERATE
    && !l.s1Orig.isDayBreak
    && l.s1Orig.voidMode !== 'weak_void'
  ));

  const brokenMediators = lines.filter((l) => (
    l.lineRef !== targetLineRef
    && l.original.element === sourceEl
    && l.isBaseMover
    && (l.moverStatus !== 'can_act_now' || Boolean(findPairBindPartner(l.lineRef)))
  ));

  for (const actor of lines) {
    if (actor.lineRef === targetLineRef) continue;
    if (!actor.isBaseMover) continue;

    const actorEl = actor.original.element;
    let role = null;
    let op = null;
    if (actorEl === sourceEl) {
      role = 'source';
      op = 'generate';
    } else if (actorEl === tabooEl) {
      role = 'taboo';
      op = 'control';
    } else if (GENERATES[targetElement] === actorEl) {
      role = 'drain';
      op = 'drain_target';
    } else if (CONTROLS[actorEl] === sourceEl) {
      role = 'enemy';
      op = 'control_source';
    }
    if (!role) continue;

    const boundPartner = findPairBindPartner(actor.lineRef);
    const edgeGates = [...(actor.moverGates || [])];

    if (actor.moverStatus !== 'disqualified' && boundPartner && (role === 'taboo' || role === 'source')) {
      const partnerRef = boundPartner.lineA === actor.lineRef ? boundPartner.lineB : boundPartner.lineA;
      edgeGates.push({
        rule: 'R3_PAIR_COMBINE_BIND',
        kind: 'pair_combine_bind',
        partnerLineRef: partnerRef,
        reason: `与${partnerRef}构成${boundPartner.branches}（${role === 'source' ? '贪合忘生' : '贪合忘克'}）`,
        unlockBranches: boundPartner.unlockBranches,
        unlockOnLeaveXun: false,
        unlockAction: boundPartner.unlockAction,
      });
    }

    let status = 'active_now';
    let gate = null;

    if (actor.moverStatus === 'disqualified') {
      status = 'nullified';
      gate = composeGateSummary(edgeGates);
    } else if (edgeGates.length > 0) {
      status = 'suspended';
      gate = composeGateSummary(edgeGates);
    }

    let mediationNote = null;
    if (role === 'taboo' && status === 'active_now') {
      if (viableMediators.length > 0) {
        const med = viableMediators[0];
        status = 'nullified';
        const medGate = {
          rule: 'R4_GREEDY_GENERATION',
          kind: 'mediated',
          reason: `贪生第${med.position}爻原神${med.original.relation}${med.original.ganzhi}而忘克用神（连续相生通关）`,
          mediatorLineRef: med.lineRef,
          unlockBranches: [],
          unlockOnLeaveXun: false,
        };
        edgeGates.push(medGate);
        gate = medGate;
      } else if (brokenMediators.length > 0) {
        const brk = brokenMediators[0];
        const brkPartner = findPairBindPartner(brk.lineRef);
        const brkReason = brk.moverGate?.reason
          || (brkPartner ? `与${brkPartner.lineA === brk.lineRef ? brkPartner.lineB : brkPartner.lineA}构成${brkPartner.branches}受绊` : '自身失力');
        mediationNote = `盘中第${brk.position}爻原神${brk.original.ganzhi}虽动，但因${brkReason}未能接续通关，忌神仍直克用神`;
      }
    }

    const boostedByTaboo = role === 'source'
      && status === 'active_now'
      && actor.effectiveTier >= LATTICE.MODERATE
      && lines.some((t) => (
        t.lineRef !== targetLineRef
        && t.original.element === tabooEl
        && t.moverStatus === 'can_act_now'
        && !findPairBindPartner(t.lineRef)
      ));

    edges.push({
      id: `${actor.lineRef}->${targetLineRef || targetRel}:${op}`,
      actorRef: actor.lineRef,
      actorPosition: actor.position,
      actorGanzhi: actor.original.ganzhi,
      actorRelation: actor.original.relation,
      actorTier: actor.effectiveTier,
      actorMode: actor.isMoving ? '明动' : '暗动',
      targetRef: targetLineRef || `latent:${targetRel}`,
      targetIsMovingOrDark,
      role,
      op,
      status,
      gates: edgeGates,
      gate,
      deferredRisk: actor.localTransform?.deferredRisk || null,
      deferredRiskDetail: actor.localTransform?.deferredRiskDetail || null,
      deferredBoost: actor.localTransform?.deferredBoost || null,
      deferredBoostDetail: actor.localTransform?.deferredBoostDetail || null,
      boostedByTaboo,
      mediationNote,
    });
  }

  for (const triad of triads) {
    if (triad.status === 'pending_one_branch') continue;
    let op = null;
    let role = null;
    if (GENERATES[triad.element] === targetElement || triad.element === targetElement) {
      op = triad.element === targetElement ? 'reinforce' : 'generate';
      role = 'triad_support';
    } else if (CONTROLS[triad.element] === targetElement) {
      op = 'control';
      role = 'triad_taboo';
    }
    if (op) {
      const triadGate = triad.status === 'suspended'
        ? { rule: 'R4_TRIAD_SUSPENDED', kind: 'triad_suspended', reason: '局内动爻暂挂起，待解封成局', unlockBranches: [] }
        : null;
      edges.push({
        id: `TRIAD:${triad.name}->${targetRel}:${op}`,
        actorRef: `TRIAD:${triad.name}`,
        actorGanzhi: triad.name,
        actorRelation: '三合局',
        actorTier: LATTICE.PEAK,
        actorMode: '三合成局',
        targetRef: targetLineRef || targetRel,
        role,
        op,
        status: triad.status,
        gates: triadGate ? [triadGate] : [],
        gate: triadGate,
      });
    }
  }

  // 3. Partition into Independent { proEvidence, counterEvidence, pendingConditions } + Target Gates + Shi Gates
  const proEvidence = [];
  const counterEvidence = [];
  const pendingConditions = [];
  const targetGates = [];
  const shiGates = [];
  let shiReception = null;

  if (coordinateMode === 'direct' && primaryTargetLine) {
    const p = primaryTargetLine;
    const lt = p.localTransform;
    const hasActiveReturnBoost = Boolean((lt?.kind === 'return_generate' || lt?.jinTui === '进神') && lt.changedViableNow && !lt.changedPendingVoid);

    if (p.effectiveTier >= LATTICE.STRONG && p.moverStatus !== 'disqualified') {
      proEvidence.push({
        code: 'TARGET_STRONG',
        lineRef: p.lineRef,
        tier: p.effectiveTier,
        summary: `用神第${p.position}爻${p.original.relation}${p.original.ganzhi}（综合${LATTICE_LABEL[p.effectiveTier]}，月令${p.s1Orig.monthState}）${hasActiveReturnBoost ? (lt.kind === 'return_generate' ? '，且动化' + p.changed.relation + p.changed.ganzhi + '回头生' : '，且动化进神') : ''}`,
      });
    } else if (p.s1Orig.isMonthBreak && p.moverStatus !== 'disqualified' && (hasActiveReturnBoost || p.s1Orig.hasDayMonthBreakRescue)) {
      // 破而有救：如实拆成「当月正值月破失力」反证 + 「动化回头生/得日救不致彻底垮绝」韧性主证
      counterEvidence.push({
        code: 'TARGET_MONTH_BROKEN_NOW',
        lineRef: p.lineRef,
        tier: p.effectiveTier,
        summary: `用神第${p.position}爻${p.original.relation}${p.original.ganzhi}当前正临月破（月${p.s1Orig.monthState}），当下力量受限`,
      });
      proEvidence.push({
        code: 'TARGET_BROKEN_BUT_RESCUED',
        lineRef: p.lineRef,
        tier: p.effectiveTier,
        summary: `用神第${p.position}爻${p.original.ganzhi}虽临月破，幸${hasActiveReturnBoost ? '动化' + p.changed.relation + p.changed.ganzhi + (lt.kind === 'return_generate' ? '回头生' : '化进') : '得日辰生合救应'}（古法「破而有救」），根气未绝`,
      });
    } else {
      counterEvidence.push({
        code: 'TARGET_WEAK_OR_IMPAIRED',
        lineRef: p.lineRef,
        tier: p.effectiveTier,
        summary: `用神第${p.position}爻${p.original.relation}${p.original.ganzhi}（综合${LATTICE_LABEL[p.effectiveTier]}，月令${p.s1Orig.monthState}）${p.s1Orig.isMonthBreak ? '临月破失力' : ''}${p.s1Orig.isDayBreak ? '临日破' : ''}${lt?.kind === 'return_control' && lt.changedViableNow && !lt.changedPendingVoid ? '，且动化' + p.changed.relation + p.changed.ganzhi + '回头克' : ''}${p.moverStatus === 'disqualified' && p.moverGate?.rule === 'R3_DAY_CLASH_CONTROL_SCATTER' ? '，且休囚逢日冲克冲散' : ''}`,
      });
    }

    const hasTargetMonthBreakGate = (p.moverGates || []).some((g) => g.rule === 'R3_MONTH_BREAK_GATE')
      || (!p.isBaseMover && p.s1Orig.isMonthBreak && !p.s1Orig.isDayEqual && !p.s1Orig.isDayCombine && p.effectiveTier >= LATTICE.MODERATE);
    if (hasTargetMonthBreakGate) {
      const ub = [p.original.branch, COMBINE_BRANCH[p.original.branch]];
      const tg = {
        code: 'TARGET_MONTH_BREAK_PENDING',
        rule: 'R3_MONTH_BREAK_GATE',
        kind: 'target_month_break',
        lineRef: p.lineRef,
        unlockBranches: ub,
        unlockOnLeaveXun: false,
        unlockOnLeaveMonth: true,
        reason: '当月临月破未复',
        summary: `用神第${p.position}爻${p.original.ganzhi}当月临月破暂困，待出月、逢${ub[0]}填实或逢${ub[1]}合破方能真正复原`,
      };
      targetGates.push(tg);
      pendingConditions.push(tg);
    }

    if (p.s1Orig.voidMode === 'moving_void_pending' || p.s1Orig.voidMode === 'supported_void_pending') {
      const ub = [p.original.branch, OPPOSITE_BRANCH[p.original.branch]];
      const tg = {
        code: 'TARGET_VOID_PENDING',
        rule: p.s1Orig.voidMode === 'moving_void_pending' ? 'R3_MOVING_VOID_GATE' : 'R1_SUPPORTED_VOID',
        kind: 'target_void',
        lineRef: p.lineRef,
        unlockBranch: p.original.branch,
        unlockBranches: ub,
        unlockOnLeaveXun: true,
        reason: `当前旬空（${p.s1Orig.voidMode === 'moving_void_pending' ? '动空' : '有气旬空'}）`,
        summary: `用神第${p.position}爻${p.original.ganzhi}当前旬空（${p.s1Orig.voidMode === 'moving_void_pending' ? '动空' : '有气旬空'}），待出旬填实或冲实方能坐实`,
      };
      targetGates.push(tg);
      pendingConditions.push(tg);
    } else if (p.s1Orig.voidMode === 'weak_void') {
      counterEvidence.push({
        code: 'TARGET_WEAK_VOID',
        lineRef: p.lineRef,
        tier: LATTICE.WEAK,
        summary: `用神第${p.position}爻${p.original.ganzhi}休囚无气又逢旬空，当前难以承接`,
      });
    }

    if (targetTombInDay !== 'none' && targetTombBranch) {
      const clashTombBr = OPPOSITE_BRANCH[targetTombBranch];
      const tg = {
        code: 'TARGET_IN_DAY_TOMB',
        rule: 'R1_DAY_TOMB',
        kind: 'target_day_tomb',
        lineRef: p.lineRef,
        tombBranch: targetTombBranch,
        unlockBranch: clashTombBr,
        unlockBranches: [clashTombBr, OPPOSITE_BRANCH[p.original.branch]],
        unlockOnLeaveXun: false,
        reason: `入${targetTombBranch}墓受困`,
        summary: `用神第${p.position}爻入日辰${targetTombBranch}墓，须待${clashTombBr}冲墓方解`,
      };
      targetGates.push(tg);
      pendingConditions.push(tg);
    }

    const targetDayCombineGate = (p.moverGates || []).find((g) => g.rule === 'R3_DAY_COMBINE_BIND');
    if (targetDayCombineGate) {
      const tg = {
        code: 'TARGET_COMBINE_BOUND',
        rule: 'R3_DAY_COMBINE_BIND',
        kind: 'target_day_combine',
        lineRef: p.lineRef,
        unlockBranches: targetDayCombineGate.unlockBranches,
        unlockOnLeaveXun: false,
        reason: targetDayCombineGate.reason,
        summary: `用神第${p.position}爻${p.original.ganzhi}${targetDayCombineGate.reason}，${targetDayCombineGate.unlockAction}方能落定`,
      };
      targetGates.push(tg);
      pendingConditions.push(tg);
    }

    const targetPairCombine = p.isMoving && p.moverStatus !== 'disqualified'
      ? pairCombines.find((pc) => pc.lineA === p.lineRef || pc.lineB === p.lineRef)
      : null;
    if (targetPairCombine) {
      const partnerRef = targetPairCombine.lineA === p.lineRef ? targetPairCombine.lineB : targetPairCombine.lineA;
      const tg = {
        code: 'TARGET_PAIR_COMBINE_BOUND',
        rule: 'R3_PAIR_COMBINE_BIND',
        kind: 'target_pair_combine',
        lineRef: p.lineRef,
        unlockBranches: targetPairCombine.unlockBranches,
        unlockOnLeaveXun: false,
        reason: `与${partnerRef}动而构成${targetPairCombine.branches}受绊`,
        summary: `用神第${p.position}爻与${partnerRef}动而构成${targetPairCombine.branches}，${targetPairCombine.unlockAction}方能落定`,
      };
      targetGates.push(tg);
      pendingConditions.push(tg);
    }

    const targetHuaMuGate = (p.moverGates || []).find((g) => g.rule === 'R2_SUSPENDED_HUA_MU');
    if (targetHuaMuGate) {
      const tg = {
        code: 'TARGET_HUA_MU_BOUND',
        rule: 'R2_SUSPENDED_HUA_MU',
        kind: 'target_hua_mu',
        lineRef: p.lineRef,
        unlockBranch: targetHuaMuGate.unlockBranch,
        unlockBranches: targetHuaMuGate.unlockBranches,
        unlockOnLeaveXun: false,
        reason: targetHuaMuGate.reason,
        summary: `用神第${p.position}爻${p.original.ganzhi}${targetHuaMuGate.reason}，待${targetHuaMuGate.unlockAction}方解`,
      };
      targetGates.push(tg);
      pendingConditions.push(tg);
    }

    if (lt?.deferredRisk === 'return_control_on_void_exit' && lt.deferredRiskDetail) {
      pendingConditions.push({
        code: 'TARGET_DEFERRED_RETURN_CONTROL',
        lineRef: p.lineRef,
        unlockBranches: lt.deferredRiskDetail.triggerBranches,
        unlockOnLeaveXun: true,
        summary: `用神第${p.position}爻${lt.deferredRiskDetail.reason}`,
      });
    }
    if (lt?.deferredBoost && lt.deferredBoostDetail) {
      pendingConditions.push({
        code: 'TARGET_DEFERRED_RETURN_BOOST',
        lineRef: p.lineRef,
        unlockBranches: lt.deferredBoostDetail.triggerBranches,
        unlockOnLeaveXun: true,
        summary: `用神第${p.position}爻${lt.deferredBoostDetail.reason}`,
      });
    }
  } else if ((coordinateMode === 'latent' || coordinateMode === 'latent_and_emerging') && !latentEmergedOnPillar) {
    const flyBr = primaryTargetLine.original.branch;
    const tg = {
      code: 'TARGET_LATENT',
      rule: 'R4_FLY_HIDDEN_GATE',
      kind: 'target_latent',
      lineRef: primaryTargetLine.lineRef,
      unlockBranch: targetBranch,
      unlockBranches: [targetBranch, OPPOSITE_BRANCH[flyBr]],
      unlockOnLeaveXun: false,
      reason: `伏藏于第${primaryTargetLine.position}爻${flyHiddenProof.flyGanzhi}之下未显`,
      summary: `用神${targetRel}${primaryTargetLine.hidden.ganzhi}伏藏于第${primaryTargetLine.position}爻${flyHiddenProof.flyRelation}${flyHiddenProof.flyGanzhi}之下（${flyHiddenProof.flyInteraction}，${flyHiddenProof.emergenceStatus === 'recoverable_latent' ? '具备出伏条件' : '当前受飞神压制尚未显露'}）`,
    };
    targetGates.push(tg);
    pendingConditions.push(tg);
  }

  if (coordinateMode === 'emerging' || coordinateMode === 'latent_and_emerging') {
    for (const line of emergingNodes) {
      pendingConditions.push({
        code: 'TARGET_EMERGING',
        lineRef: line.lineRef,
        summary: `第${line.position}爻动化${line.changed.relation}${line.changed.ganzhi}，用神在变化中显现`,
      });
    }
  }

  // 4. Stratum 4c: Shi-Line Reception Capacity, Inquiry-Split Shi-Target Interaction & Shi Timing Gates
  if (shiLine) {
    const s = shiLine;
    const shiEl = s.original.element;
    const shiBr = s.original.branch;

    if (targetLineRef && s.lineRef === targetLineRef) {
      shiReception = {
        mode: 'target_holds_shi',
        shiLineRef: s.lineRef,
        shiTier: s.effectiveTier,
        shiViable: s.effectiveTier >= LATTICE.MODERATE && s.moverStatus !== 'disqualified' && !s.s1Orig.isDayBreak,
        interaction: '用神持世',
        summary: `用神持世（第${s.position}爻${s.original.ganzhi}，${LATTICE_LABEL[s.effectiveTier]}），事权在己`,
      };
      if (s.effectiveTier >= LATTICE.STRONG && s.moverStatus !== 'disqualified') {
        proEvidence.push({
          code: 'TARGET_HOLDS_SHI',
          lineRef: s.lineRef,
          tier: s.effectiveTier,
          summary: `用神${targetRel}持世且旺相有气（第${s.position}爻${s.original.ganzhi}），事体与自身直接合拍`,
        });
      }
    } else {
      const shiSelfCancelled = s.moverStatus === 'disqualified';
      const shiBrokenOrWeakVoid = s.s1Orig.isDayBreak
        || (s.s1Orig.isMonthBreak && !s.s1Orig.hasDayMonthBreakRescue && !s.hasReturnRescue)
        || s.s1Orig.voidMode === 'weak_void';
      const shiRooted = s.effectiveTier >= LATTICE.MODERATE && !shiSelfCancelled && !shiBrokenOrWeakVoid;

      if (!shiSelfCancelled) {
        const hasShiMonthBreakGate = (s.moverGates || []).some((g) => g.rule === 'R3_MONTH_BREAK_GATE')
          || (!s.isBaseMover && s.s1Orig.isMonthBreak && !s.s1Orig.isDayEqual && !s.s1Orig.isDayCombine && s.effectiveTier >= LATTICE.MODERATE);
        if (hasShiMonthBreakGate) {
          const ub = [shiBr, COMBINE_BRANCH[shiBr]];
          const sg = {
            code: 'SHI_MONTH_BREAK_PENDING',
            rule: 'R3_MONTH_BREAK_GATE',
            kind: 'shi_month_break',
            lineRef: s.lineRef,
            unlockBranches: ub,
            unlockOnLeaveXun: false,
            unlockOnLeaveMonth: true,
            reason: '世爻当月临月破未复',
            summary: `世爻第${s.position}爻${s.original.ganzhi}当月临月破受创，待出月、逢${ub[0]}填实或逢${ub[1]}合破方能稳接`,
          };
          shiGates.push(sg);
          pendingConditions.push(sg);
        }

        if (s.s1Orig.voidMode === 'moving_void_pending' || s.s1Orig.voidMode === 'supported_void_pending') {
          const sg = {
            code: 'SHI_VOID_PENDING',
            rule: s.s1Orig.voidMode === 'moving_void_pending' ? 'R3_MOVING_VOID_GATE' : 'R1_SUPPORTED_VOID',
            kind: 'shi_void',
            lineRef: s.lineRef,
            unlockBranch: shiBr,
            unlockBranches: [shiBr, OPPOSITE_BRANCH[shiBr]],
            unlockOnLeaveXun: true,
            reason: `世爻旬空（${s.s1Orig.voidMode === 'moving_void_pending' ? '动空' : '有气旬空'}）`,
            summary: `世爻第${s.position}爻${s.original.ganzhi}当前旬空，人或自身条件尚悬而未实，须待出旬填实（${shiBr}）或逢${OPPOSITE_BRANCH[shiBr]}冲实方能稳接`,
          };
          shiGates.push(sg);
          pendingConditions.push(sg);
        }

        if (s.s1Orig.dayTombMode !== 'none') {
          const origTombBr = timingContext ? timingContext.originalCalendar.dayBranch : calendar.dayBranch;
          const clashTomb = OPPOSITE_BRANCH[origTombBr];
          const sg = {
            code: 'SHI_IN_DAY_TOMB',
            rule: 'R1_DAY_TOMB',
            kind: 'shi_day_tomb',
            lineRef: s.lineRef,
            tombBranch: origTombBr,
            unlockBranch: clashTomb,
            unlockBranches: [clashTomb, OPPOSITE_BRANCH[shiBr]],
            unlockOnLeaveXun: false,
            reason: `世爻入${origTombBr}墓受困`,
            summary: `世爻第${s.position}爻${s.original.ganzhi}入日辰${origTombBr}墓，自身手脚受束，待${clashTomb}冲墓或${OPPOSITE_BRANCH[shiBr]}冲身方能承接`,
          };
          shiGates.push(sg);
          pendingConditions.push(sg);
        }

        const shiDayCombine = (s.moverGates || []).find((g) => g.rule === 'R3_DAY_COMBINE_BIND');
        if (shiDayCombine) {
          const sg = {
            code: 'SHI_COMBINE_BOUND',
            rule: 'R3_DAY_COMBINE_BIND',
            kind: 'shi_day_combine',
            lineRef: s.lineRef,
            unlockBranches: shiDayCombine.unlockBranches,
            unlockOnLeaveXun: false,
            reason: `世爻${shiDayCombine.reason}`,
            summary: `世爻第${s.position}爻${s.original.ganzhi}${shiDayCombine.reason}，自身被外事牵绊，${shiDayCombine.unlockAction}方能腾手成事`,
          };
          shiGates.push(sg);
          pendingConditions.push(sg);
        }

        const shiPair = s.isMoving
          ? pairCombines.find(
            (pc) => (pc.lineA === s.lineRef && pc.lineB !== targetLineRef)
              || (pc.lineB === s.lineRef && pc.lineA !== targetLineRef),
          )
          : null;
        if (shiPair) {
          const partnerRef = shiPair.lineA === s.lineRef ? shiPair.lineB : shiPair.lineA;
          const sg = {
            code: 'SHI_PAIR_COMBINE_BOUND',
            rule: 'R3_PAIR_COMBINE_BIND',
            kind: 'shi_pair_combine',
            lineRef: s.lineRef,
            partnerLineRef: partnerRef,
            unlockBranches: shiPair.unlockBranches,
            unlockOnLeaveXun: false,
            reason: `世爻与${partnerRef}构成${shiPair.branches}受绊`,
            summary: `世爻第${s.position}爻与${partnerRef}动而构成${shiPair.branches}分心受绊，${shiPair.unlockAction}方能专一落定`,
          };
          shiGates.push(sg);
          pendingConditions.push(sg);
        }

        const shiHuaMu = (s.moverGates || []).find((g) => g.rule === 'R2_SUSPENDED_HUA_MU');
        if (shiHuaMu) {
          const sg = {
            code: 'SHI_HUA_MU_BOUND',
            rule: 'R2_SUSPENDED_HUA_MU',
            kind: 'shi_hua_mu',
            lineRef: s.lineRef,
            unlockBranch: shiHuaMu.unlockBranch,
            unlockBranches: shiHuaMu.unlockBranches,
            unlockOnLeaveXun: false,
            reason: `世爻${shiHuaMu.reason}`,
            summary: `世爻第${s.position}爻${s.original.ganzhi}${shiHuaMu.reason}，待${shiHuaMu.unlockAction}方解`,
          };
          shiGates.push(sg);
          pendingConditions.push(sg);
        }

        if (s.localTransform?.deferredRisk === 'return_control_on_void_exit' && s.localTransform.deferredRiskDetail) {
          pendingConditions.push({
            code: 'SHI_DEFERRED_RETURN_CONTROL',
            lineRef: s.lineRef,
            unlockBranches: s.localTransform.deferredRiskDetail.triggerBranches,
            unlockOnLeaveXun: true,
            summary: `世爻第${s.position}爻${s.localTransform.deferredRiskDetail.reason}，届时需防自身状态回落`,
          });
        }
      }

      if (shiSelfCancelled || shiBrokenOrWeakVoid) {
        counterEvidence.push({
          code: 'SHI_IMPAIRED_NO_RECEPTION',
          lineRef: s.lineRef,
          tier: s.effectiveTier,
          summary: `世爻第${s.position}爻${s.original.relation}${s.original.ganzhi}（${LATTICE_LABEL[s.effectiveTier]}）${s.s1Orig.isDayBreak ? '临日破' : s.s1Orig.isMonthBreak ? '临月破' : s.s1Orig.voidMode === 'weak_void' ? '休囚旬空' : '动变自损'}，自身承接根基不足（如筐破难盛）`,
        });
      }

      let interactionLabel = '世用中和';
      if (targetElement && coordinateMode === 'direct' && primaryTargetLine) {
        const p = primaryTargetLine;
        const isClash = OPPOSITE_BRANCH[shiBr] === targetBranch;
        const isCombine = COMBINE_BRANCH[shiBr] === targetBranch;
        const targetGeneratesShi = GENERATES[targetElement] === shiEl;
        const targetControlsShi = CONTROLS[targetElement] === shiEl;
        const shiControlsTarget = CONTROLS[shiEl] === targetElement;

        if (targetGeneratesShi && p.moverStatus !== 'disqualified' && targetTier >= LATTICE.MODERATE) {
          interactionLabel = '用神生世';
          if (shiRooted) {
            proEvidence.push({
              code: 'TARGET_GENERATES_SHI',
              lineRef: p.lineRef,
              tier: targetTier,
              summary: `用神第${p.position}爻${p.original.ganzhi}生助世爻第${s.position}爻${s.original.ganzhi}（事来就我，顺势易成）`,
            });
          }
        } else if (isCombine && p.moverStatus !== 'disqualified' && targetTier >= LATTICE.MODERATE) {
          interactionLabel = '世用相合';
          if (shiRooted) {
            proEvidence.push({
              code: 'TARGET_COMBINES_SHI',
              lineRef: p.lineRef,
              tier: targetTier,
              summary: `用神第${p.position}爻${p.original.ganzhi}与世爻第${s.position}爻${s.original.ganzhi}六合相契，联结紧密`,
            });
          }
        } else if (targetControlsShi) {
          if (targetRel === '妻财' && !inquiry.anchorLineRef) {
            if (shiRooted && p.moverStatus !== 'disqualified' && (targetIsMovingOrDark || targetTier >= LATTICE.STRONG)) {
              interactionLabel = '财来克世（吉）';
              proEvidence.push({
                code: 'WEALTH_APPROACHES_SHI',
                lineRef: p.lineRef,
                tier: targetTier,
                summary: `用神妻财第${p.position}爻${p.original.ganzhi}${isClash ? '冲克' : '克'}世爻第${s.position}爻${s.original.ganzhi}，且世爻有根不破（古法「财来就我」易得之象）`,
              });
            } else if (!shiRooted) {
              interactionLabel = '身弱不胜财';
              counterEvidence.push({
                code: 'SHI_TOO_WEAK_FOR_WEALTH',
                lineRef: s.lineRef,
                tier: s.effectiveTier,
                summary: `妻财第${p.position}爻${p.original.ganzhi}虽来克世，但世爻第${s.position}爻衰弱受损，身弱难胜其财反易受累`,
              });
            }
          } else if (isClash || (targetIsMovingOrDark && p.moverStatus === 'can_act_now')) {
            interactionLabel = isClash ? '用神冲克世爻' : '用神动克世爻';
            counterEvidence.push({
              code: isClash ? 'TARGET_CLASH_CONTROLS_SHI' : 'TARGET_CONTROLS_SHI',
              lineRef: p.lineRef,
              tier: p.effectiveTier,
              summary: `第${p.position}爻${p.original.relation}${p.original.ganzhi}与第${s.position}爻世爻${s.original.ganzhi}${isClash ? '地支相冲且五行克世' : '发动克世'}，外部压力加身，强推反耗自身`,
            });
          }
        } else if (shiControlsTarget) {
          interactionLabel = p.isYing ? '世克应爻' : '世克用神（我去求事）';
        }
      }

      shiReception = {
        mode: shiSelfCancelled || shiBrokenOrWeakVoid ? 'impaired' : (shiGates.length > 0 ? 'gated' : 'ready'),
        shiLineRef: s.lineRef,
        shiGanzhi: s.original.ganzhi,
        shiRelation: s.original.relation,
        shiTier: s.effectiveTier,
        shiViable: shiRooted,
        shiGateCount: shiGates.length,
        interaction: interactionLabel,
        summary: `世爻第${s.position}爻${s.original.relation}${s.original.ganzhi}（${LATTICE_LABEL[s.effectiveTier]}，${interactionLabel}${shiGates.length > 0 ? '，暂挂' + shiGates.length + '重锁' : shiRooted ? '，承接有力' : '，承接乏力'}）`,
      };
    }
  }

  // 5. Cross-line edge evidence onto Target
  const hasActiveSource = edges.some(edge => edge.role === 'source' && edge.status === 'active_now');
  for (const edge of edges) {
    if (edge.role === 'source' || edge.role === 'triad_support') {
      if (edge.status === 'active_now') {
        proEvidence.push({
          code: 'ACTIVE_SOURCE_SUPPORT',
          edgeId: edge.id,
          tier: edge.actorTier,
          summary: `${edge.actorMode}${edge.actorRelation}${edge.actorGanzhi}（${edge.actorPosition ? '第' + edge.actorPosition + '爻，' : ''}${LATTICE_LABEL[edge.actorTier]}）生扶用神${edge.boostedByTaboo ? '（并接纳忌神之力通关）' : ''}`,
        });
        if (edge.deferredRisk === 'return_control_on_void_exit' && edge.deferredRiskDetail) {
          pendingConditions.push({
            code: 'SOURCE_DEFERRED_RETURN_CONTROL',
            edgeId: edge.id,
            unlockBranches: edge.deferredRiskDetail.triggerBranches,
            unlockOnLeaveXun: true,
            summary: `原神第${edge.actorPosition}爻${edge.actorGanzhi}虽眼下生扶用神，但${edge.deferredRiskDetail.reason}，届时生扶易中断`,
          });
        }
      } else if (edge.status === 'suspended') {
        pendingConditions.push({
          code: 'SUSPENDED_SOURCE_SUPPORT',
          edgeId: edge.id,
          gateCount: edge.gates?.length || 1,
          unlockBranches: edge.gate?.unlockBranches || [],
          summary: `原神${edge.actorPosition ? '第' + edge.actorPosition + '爻' : ''}${edge.actorGanzhi}本可生扶用神，但${edge.gate?.reason}，${edge.gate?.unlockAction || '待解封后生效'}`,
        });
      }
    } else if (edge.role === 'taboo' || edge.role === 'triad_taboo') {
      if (edge.status === 'active_now') {
        counterEvidence.push({
          code: 'ACTIVE_TABOO_CONTROL',
          edgeId: edge.id,
          tier: edge.actorTier,
          summary: `忌神${edge.actorPosition ? '第' + edge.actorPosition + '爻' : ''}${edge.actorRelation}${edge.actorGanzhi}（${edge.actorMode}，${LATTICE_LABEL[edge.actorTier]}）直接克制用神${edge.mediationNote ? '（' + edge.mediationNote + '）' : ''}`,
        });
        if (edge.deferredRisk === 'return_control_on_void_exit' && edge.deferredRiskDetail) {
          pendingConditions.push({
            code: 'TABOO_DEFERRED_SELF_CANCEL',
            edgeId: edge.id,
            unlockBranches: edge.deferredRiskDetail.triggerBranches,
            unlockOnLeaveXun: true,
            summary: `忌神第${edge.actorPosition}爻${edge.actorGanzhi}虽眼下克用神，但${edge.deferredRiskDetail.reason}，届时克制自解`,
          });
        }
      } else if (edge.status === 'suspended') {
        proEvidence.push({
          code: 'TABOO_SUSPENDED_BY_GATE',
          edgeId: edge.id,
          tier: edge.actorTier,
          summary: `忌神${edge.actorPosition ? '第' + edge.actorPosition + '爻' : ''}${edge.actorRelation}${edge.actorGanzhi}虽发动克用神，但${edge.gate?.reason}，眼下克制力被绊住`,
        });
        pendingConditions.push({
          code: 'TABOO_UNLOCK_WATCH',
          edgeId: edge.id,
          gateCount: edge.gates?.length || 1,
          unlockBranches: edge.gate?.unlockBranches || [],
          summary: `若后续${edge.gate?.unlockAction || '挂起条件全部解除'}，${edge.actorPosition ? '第' + edge.actorPosition + '爻' : ''}忌神牵制可能重新显现`,
        });
      } else if (edge.status === 'nullified') {
        proEvidence.push({
          code: 'TABOO_NULLIFIED',
          edgeId: edge.id,
          tier: edge.actorTier,
          summary: `忌神${edge.actorPosition ? '第' + edge.actorPosition + '爻' : ''}${edge.actorRelation}${edge.actorGanzhi}虽动，但因${edge.gate?.reason}，不伤用神`,
        });
      }
    } else if (edge.status === 'active_now' && edge.role === 'drain') {
      counterEvidence.push({
        code: 'ACTIVE_TARGET_DRAIN',
        edgeId: edge.id,
        tier: edge.actorTier,
        summary: `第${edge.actorPosition}爻${edge.actorRelation}${edge.actorGanzhi}${edge.actorMode}，用神${targetElement}生此爻${GENERATES[targetElement]}，泄耗用神`,
      });
    } else if (edge.status === 'active_now' && edge.role === 'enemy' && hasActiveSource) {
      counterEvidence.push({
        code: 'ACTIVE_SOURCE_CONTROL',
        edgeId: edge.id,
        tier: edge.actorTier,
        summary: `第${edge.actorPosition}爻${edge.actorRelation}${edge.actorGanzhi}${edge.actorMode}，对原神有克制关系`,
      });
    }
  }

  for (const triad of triads) {
    if (triad.status === 'pending_one_branch' && (GENERATES[triad.element] === targetElement || triad.element === targetElement)) {
      pendingConditions.push({
        code: 'PENDING_TRIAD_SUPPORT',
        triadName: triad.name,
        unlockBranch: triad.missingBranch,
        unlockBranches: [triad.missingBranch],
        summary: `盘中动爻欲合${triad.name}生助用神，虚一待用，待${triad.missingBranch}填实且局内动爻无挂起时成局`,
      });
    } else if (triad.status === 'pending_one_branch' && CONTROLS[triad.element] === targetElement) {
      pendingConditions.push({
        code: 'PENDING_TRIAD_TABOO',
        triadName: triad.name,
        unlockBranch: triad.missingBranch,
        unlockBranches: [triad.missingBranch],
        summary: `注意：盘中动爻欲合${triad.name}克制用神，虚一待用，防${triad.missingBranch}填实成局添阻`,
      });
    }
  }

  // 6. Stratum 4d: Inquiry-Contextual Whole-Hexagram Structural Adjudication (Strictly driven by upstream shape/intent)
  let hexagramContext = null;
  if (hexagramStructure) {
    const hs = hexagramStructure;
    const notes = [];
    const ptn = hs.clashCombinePattern;

    if (isDispersionOrRiskInquiry) {
      if (ptn === 'he_bian_chong' || ptn === 'bian_liu_chong' || ptn === 'chong_bian_chong' || ptn === 'ben_liu_chong') {
        proEvidence.push({
          code: 'HEX_CHONG_DISPELS_WORRY',
          summary: `卦呈${hs.tags[0] || '六冲'}（${hs.originalHexName || '本卦'}${hs.changedHexName ? '变' + hs.changedHexName : ''}），排忧止损问法下逢冲反利速散了结`,
        });
        notes.push('逢冲散忧');
      } else if (ptn === 'chong_bian_he' || ptn === 'bian_liu_he' || ptn === 'he_bian_he' || ptn === 'ben_liu_he') {
        pendingConditions.push({
          code: 'HEX_HE_PROLONGS_ISSUE',
          summary: `卦呈${hs.tags[0] || '六合'}，所问风险或纠纷易缠绵拖延，难在一时速断`,
        });
        notes.push('逢合久缠');
      }
    } else {
      if (ptn === 'he_bian_chong' || ptn === 'bian_liu_chong' || ptn === 'chong_bian_chong') {
        counterEvidence.push({
          code: 'HEX_BIAN_LIU_CHONG',
          summary: `卦象由${hs.originalHexName || '本卦'}变${hs.changedHexName || '六冲'}（${ptn === 'he_bian_chong' ? '六合变六冲，防先合后散' : '终局逢六冲，防中途生变散局'}）`,
        });
        notes.push(ptn === 'he_bian_chong' ? '先合后散' : '变冲防散');
      } else if (ptn === 'chong_bian_he') {
        proEvidence.push({
          code: 'HEX_CHONG_BIAN_HE',
          summary: `卦象由${hs.originalHexName || '六冲'}变${hs.changedHexName || '六合'}（六冲变六合），先历波折冲荡而后终归合好落定`,
        });
        notes.push('先冲后合');
      } else if (ptn === 'ben_liu_chong') {
        if (targetTier >= LATTICE.STRONG) {
          pendingConditions.push({
            code: 'HEX_LIU_CHONG_FAST_PACE',
            summary: `本卦${hs.originalHexName || ''}为六冲卦而用神旺相，节奏宜速战速决，久拖易散`,
          });
        } else {
          counterEvidence.push({
            code: 'HEX_LIU_CHONG_SCATTER',
            summary: `本卦${hs.originalHexName || ''}逢六冲且用神乏力，聚气不足，防事体涣散`,
          });
        }
        notes.push('本卦六冲');
      } else if ((ptn === 'bian_liu_he' || ptn === 'he_bian_he' || ptn === 'ben_liu_he') && targetTier >= LATTICE.MODERATE) {
        proEvidence.push({
          code: 'HEX_LIU_HE_STABILITY',
          summary: `卦逢${ptn === 'bian_liu_he' ? '变六合' : ptn === 'he_bian_he' ? '六合变六合' : '六合'}（${hs.originalHexName || ''}${hs.changedHexName ? '变' + hs.changedHexName : ''}），关系黏性与成事留存度较稳`,
        });
        notes.push('六合稳固');
      }
    }

    if (hs.fanYinMode !== 'none') {
      const fanLabel = hs.fanYinMode.includes('full') ? '整卦反吟' : (hs.fanYinMode.includes('inner') ? '内卦反吟' : '外卦反吟');
      pendingConditions.push({
        code: 'HEX_FAN_YIN',
        summary: `盘现${fanLabel}（${hs.originalHexName || ''}变${hs.changedHexName || ''}），推进过程易反复拉锯、进退往来`,
      });
      notes.push(fanLabel);
    }

    if (hs.fuYinMode !== 'none') {
      const fuLabel = hs.fuYinMode === 'full_fu_yin' ? '内外伏吟' : (hs.fuYinMode === 'inner_fu_yin' ? '内卦伏吟' : '外卦伏吟');
      pendingConditions.push({
        code: 'HEX_FU_YIN',
        summary: `盘现${fuLabel}，眼下进度易凝滞呻吟、欲进难动`,
      });
      notes.push(fuLabel);
    }

    if (hs.soulMode === 'you_hun') notes.push('游魂主变迁观望');
    else if (hs.soulMode === 'gui_hun') notes.push('归魂主收敛守成');

    hexagramContext = {
      ...hs,
      isDispersionOrRiskInquiry,
      contextualNotes: notes,
    };
  }

  // 7. Complete Moving-Line Audit Ledger (eliminates LLM five-element hallucinations & explicitly marks disqualified movers)
  const movingLinesAudit = lines
    .filter((l) => l.isBaseMover)
    .map((m) => {
      const mEl = m.original.element;
      const lt = m.localTransform;
      let changeNote = '';
      if (m.isMoving && m.changed && lt) {
        const chgKindMap = {
          return_generate: lt.changedPendingVoid ? '化回头生但变爻旬空暂未得力' : '动化回头生',
          return_control: lt.changedPendingVoid ? '化回头克但变爻旬空暂未受克' : '动化回头克',
          original_generates_change: '本爻生变爻（泄气）',
          original_controls_change: '本爻克变爻',
          same_element_change: lt.jinTui ? `动化${lt.jinTui}` : '比和之变',
          neutral_change: '动变',
        };
        changeNote = `变${m.changed.relation}${m.changed.ganzhi}（${chgKindMap[lt.kind] || '动变'}）`;
      }

      const pairNotes = pairCombines
        .filter((pc) => pc.lineA === m.lineRef || pc.lineB === m.lineRef)
        .map((pc) => `与${pc.lineA === m.lineRef ? pc.lineB : pc.lineA}构成${pc.branches}牵绊`);

      let statusTag = '【当前生效】';
      if (m.moverStatus === 'disqualified') {
        statusTag = `【第${m.position}爻${m.original.relation}${m.original.ganzhi}：当前失去对外生克作用，${sanitizeTimingSpoilerText(m.moverGate?.reason || '动变失力')}】`;
      } else if (m.moverStatus === 'suspended') {
        statusTag = `【当前对外生克暂缓：${sanitizeTimingSpoilerText(m.moverGate?.reason || '暂未生效')}】`;
      } else if (pairNotes.length > 0 && m.lineRef !== targetLineRef) {
        statusTag = `【动爻合绊：${pairNotes.join('、')}】`;
      }

      // A pair is a structural relation. Its effect depends on this inquiry's edge.
      const targetEdge = edges.find(edge => edge.actorRef === m.lineRef);
      const effectStatus = targetEdge && { active_now: '生效', suspended: '挂起', nullified: '失效' }[targetEdge.status];
      const effectRole = targetEdge && { enemy: '克原神', drain: '泄用神', source: '生用神', taboo: '克用神' }[targetEdge.role];
      const effect = targetEdge?.role === 'enemy' && !hasActiveSource
        ? '无生效的原神可克，不计作当前反证'
        : effectRole ? `${effectRole}（${effectStatus}）` : '';
      const targetLabel = targetLineRef ? `用神${targetLineRef}` : `用神${targetRel}`;
      const relationToTarget = m.lineRef === targetLineRef
        ? '即本问用神自身'
        : (targetElement ? describeElementDirection(mEl, targetElement, targetLabel, `第${m.position}爻`) : '');

      const relationToShi = (shiLine && shiLine.lineRef !== targetLineRef && shiLine.lineRef !== m.lineRef)
        ? describeElementDirection(mEl, shiLine.original.element, `世爻${shiLine.lineRef}`, `第${m.position}爻`)
        : (shiLine && shiLine.lineRef === m.lineRef ? '即世爻自身' : '');

      return {
        lineRef: m.lineRef,
        position: m.position,
        ganzhi: m.original.ganzhi,
        relation: m.original.relation,
        element: mEl,
        mode: m.isMoving ? '明动' : '暗动',
        moverStatus: m.moverStatus,
        tier: m.effectiveTier,
        tierLabel: LATTICE_LABEL[m.effectiveTier],
        isMonthBreak: m.s1Orig.isMonthBreak,
        changeNote,
        pairNotes,
        statusTag,
        relationToTarget,
        relationToShi,
        summary: [
          `第${m.position}爻${m.original.relation}${m.original.ganzhi}（${mEl}，${m.isMoving ? '明动' : '暗动'}，${LATTICE_LABEL[m.effectiveTier]}${m.s1Orig.isMonthBreak ? '·临月破' : ''}）`,
          changeNote,
          statusTag,
          effect ? `作用裁决：${effect}` : '',
          relationToTarget ? `对用神的五行方向：${relationToTarget}` : '',
          relationToShi ? `对世爻的五行方向：${relationToShi}` : '',
        ].filter(Boolean).join('；'),
      };
    });

  return {
    inquiryId: inquiry.id,
    meaning: inquiry.meaning,
    relation: targetRel,
    anchorLineRef: inquiry.anchorLineRef || null,
    shape: inquiry.shape || 'closure',
    ...(inquiry.intent ? { intent: inquiry.intent } : {}),
    coordinateMode,
    coordinateLineRef: primaryTargetLine?.lineRef || null,
    targetLineRef,
    targetElement,
    targetBranch,
    targetTier,
    targetTierLabel: LATTICE_LABEL[targetTier],
    targetGates,
    shiReception,
    shiGates,
    hexagramContext,
    movingLinesAudit,
    latentEmergedOnPillar,
    flyHiddenProof,
    edges,
    proEvidence,
    counterEvidence,
    pendingConditions,
  };
}

// ============================================================================
// STRATUM 5: Stateful Counterfactual Timing Re-evaluator & Effective Delta
// ============================================================================
export function evaluateCounterfactualCore(core, candidatePillar, { directTargetLineRef = null } = {}) {
  const B = candidatePillar?.branch;
  const origCal = core.calendar;
  // Support both kind: 'month' and Worker's granularity: 'month'
  const isMonthWindow = candidatePillar?.kind === 'month'
    || candidatePillar?.granularity === 'month'
    || Boolean(candidatePillar?.leavesOriginalMonth);

  let candXunKong = null;
  if (candidatePillar?.stem && STEMS.includes(candidatePillar.stem) && BRANCHES.includes(B)) {
    candXunKong = computeXunKong(candidatePillar.stem, B);
  } else if (typeof candidatePillar?.xunKong === 'string' && candidatePillar.xunKong.length > 0) {
    candXunKong = candidatePillar.xunKong;
  }

  // Stem-derived XunKong comparison ALWAYS takes priority over legacy leavesOriginalXun: false ("first day of new Xun")
  let leavesXun = false;
  if (candXunKong && origCal.xunKong) {
    leavesXun = candXunKong !== origCal.xunKong;
  } else if (isMonthWindow) {
    leavesXun = true;
  } else if (typeof candidatePillar?.hasLeftOriginalXun === 'boolean') {
    leavesXun = candidatePillar.hasLeftOriginalXun;
  } else if (Boolean(candidatePillar?.leavesOriginalXun)) {
    leavesXun = true;
  }

  const bElement = BRANCH_ELEMENTS[B];

  const cfLines = core.lines.map((origLine) => {
    const b = origLine.original.branch;
    const el = origLine.original.element;
    const s10 = origLine.s1Orig;

    const monthBranch = isMonthWindow ? B : origCal.monthBranch;
    const monthElement = BRANCH_ELEMENTS[monthBranch];
    const monthState = isMonthWindow ? getSeasonState(monthElement, el) : s10.monthState;
    const isSeasonStrong = monthState === '旺' || monthState === '相';
    const isMonthBreak = isMonthWindow
      ? (b === OPPOSITE_BRANCH[B])
      : (s10.isMonthBreak && B !== b && B !== COMBINE_BRANCH[b]);

    const isPillarEqual = B === b;
    const isPillarClash = B === OPPOSITE_BRANCH[b];
    const isPillarCombine = B === COMBINE_BRANCH[b];
    const pillarGenerates = GENERATES[bElement] === el;
    const pillarSame = bElement === el;
    const pillarControls = CONTROLS[bElement] === el;
    const pillarSupport = !isPillarClash && (isPillarEqual || pillarGenerates || pillarSame);
    const hasDayMonthBreakRescue = Boolean(s10.hasDayMonthBreakRescue || pillarSupport || isPillarCombine);

    // 1. Void transition from original XunKong
    let cfVoidMode = s10.voidMode;
    if (s10.voidMode === 'moving_void_pending' || s10.voidMode === 'supported_void_pending') {
      if (leavesXun || isPillarEqual || isPillarClash) {
        cfVoidMode = 'not_void';
      }
    } else if (s10.voidMode === 'weak_void') {
      if (isPillarEqual) {
        cfVoidMode = 'not_void';
      } else if (leavesXun && !isPillarClash) {
        cfVoidMode = 'not_void';
      }
    }

    // 2. Clash / DarkMove / DayBreak transition on candidate pillar
    let cfIsDayBreak = s10.isDayBreak ? !(isPillarEqual || isPillarCombine) : false;
    let cfIsDarkMove = s10.isDarkMove;
    let cfClashedBrokenMover = false;

    if (isPillarClash) {
      if (!origLine.isMoving && !s10.isDarkMove) {
        if (s10.voidMode === 'supported_void_pending') {
          cfIsDayBreak = false;
        } else if (isSeasonStrong && !isMonthBreak) {
          cfIsDarkMove = true;
          cfIsDayBreak = false;
        } else {
          cfIsDayBreak = true;
        }
      } else if (origLine.isMoving) {
        const wasUnlockingCombineOrVoid = (origLine.moverGates || []).some(
          (g) => (g.rule === 'R3_DAY_COMBINE_BIND' || g.rule === 'R3_MOVING_VOID_GATE') && (g.unlockBranches || []).includes(B),
        ) || core.pairCombines.some(
          (pc) => (pc.lineA === origLine.lineRef || pc.lineB === origLine.lineRef) && pc.unlockBranches.includes(B),
        );
        if (!isSeasonStrong && pillarControls && origLine.effectiveTier === LATTICE.WEAK && !origLine.hasReturnRescue && !wasUnlockingCombineOrVoid) {
          cfClashedBrokenMover = true;
        }
      }
    }

    // 3. Base tier transition
    let cfBaseTier = s10.baseTier;
    if (cfIsDayBreak) {
      cfBaseTier = LATTICE.WEAK;
    } else if (isMonthBreak && !hasDayMonthBreakRescue) {
      cfBaseTier = LATTICE.WEAK;
    } else if (s10.isMonthBreak && !isMonthBreak) {
      // Exited month-break via new month, B === b (fill), or B === COMBINE_BRANCH[b] (combine)
      if (isPillarEqual) cfBaseTier = isSeasonStrong ? LATTICE.PEAK : LATTICE.STRONG;
      else if (isSeasonStrong) cfBaseTier = LATTICE.STRONG;
      else cfBaseTier = Math.max(s10.baseTier, LATTICE.MODERATE);
    } else if (isPillarEqual) {
      cfBaseTier = isSeasonStrong ? LATTICE.PEAK : Math.max(s10.baseTier, LATTICE.STRONG);
    } else if (pillarSupport && s10.voidMode !== 'weak_void') {
      cfBaseTier = isSeasonStrong ? Math.max(s10.baseTier, LATTICE.PEAK) : Math.max(s10.baseTier, LATTICE.STRONG);
    } else if (isMonthWindow) {
      if (isSeasonStrong) cfBaseTier = LATTICE.STRONG;
      else if (monthState === '死') cfBaseTier = LATTICE.WEAK;
      else cfBaseTier = LATTICE.MODERATE;
    }

    // 4. Day-Tomb persistence (strictly clash-tomb or clash-line)
    let cfDayTombMode = s10.dayTombMode;
    if (s10.dayTombMode !== 'none') {
      const tombCleared = B === OPPOSITE_BRANCH[origCal.dayBranch] || isPillarClash;
      if (tombCleared) cfDayTombMode = 'none';
    }

    // 5. Stratum 2 local transformation & deferred void return-control / return-boost activation
    let cfEffectiveTier = cfBaseTier;
    let cfSelfCancelled = null;
    let cfLocalTransform = origLine.localTransform ? { ...origLine.localTransform } : null;

    if (origLine.isMoving && origLine.changed && cfLocalTransform) {
      const chgBr = origLine.changed.branch;
      const chgPendingVoid0 = Boolean(cfLocalTransform.changedPendingVoid);
      const chgVoidCleared = chgPendingVoid0 && Boolean(leavesXun || B === chgBr || B === OPPOSITE_BRANCH[chgBr]);
      const chgSeasonStrong = Boolean(origLine.s1Changed?.isSeasonStrong);
      const chgBrokenOnPillar = (B === OPPOSITE_BRANCH[chgBr]) && !chgSeasonStrong && !chgPendingVoid0;

      const cfChangedPendingVoid = chgPendingVoid0 && !chgVoidCleared;
      const chgBrokenRelieved = Boolean(origLine.s1Changed)
        && (!origLine.s1Changed.isDayBreak || B === chgBr || B === COMBINE_BRANCH[chgBr])
        && (!(origLine.s1Changed.isMonthBreak && !origLine.s1Changed.hasDayMonthBreakRescue) || isMonthWindow || B === chgBr || B === COMBINE_BRANCH[chgBr])
        && origLine.s1Changed.voidMode !== 'weak_void';
      const cfChangedViable = (cfLocalTransform.changedViableNow || chgBrokenRelieved) && !chgBrokenOnPillar;

      cfLocalTransform.changedPendingVoid = cfChangedPendingVoid;
      cfLocalTransform.changedViableNow = cfChangedViable;

      if ((cfLocalTransform.kind === 'return_generate' || cfLocalTransform.jinTui === '进神') && cfChangedViable && !cfChangedPendingVoid && !cfIsDayBreak) {
        cfEffectiveTier = Math.min(LATTICE.PEAK, cfEffectiveTier + 1);
        cfLocalTransform.deferredBoost = null;
      } else if (cfLocalTransform.kind === 'return_control') {
        if (cfChangedViable && !cfChangedPendingVoid) {
          cfSelfCancelled = 'R2_SELF_CANCEL_RETURN_CONTROL';
          cfEffectiveTier = LATTICE.WEAK;
          cfLocalTransform.deferredRisk = null;
        }
      } else if (cfLocalTransform.jinTui === '退神') {
        cfEffectiveTier = Math.max(LATTICE.WEAK, cfEffectiveTier - 1);
      }
    }

    // Preserve Month-Break strength cap while line remains month-broken and not day-filled
    if (isMonthBreak && !isPillarEqual) {
      cfEffectiveTier = Math.min(LATTICE.MODERATE, cfEffectiveTier);
    }

    // 6. Stratum 3 Multi-Gate Persistence + New Pillar Gate Check
    const cfIsBaseMover = Boolean(origLine.isMoving || cfIsDarkMove);
    let cfMoverStatus = 'static_passive';
    const cfMoverGates = [];

    if (cfIsBaseMover) {
      if (origLine.moverStatus === 'disqualified') {
        cfMoverStatus = 'disqualified';
        cfMoverGates.push(...(origLine.moverGates || []));
        cfEffectiveTier = LATTICE.WEAK;
      } else if (cfSelfCancelled) {
        cfMoverStatus = 'disqualified';
        cfMoverGates.push({
          rule: cfSelfCancelled,
          kind: 'disqualified',
          reason: `所化变爻${origLine.changed?.ganzhi || ''}出空/填实触发回头克，失去对外生克权`,
          unlockBranches: [],
          unlockOnLeaveXun: false,
        });
      } else if (cfClashedBrokenMover) {
        cfMoverStatus = 'disqualified';
        cfEffectiveTier = LATTICE.WEAK;
        cfMoverGates.push({
          rule: 'R5_CANDIDATE_CLASH_BROKEN',
          kind: 'disqualified',
          reason: `休囚无根逢${B}冲克击散`,
          unlockBranches: [],
          unlockOnLeaveXun: false,
        });
      } else {
        for (const g of origLine.moverGates || []) {
          let cleared = false;
          if (g.rule === 'R3_MONTH_BREAK_GATE') {
            cleared = Boolean((isMonthWindow && B !== origCal.monthBranch) || (g.unlockBranches || []).includes(B));
          } else if (g.rule === 'R3_DAY_COMBINE_BIND') {
            cleared = (g.unlockBranches || []).includes(B);
          } else if (g.rule === 'R3_MOVING_VOID_GATE') {
            cleared = Boolean(leavesXun || (g.unlockBranches || []).includes(B));
          } else if (g.rule === 'R3_DAY_TOMB_GATE') {
            cleared = (g.unlockBranches || []).includes(B);
          } else if (g.rule === 'R2_SUSPENDED_HUA_MU') {
            cleared = (g.unlockBranches || []).includes(B);
          }
          if (!cleared) {
            cfMoverGates.push(g);
          }
        }

        if (origLine.lineRef !== directTargetLineRef && origLine.isMoving) {
          const alreadyHasDayCombine = cfMoverGates.some((g) => g.rule === 'R3_DAY_COMBINE_BIND');
          if (!alreadyHasDayCombine && isPillarCombine && B !== origCal.dayBranch) {
            const ub = [OPPOSITE_BRANCH[b], OPPOSITE_BRANCH[B]];
            cfMoverGates.push({
              rule: 'R5_CANDIDATE_COMBINE_BIND',
              kind: 'candidate_combine_bind',
              boundWithBranch: B,
              reason: `在${B}期逢合受绊（贪合忘生克）`,
              unlockBranches: ub,
              unlockOnLeaveXun: false,
              unlockAction: `待${ub[0]}或${ub[1]}冲开`,
            });
          }
          const alreadyHasDayTomb = cfMoverGates.some((g) => g.rule === 'R3_DAY_TOMB_GATE');
          if (!isMonthWindow && !alreadyHasDayTomb && ELEMENT_TOMB[el] === B && b !== B && B !== origCal.dayBranch && cfEffectiveTier <= LATTICE.MODERATE) {
            const ub = [OPPOSITE_BRANCH[B], OPPOSITE_BRANCH[b]];
            cfMoverGates.push({
              rule: 'R5_CANDIDATE_TOMB_GATE',
              kind: 'candidate_day_tomb',
              tombBranch: B,
              reason: `在${B}期入墓受困`,
              unlockBranches: ub,
              unlockOnLeaveXun: false,
              unlockAction: `待${ub[0]}冲墓`,
            });
          }
        }

        cfMoverStatus = cfMoverGates.length > 0 ? 'suspended' : 'can_act_now';
      }
    }

    const cfS1Orig = {
      ...s10,
      monthState,
      isSeasonStrong,
      isMonthBreak,
      hasDayMonthBreakRescue,
      isDayClash: isPillarClash,
      isDayCombine: isPillarCombine || cfMoverGates.some((g) => g.rule === 'R3_DAY_COMBINE_BIND'),
      isDayEqual: isPillarEqual,
      isDarkMove: cfIsDarkMove,
      isDayBreak: cfIsDayBreak,
      isEmpty: cfVoidMode !== 'not_void' && cfVoidMode !== 'void_clashed_open',
      voidMode: cfVoidMode,
      dayTombMode: cfDayTombMode,
      baseTier: cfBaseTier,
      effectiveTier: cfEffectiveTier,
    };

    return {
      ...origLine,
      s1Orig: cfS1Orig,
      effectiveTier: cfEffectiveTier,
      localTransform: cfLocalTransform,
      isBaseMover: cfIsBaseMover,
      moverStatus: cfMoverStatus,
      moverGates: cfMoverGates,
      moverGate: composeGateSummary(cfMoverGates),
    };
  });

  const clearedPairKeys = new Set(
    core.pairCombines.filter((pc) => pc.unlockBranches.includes(B)).map((pc) => pc.key),
  );
  const cfPairCombines = detectPairCombines(cfLines, clearedPairKeys);

  const cfCalendar = {
    monthBranch: isMonthWindow ? B : origCal.monthBranch,
    dayStem: candidatePillar?.stem || origCal.dayStem,
    dayBranch: isMonthWindow ? origCal.dayBranch : B,
    xunKong: candXunKong ?? (leavesXun ? '' : origCal.xunKong),
  };
  const cfTriads = detectTriadBureaus(cfLines, cfCalendar, cfPairCombines, B);

  return {
    calendar: cfCalendar,
    hexagramStructure: core.hexagramStructure || null,
    lines: cfLines,
    shiLine: cfLines.find((l) => l.isShi) || null,
    yingLine: cfLines.find((l) => l.isYing) || null,
    pairCombines: cfPairCombines,
    triads: cfTriads,
    timingContext: {
      isCounterfactual: true,
      originalCalendar: origCal,
      candidatePillar,
      branch: B,
      leavesOriginalXun: leavesXun,
      isMonthWindow,
      fixedTargetLineRef: directTargetLineRef,
    },
  };
}

export function evaluateTimingWindowDelta(core, subgraph, candidatePillar) {
  const branch = candidatePillar?.branch || '';
  if (!branch || !BRANCHES.includes(branch)) {
    return {
      windowLabel: candidatePillar?.label || '',
      branch,
      substantiveChange: false,
      netDirection: 'none',
      changes: [],
      partialUnlocks: [],
      effectiveEdgeTransitions: [],
    };
  }

  const directTargetLineRef = subgraph.coordinateMode === 'direct' ? subgraph.targetLineRef : null;
  const cfCore = evaluateCounterfactualCore(core, candidatePillar, { directTargetLineRef });
  const afterSubgraph = evaluateInquirySubgraph(cfCore, {
    id: subgraph.inquiryId,
    meaning: subgraph.meaning,
    relation: subgraph.relation,
    anchorLineRef: subgraph.anchorLineRef,
    shape: subgraph.shape || 'closure',
    intent: subgraph.intent,
  });

  const changes = [];
  const partialUnlocks = [];
  const effectiveEdgeTransitions = [];
  let favorableCount = 0;
  let adverseCount = 0;

  // 1. Diff Effective Cross-Line & Triad Edges (Before vs After)
  const beforeEdgeMap = new Map(subgraph.edges.map((e) => [e.id, e]));
  const afterEdgeMap = new Map(afterSubgraph.edges.map((e) => [e.id, e]));
  const allEdgeIds = new Set([...beforeEdgeMap.keys(), ...afterEdgeMap.keys()]);

  for (const edgeId of allEdgeIds) {
    const bEdge = beforeEdgeMap.get(edgeId) || null;
    const aEdge = afterEdgeMap.get(edgeId) || null;
    const role = aEdge?.role || bEdge?.role;
    if (role !== 'source' && role !== 'triad_support' && role !== 'taboo' && role !== 'triad_taboo') {
      continue;
    }

    const wasActive = bEdge?.status === 'active_now';
    const isActive = aEdge?.status === 'active_now';

    if (!wasActive && isActive) {
      if (role === 'source' || role === 'triad_support') {
        favorableCount += 1;
        const msg = role === 'triad_support'
          ? `${aEdge.actorGanzhi}在${branch}期补齐并解除挂起，正式成局生扶用神`
          : `原神第${aEdge.actorPosition}爻${aEdge.actorGanzhi}生扶边（${edgeId}）在${branch}期解除全部挂起条件，转为实质生助用神${aEdge.boostedByTaboo ? '（并接续忌神通关）' : ''}`;
        changes.push(msg);
        effectiveEdgeTransitions.push({ edgeId, role, from: bEdge?.status || 'pending_one_branch', to: 'active_now', impact: 'favorable' });
      } else {
        adverseCount += 1;
        const msg = role === 'triad_taboo'
          ? `注意：${aEdge.actorGanzhi}在${branch}期成局克制用神，阻力显现`
          : `注意：忌神第${aEdge.actorPosition}爻${aEdge.actorGanzhi}克制边（${edgeId}）在${branch}期解除挂起（或失去原神通关），阻力实质回潮`;
        changes.push(msg);
        effectiveEdgeTransitions.push({ edgeId, role, from: bEdge?.status || 'pending_one_branch', to: 'active_now', impact: 'adverse' });
      }
    } else if (wasActive && !isActive) {
      const stopReason = aEdge?.gate?.reason || '失去作用条件';
      if (role === 'source' || role === 'triad_support') {
        adverseCount += 1;
        changes.push(`注意：原神${bEdge.actorPosition ? '第' + bEdge.actorPosition + '爻' : ''}${bEdge.actorGanzhi}生扶边（${edgeId}）在${branch}期因${stopReason}而中断`);
        effectiveEdgeTransitions.push({ edgeId, role, from: 'active_now', to: aEdge?.status || 'absent', impact: 'adverse' });
      } else {
        favorableCount += 1;
        changes.push(`忌神${bEdge.actorPosition ? '第' + bEdge.actorPosition + '爻' : ''}${bEdge.actorGanzhi}克制边（${edgeId}）在${branch}期因${stopReason}而解除克伤`);
        effectiveEdgeTransitions.push({ edgeId, role, from: 'active_now', to: aEdge?.status || 'absent', impact: 'favorable' });
      }
    } else if (bEdge?.status === 'suspended' && aEdge?.status === 'suspended') {
      const bRules = (bEdge.gates || []).map((g) => g.rule);
      const aRules = new Set((aEdge.gates || []).map((g) => g.rule));
      const clearedGates = (bEdge.gates || []).filter((g) => !aRules.has(g.rule));
      if (clearedGates.length > 0 && bRules.length > 0) {
        const actorLabel = `${bEdge.role === 'source' ? '原神' : '忌神'}第${bEdge.actorPosition}爻${bEdge.actorGanzhi}`;
        partialUnlocks.push(
          `${actorLabel}在${branch}期虽解除[${clearedGates.map((g) => g.reason).join('、')}]，但仍受[${aEdge.gate?.reason}]限制，尚未恢复实际生克作用`,
        );
      }
    }
  }

  // 2. Diff Target Node's Own Locks, Deferred Boost/Risk, Latent Emergence, and Impairment
  const bTargetGates = subgraph.targetGates || [];
  const aTargetGates = afterSubgraph.targetGates || [];
  const beforeOrigTarget = directTargetLineRef ? core.lines.find((l) => l.lineRef === directTargetLineRef) : null;
  const afterCfTarget = directTargetLineRef ? cfCore.lines.find((l) => l.lineRef === directTargetLineRef) : null;

  const beforeTargetSelfCancelled = beforeOrigTarget?.moverStatus === 'disqualified'
    && (beforeOrigTarget.moverGates || []).some((g) => g.rule === 'R2_SELF_CANCEL_RETURN_CONTROL');
  const afterTargetSelfCancelled = afterCfTarget?.moverStatus === 'disqualified'
    && (afterCfTarget.moverGates || []).some((g) => g.rule === 'R2_SELF_CANCEL_RETURN_CONTROL');

  const beforeTargetBroken = Boolean(beforeOrigTarget?.s1Orig.isDayBreak);
  const afterTargetBroken = Boolean(afterCfTarget?.s1Orig.isDayBreak)
    || Boolean(afterCfTarget?.moverGates?.some((g) => g.rule === 'R5_CANDIDATE_CLASH_BROKEN'));

  if (!beforeTargetSelfCancelled && afterTargetSelfCancelled) {
    adverseCount += 1;
    changes.push(`注意：用神${directTargetLineRef}所化变爻${beforeOrigTarget?.changed?.ganzhi || ''}在${branch}期出空/填实触发回头克，用神受制转衰`);
  } else if (!beforeTargetBroken && afterTargetBroken) {
    adverseCount += 1;
    changes.push(`注意：用神${directTargetLineRef}在${branch}期逢冲破损，承接力受挫`);
  }

  // 3. Diff Shi-Line Reception Locks & Deferred Self-Cancel (when Shi != Target)
  const bShiGates = subgraph.shiGates || [];
  const aShiGates = afterSubgraph.shiGates || [];
  const beforeShi = core.shiLine;
  const afterShi = cfCore.shiLine;
  const isDistinctShi = Boolean(beforeShi && (!directTargetLineRef || beforeShi.lineRef !== directTargetLineRef));

  let afterShiImpaired = false;
  if (isDistinctShi && beforeShi && afterShi) {
    const bShiCancelled = beforeShi.moverStatus === 'disqualified'
      && (beforeShi.moverGates || []).some((g) => g.rule === 'R2_SELF_CANCEL_RETURN_CONTROL');
    const aShiCancelled = afterShi.moverStatus === 'disqualified'
      && (afterShi.moverGates || []).some((g) => g.rule === 'R2_SELF_CANCEL_RETURN_CONTROL');
    const bShiBroken = Boolean(beforeShi.s1Orig.isDayBreak);
    const aShiBroken = Boolean(afterShi.s1Orig.isDayBreak)
      || Boolean(afterShi.moverGates?.some((g) => g.rule === 'R5_CANDIDATE_CLASH_BROKEN'));

    afterShiImpaired = Boolean(afterShi.moverStatus === 'disqualified' || aShiBroken);

    if (!bShiCancelled && aShiCancelled) {
      adverseCount += 1;
      changes.push(`注意：世爻${beforeShi.lineRef}所化变爻${beforeShi.changed?.ganzhi || ''}在${branch}期出空/填实触发回头克，自身承接力受创`);
    } else if (!bShiBroken && aShiBroken) {
      adverseCount += 1;
      changes.push(`注意：世爻${beforeShi.lineRef}在${branch}期逢冲破损，自身承接力下降`);
    }

    if (bShiGates.length > 0) {
      const aShiCodes = new Set(aShiGates.map((g) => g.code));
      const clearedShiGates = bShiGates.filter((g) => !aShiCodes.has(g.code));
      if (aShiGates.length === 0 && !afterShiImpaired) {
        if (aTargetGates.length === 0 && !afterTargetSelfCancelled && !afterTargetBroken && subgraph.coordinateMode !== 'missing') {
          favorableCount += 1;
          changes.push(`世爻${beforeShi.lineRef}在${branch}期解除[${bShiGates.map((g) => g.reason).join('、')}]全部挂起束缚，自身具备稳接落袋条件`);
        } else {
          partialUnlocks.push(
            `世爻${beforeShi.lineRef}在${branch}期虽解除[${bShiGates.map((g) => g.reason).join('、')}]，但用神仍受挂起或损伤限制，尚待用神同步到位`,
          );
        }
      } else if (clearedShiGates.length > 0 && aShiGates.length > 0) {
        partialUnlocks.push(
          `世爻${beforeShi.lineRef}在${branch}期虽解除[${clearedShiGates.map((g) => g.reason).join('、')}]，但仍受[${aShiGates.map((g) => g.reason).join('、')}]限制，自身尚未彻底脱困`,
        );
      }
    }
  }

  // 4. Target Lock Clearance, Deferred Boost Activation & Unlocked Target Direct Arrival/Combine
  // Strict Gate: If distinct Shi still has unresolved suspension gates (aShiGates.length > 0), Target-only unlock is partialUnlocks, NOT landing!
  const shiBlocksLanding = Boolean(isDistinctShi && (aShiGates.length > 0 || afterShiImpaired));

  const targetDeferredBoostActivated = Boolean(
    beforeOrigTarget?.localTransform?.deferredBoost
    && !afterCfTarget?.localTransform?.deferredBoost
    && afterCfTarget?.localTransform?.changedViableNow
    && !afterTargetSelfCancelled
    && !afterTargetBroken,
  );

  if (bTargetGates.length > 0) {
    const aCodes = new Set(aTargetGates.map((g) => g.code));
    const clearedTargetGates = bTargetGates.filter((g) => !aCodes.has(g.code));

    if (aTargetGates.length === 0 && !afterTargetSelfCancelled && !afterTargetBroken) {
      if (shiBlocksLanding) {
        const shiBlockReason = aShiGates.length > 0
          ? aShiGates.map((g) => g.reason).join('、')
          : '世爻破损受制';
        partialUnlocks.push(
          `用神${directTargetLineRef || subgraph.relation}在${branch}期虽解除[${bTargetGates.map((g) => g.reason).join('、')}]，但世爻${beforeShi.lineRef}仍受[${shiBlockReason}]牵制，尚属局部松动、未达最终落袋条件`,
        );
      } else {
        favorableCount += 1;
        if (subgraph.coordinateMode === 'latent' || subgraph.coordinateMode === 'latent_and_emerging') {
          changes.push(`伏藏用神${subgraph.relation}${subgraph.targetBranch}在${branch}期${branch === subgraph.targetBranch ? '临值当令' : '冲破飞神压制'}而实质显现出伏`);
        } else {
          changes.push(`用神${directTargetLineRef}在${branch}期解除[${bTargetGates.map((g) => g.reason).join('、')}]全部挂起束缚，得以坐实落地`);
        }
      }
    } else if (clearedTargetGates.length > 0 && aTargetGates.length > 0) {
      partialUnlocks.push(
        `用神${subgraph.targetLineRef || subgraph.relation}在${branch}期虽解除[${clearedTargetGates.map((g) => g.reason).join('、')}]，但仍受[${aTargetGates.map((g) => g.reason).join('、')}]限制，尚未彻底脱困`,
      );
    }
  } else if (targetDeferredBoostActivated && aTargetGates.length === 0) {
    if (shiBlocksLanding) {
      partialUnlocks.push(
        `用神${directTargetLineRef}所化变爻虽在${branch}期出空助起用神，但世爻${beforeShi.lineRef}仍有未解束缚，尚待世爻解困`,
      );
    } else {
      favorableCount += 1;
      changes.push(
        `用神${directTargetLineRef}所化变爻${beforeOrigTarget.changed?.ganzhi || ''}在${branch}期出空填实，${beforeOrigTarget.localTransform.kind === 'return_generate' ? '回头生' : '化进神'}正式得力`,
      );
    }
  } else if (
    aTargetGates.length === 0
    && !shiBlocksLanding
    && !afterTargetSelfCancelled
    && !afterTargetBroken
    && subgraph.coordinateMode === 'direct'
    && subgraph.targetBranch
  ) {
    if (!changes.length) {
      if (branch === subgraph.targetBranch) {
        favorableCount += 1;
        changes.push(`用神${subgraph.targetLineRef || subgraph.relation}与世爻均无挂起阻碍，逢${branch}临值当令`);
      } else if (branch === COMBINE_BRANCH[subgraph.targetBranch] && beforeOrigTarget?.isMoving) {
        favorableCount += 1;
        changes.push(`发动且无挂起阻碍之用神${subgraph.targetLineRef}逢${branch}合住落地（动逢合而应）`);
      }
    }
  } else if (bTargetGates.length === 0 && aTargetGates.length > 0) {
    adverseCount += 1;
    changes.push(`注意：用神${subgraph.targetLineRef || subgraph.relation}在${branch}期新添[${aTargetGates.map((g) => g.reason).join('、')}]束缚`);
  }

  let netDirection = 'none';
  if (favorableCount > 0 && adverseCount === 0) netDirection = 'favorable';
  else if (adverseCount > 0 && favorableCount === 0) netDirection = 'adverse';
  else if (favorableCount > 0 && adverseCount > 0) netDirection = 'mixed';

  return {
    windowLabel: candidatePillar.label,
    branch,
    leavesOriginalXun: cfCore.timingContext.leavesOriginalXun,
    substantiveChange: changes.length > 0,
    netDirection,
    changes,
    partialUnlocks,
    effectiveEdgeTransitions,
  };
}
