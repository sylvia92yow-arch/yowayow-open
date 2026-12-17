# yowayow-open

Open-source developer engines and standalone tools from [YOWAYOW](https://yowayow.com) — starting with zero-dependency ES modules (`>=18`) for 6,000-year Chinese astronomical calendar conversion, BaZi (Four Pillars) calculation, and Liuyao (Six Lines / Najia) hexagram structure & rule evaluation, with room for additional deterministic engines and developer utilities over time.

[中文说明](#中文说明)

## Packages

### 1. `packages/calendar-core` (`yowayow-open/calendar`, `yowayow-open/compat-lunar`)

- **Range**: `-2999` to `3000` (astronomical years, spanning 6,000 years including the October 1582 Gregorian cutover).
- **Astronomy & Calendar**: Meeus / ELP-based solar longitude and new-moon root-finding (`exactNewMoonByK`), 24 solar terms (`getSolarTermsOfYear`), lunar/solar bidirectional conversion (`solarToLunar`, `lunarToSolar`), true solar time (`toTrueSolarTime`), and full date inspection (`inspectDate`).
- **BaZi / Four Pillars**: Year, Month, Day, Hour stems & branches (`getGanzhi`), TaiYuan (`getTaiYuan`), TaiXi (`getTaiXi`), MingGong (`getMingGong`), ShenGong (`getShenGong`), and `EightChar` / `computeYun` luck cycles (including late-Zi hour handling and sect rules).
- **Drop-in Compatibility Layer**: `Solar`, `Lunar`, `LunarYear`, `EightChar`, `LunarUtil`, and `SolarUtil` compatible with common `lunar-javascript` usage patterns via `yowayow-core/compat-lunar`.

### 2. `packages/liuyao-engine` (`yowayow-open/liuyao`)

- **Plate Builder (`plate.mjs`)**: Zero-dependency King Wen 64-hexagram (`KING_WEN_64`), Najia stem/branch/element mapping (`buildLiuyaoPlate`), and six spirits (`getSixSpirits`) combined with `calendar-core` stems/branches and void branches (`XunKong`).
- **6-Stratum Rule DSL (`stratified-dsl.mjs`)**: Deterministic rule evaluation across Stratum 0–5 (`evaluatePlateCore`, `evaluateInquirySubgraph`, `evaluateCounterfactualCore`, `evaluateTimingWindowDelta`) over the canonical `64 × 64 × 12 × 60 = 2,949,120` plate space (`64` base hexagrams × `64` moving-line masks × `12` month branches × `60` day pillars).
- One-call entry point: `castAndEvaluate({ lines, datetime, inquiries })`.

## Repository Layout

```text
packages/
  index.mjs                     # Unified ESM entry (calendar + compat + liuyao)
  calendar-core/                # 6,000-year astronomical calendar & BaZi kernel
  liuyao-engine/                # Najia plate builder + 6-stratum Liuyao DSL
examples/
  01-calendar-and-bazi.mjs      # Historical Julian date, 2026 solar terms, BaZi & DaYun
  02-liuyao-exhaustive-dsl.mjs  # Cast, evaluate subgraphs, counterfactual timing window
  03-overseas-timezone-dst.mjs  # Overseas DST -> UTC -> Beijing physical solar term conversion
tests/
  calendar.test.mjs             # 6,000-year anchors & NASA eclipse catalog checks
  liuyao.test.mjs               # All 4,096 (64x64) transitions & invariant checks
```

## Quick Start

No install or build step is required (Node.js `>=18`):

```bash
npm test
node examples/01-calendar-and-bazi.mjs
node examples/02-liuyao-exhaustive-dsl.mjs
node examples/03-overseas-timezone-dst.mjs
```

### Calendar & BaZi Example

```js
import { Solar, getSolarTermsOfYear, inspectDate } from './packages/calendar-core/index.mjs';

const info = inspectDate({ year: 1082, month: 8, day: 12, hour: 20 });
console.log(info.ganzhi.year, info.lunar.monthNameZh, info.lunar.dayNameZh);

const terms2026 = getSolarTermsOfYear(2026);
const ec = Solar.fromYmdHms(1990, 1, 1, 8, 30, 0).getLunar().getEightChar();
console.log(ec.getYear(), ec.getMonth(), ec.getDay(), ec.getTime());
```

### Overseas Timezones & DST

Solar terms occur at physical astronomical instants. Do not pass an overseas wall-clock time directly into a UTC+8 calendar lookup; pass `utcOffsetMinutes` and `longitude` so the engine converts via UTC to Beijing time and true solar time:

```js
import { inspectDate } from './packages/calendar-core/index.mjs';

// 1990-02-03 22:00 EST (UTC-5) in New York -> 1990-02-04 11:00 Beijing time (after Lichun)
const ny = inspectDate(
  { year: 1990, month: 2, day: 3, hour: 22, minute: 0, second: 0 },
  { utcOffsetMinutes: -5 * 60, longitude: -74.006 },
);
console.log(ny.beijing.iso, ny.ganzhi.year, ny.ganzhi.month);
```

### Liuyao Exhaustive DSL Example

```js
import { castAndEvaluate, evaluateTimingWindowDelta } from './packages/liuyao-engine/index.mjs';

const { plate, core, subgraphs } = castAndEvaluate({
  lines: [9, 7, 7, 9, 6, 8], // bottom-to-top (6, 7, 8, 9)
  datetime: '2026-07-11T12:00',
  inquiries: [{ id: 'wealth', meaning: '项目回款趋势', relation: '妻财', shape: 'trend' }],
});

const delta = evaluateTimingWindowDelta(core, subgraphs[0], {
  label: '2026年8月 丙申月',
  kind: 'month',
  stem: '丙',
  branch: '申',
});
console.log(plate.hexagram.name, subgraphs[0].targetTierLabel, delta.netDirection);
```

## Verification

- `tests/calendar.test.mjs`: validates the `-2999..3000` range, 1582 Gregorian cutover, historical Julian date anchors (e.g. `1082-08-12` -> `壬戌 七月十六`), `solarToLunar`/`lunarToSolar` round-trips, and new-moon alignment against NASA Five Millennium Canon of Solar Eclipses (`NASA/TP-2006-214141`) ancient anchors.
- `tests/liuyao.test.mjs`: sweeps all `4,096` (`64 × 64`) hexagram and moving-line combinations and checks lattice bounds, mutual exclusion of DayBreak and DarkMove (`I2`), unique mover partitions (`I3`), and formal structural invariants (`I1`–`I6`, `I9`).

---

## 中文说明

`yowayow-open` 是 [YOWAYOW](https://yowayow.com) 面向开发者的开源仓库，聚焦可独立运行与集成的确定性计算引擎和工程工具（目前包含跨 6000 年天文历法、八字与六爻规则引擎，后续也会陆续开放更多引擎与开发者组件）。

### 包含模块

- `packages/calendar-core`：跨度 6000 年（`-2999` ~ `3000`，含 1582 儒略历/格里高利历切换）的天文定气定朔历法引擎、八字四柱、早晚子时、胎元/胎息/命宫/身宫、大运流年，以及 `lunar-javascript` 兼容层（`compat-lunar.mjs`）。
- `packages/liuyao-engine`：零依赖纳甲六十四卦装卦引擎（`plate.mjs`）与覆盖 `64 × 64 × 12 × 60 = 2,949,120` 种盘面状态的 6 层六爻规则 DSL（`stratified-dsl.mjs`），提供确定性用神评估、正反证据归因与反事实应期推演（`evaluateTimingWindowDelta`）。

### 本地运行与测试

```bash
npm test
node examples/01-calendar-and-bazi.mjs
node examples/02-liuyao-exhaustive-dsl.mjs
node examples/03-overseas-timezone-dst.mjs
```

### 出海时区与夏令时提示

节气与交运属于物理天文时刻。海外出生或起卦时间不能直接把当地墙上时间（wall clock）传给默认东八区历表，请像 `examples/03-overseas-timezone-dst.mjs` 那样传入 `utcOffsetMinutes` 与 `longitude`，由引擎经 UTC 物理时刻统一换算。

---

## Related

- Web / App: [yowayow.com](https://yowayow.com)
- End-user MCP Server & Agent Skills: [yowayow-heart-decision](https://github.com/sylvia92yow-arch/yowayow-heart-decision)

## License

[MIT](./LICENSE) — free for personal and commercial use. If you use `yowayow-open` in a public product, article, or project, linking back to [YOWAYOW](https://yowayow.com) is appreciated (not required).
