import {
  castAndEvaluate,
  evaluateTimingWindowDelta,
} from '../packages/liuyao-engine/index.mjs';

// Cast bottom-to-top: [9, 7, 7, 9, 6, 8] -> 雷天大壮之水风井 (at 2026-07-11 12:00 UTC+8)
const { plate, core, subgraphs } = castAndEvaluate({
  lines: [9, 7, 7, 9, 6, 8],
  datetime: '2026-07-11T12:00',
  inquiries: [
    { id: 'wealth', meaning: '项目回款趋势', relation: '妻财', shape: 'trend' },
    { id: 'shi', meaning: '自身承接状态', relation: '世爻', anchorLineRef: coreLineRef(), shape: 'closure' },
  ],
});

function coreLineRef() {
  // Resolved dynamically inside inquire when relation is 世爻/应爻 if omitted, or pass explicit relation
  return undefined;
}

console.log('Hexagram:', `${plate.hexagram.name} (#${plate.hexagram.number}) -> ${plate.changedHexagram?.name}`);
console.log('Calendar:', `${plate.calendar.yearGanzhi}年 ${plate.calendar.monthGanzhi}月 ${plate.calendar.dayGanzhi}日 ${plate.calendar.hourGanzhi}时 (空亡:${plate.calendar.xunKong})`);
console.log('Structure tags:', core.hexagramStructure.tags);

console.log('\nBottom-to-top Najia lines & Stratum 1..3 state:');
for (const line of core.lines) {
  console.log(
    `  ${line.lineRef} ${line.original.relation} ${line.original.ganzhi}(${line.original.element})`,
    `tier=${line.effectiveTier} status=${line.moverStatus}`,
    line.changed ? `-> ${line.changed.relation} ${line.changed.ganzhi}` : '',
  );
}

const wealthProof = subgraphs[0];
console.log('\nWealth Inquiry Proof:', {
  coordinateMode: wealthProof.coordinateMode,
  targetLineRef: wealthProof.targetLineRef,
  targetTierLabel: wealthProof.targetTierLabel,
  proCount: wealthProof.proEvidence.length,
  counterCount: wealthProof.counterEvidence.length,
  pendingCount: wealthProof.pendingConditions.length,
});

// Counterfactual timing simulation across upcoming months
const nextMonthDelta = evaluateTimingWindowDelta(core, wealthProof, {
  label: '2026年8月 丙申月',
  kind: 'month',
  stem: '丙',
  branch: '申',
});
console.log('Counterfactual Timing (丙申月):', {
  netDirection: nextMonthDelta.netDirection,
  substantiveChange: nextMonthDelta.substantiveChange,
  changes: nextMonthDelta.changes,
});
