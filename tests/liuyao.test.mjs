import assert from 'node:assert/strict';
import {
  KING_WEN_64,
  LATTICE,
  buildLiuyaoPlate,
  castAndEvaluate,
  evaluateCounterfactualCore,
  evaluateInquirySubgraph,
  evaluatePlateCore,
  evaluateTimingWindowDelta,
} from '../packages/liuyao-engine/index.mjs';

let plateCount = 0;
let liuChongCount = 0;
let liuHeCount = 0;
let youHunCount = 0;
let guiHunCount = 0;
let returnGenerateCount = 0;
let returnControlCount = 0;
let darkMoveCount = 0;

// Sweep all 64 hexagrams x 64 moving-line masks = 4,096 distinct hexagram transitions
for (let hIdx = 0; hIdx < KING_WEN_64.length; hIdx += 1) {
  const [bits, number, name] = KING_WEN_64[hIdx];
  const baseBits = bits.split('');

  for (let movingMask = 0; movingMask < 64; movingMask += 1) {
    const lines = baseBits.map((bit, pos) => {
      const moving = (movingMask & (1 << pos)) !== 0;
      return bit === '1' ? (moving ? 9 : 7) : (moving ? 6 : 8);
    });

    const plate = buildLiuyaoPlate({ lines, datetime: '2026-07-11T12:00' });
    assert.equal(plate.hexagram.number, number);
    assert.equal(plate.hexagram.name, name);
    assert.equal(plate.lines.length, 6);

    const core = evaluatePlateCore(plate.dslPlate, plate.dslCalendar);
    assert.equal(core.lines.length, 6);

    // Formal Invariants I1–I6 verification on every single plate
    for (const line of core.lines) {
      assert.ok(
        Number.isInteger(line.effectiveTier) && line.effectiveTier >= LATTICE.WEAK && line.effectiveTier <= LATTICE.PEAK,
        `${name}/${movingMask} discrete strength lattice out of bounds`,
      );
      // I2: DayBreak and DarkMove are mutually exclusive
      assert.ok(!(line.s1Orig.isDayBreak && line.s1Orig.isDarkMove), `${name}/${movingMask} DayBreak & DarkMove overlap`);
      // I3: Unique mover partition
      assert.ok(
        line.isBaseMover
          ? ['can_act_now', 'suspended', 'disqualified'].includes(line.moverStatus)
          : line.moverStatus === 'static_passive',
        `${name}/${movingMask} invalid mover partition`,
      );
      if (line.isMoving && line.localTransform) {
        if (line.localTransform.kind === 'return_generate') returnGenerateCount += 1;
        if (line.localTransform.kind === 'return_control') returnControlCount += 1;
      }
      if (line.s1Orig.isDarkMove) darkMoveCount += 1;
    }

    // Whole-hexagram structural statistics on static base plates
    if (movingMask === 0) {
      if (core.hexagramStructure.originalIsLiuChong) liuChongCount += 1;
      if (core.hexagramStructure.originalIsLiuHe) liuHeCount += 1;
      if (core.hexagramStructure.soulMode === 'you_hun') youHunCount += 1;
      if (core.hexagramStructure.soulMode === 'gui_hun') guiHunCount += 1;
    }

    // Spot-check inquiry subgraph & invariants I4/I5 across every hexagram (at single moving line or static)
    if (movingMask === 0 || (movingMask & (movingMask - 1)) === 0) {
      const sub = evaluateInquirySubgraph(core, { id: 'q1', meaning: '财路', relation: '妻财', shape: 'trend' });
      for (const edge of sub.edges || []) {
        if (edge.actorRef) {
          const actor = core.lines.find((l) => l.lineRef === edge.actorRef);
          // I4 & I5: Only original/triad active movers originate cross-line edges
          assert.ok(actor?.isBaseMover, `${name}/${movingMask} non-mover originated edge ${edge.actorRef}`);
        }
      }
    }

    plateCount += 1;
  }
}

assert.equal(plateCount, 4096);
// I9: Exact classical structural counts across the 64 hexagrams
assert.equal(liuChongCount, 10, '10 六冲卦');
assert.equal(liuHeCount, 8, '8 六合卦');
assert.equal(youHunCount, 8, '8 游魂卦');
assert.equal(guiHunCount, 8, '8 归魂卦');
assert.ok(returnGenerateCount > 0 && returnControlCount > 0 && darkMoveCount > 0);

// Counterfactual timing & multi-inquiry evaluation check
const { plate, core, subgraphs } = castAndEvaluate({
  lines: [9, 7, 7, 9, 6, 8],
  datetime: '2026-07-11T12:00',
  inquiries: [{ id: 'wealth', meaning: '回款', relation: '妻财', shape: 'trend' }],
});
assert.equal(plate.hexagram.name, '雷天大壮');
assert.equal(plate.changedHexagram.name, '水风井');
const cf = evaluateCounterfactualCore(core, { kind: 'month', stem: '丙', branch: '申' });
assert.equal(cf.lines.length, 6);
const delta = evaluateTimingWindowDelta(core, subgraphs[0], { label: '2026-08 丙申', kind: 'month', stem: '丙', branch: '申' });
assert.ok(['none', 'favorable', 'adverse', 'mixed'].includes(delta.netDirection));

console.log(
  `liuyao.test.mjs PASSED (${plateCount} full 64x64 plates, 10 六冲 / 8 六合 / 8 游魂 / 8 归魂, returnGen=${returnGenerateCount}, returnCtrl=${returnControlCount}, darkMoves=${darkMoveCount})`,
);
