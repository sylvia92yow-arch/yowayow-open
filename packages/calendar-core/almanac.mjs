import { BRANCHES, STEMS, jiaziIndex } from './ganzhi.mjs';

export const SHENGXIAO_12 = Object.freeze([
  '鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪',
]);

// 三合煞方: 申子辰煞南, 寅午戌煞北, 巳酉丑煞东, 亥卯未煞西
const SHA_BY_BRANCH_MOD4 = Object.freeze(['南', '东', '北', '西']);

export function getShaByBranchIndex(branchIdx) {
  const safe = ((branchIdx % 12) + 12) % 12;
  return SHA_BY_BRANCH_MOD4[safe % 4];
}

export function getDaySha(dayZhi) {
  const idx = typeof dayZhi === 'number' ? dayZhi : BRANCHES.indexOf(dayZhi);
  return idx >= 0 ? getShaByBranchIndex(idx) : '';
}

export function getTimeSha(timeZhi) {
  return getDaySha(timeZhi);
}

// 建除十二值神 (起于月建支)
export const ZHI_XING_12 = Object.freeze([
  '建', '除', '满', '平', '定', '执', '破', '危', '成', '收', '开', '闭',
]);

// 青龙明堂天刑朱雀金匮天德白虎玉堂天牢玄武司命勾陈
const TIAN_SHEN_12 = Object.freeze([
  { name: '青龙', quality: '黄道' },
  { name: '明堂', quality: '黄道' },
  { name: '天刑', quality: '黑道' },
  { name: '朱雀', quality: '黑道' },
  { name: '金匮', quality: '黄道' },
  { name: '天德', quality: '黄道' },
  { name: '白虎', quality: '黑道' },
  { name: '玉堂', quality: '黄道' },
  { name: '天牢', quality: '黑道' },
  { name: '玄武', quality: '黑道' },
  { name: '司命', quality: '黄道' },
  { name: '勾陈', quality: '黑道' },
]);

// 正(寅)七(申)起子, 二(卯)八(酉)起寅, 三(辰)九(戌)起辰, 四(巳)十(亥)起午, 五(午)十一(子)起申, 六(未)十二(丑)起戌
const DAY_TIAN_SHEN_START_BY_MONTH = Object.freeze({
  2: 0, 8: 0,
  3: 2, 9: 2,
  4: 4, 10: 4,
  5: 6, 11: 6,
  6: 8, 0: 8,
  7: 10, 1: 10,
});

// 子午日申起, 丑未日戌起, 寅申日子起, 卯酉日寅起, 辰戌日辰起, 巳亥日午起
const TIME_TIAN_SHEN_START_BY_DAY = Object.freeze([
  8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6,
]);

export function getZhiXing(monthZhiIdx, dayZhiIdx) {
  const idx = (((dayZhiIdx - monthZhiIdx) % 12) + 12) % 12;
  return ZHI_XING_12[idx];
}

export function getDayTianShen(monthZhiIdx, dayZhiIdx) {
  const start = DAY_TIAN_SHEN_START_BY_MONTH[((monthZhiIdx % 12) + 12) % 12] ?? 0;
  return TIAN_SHEN_12[(((dayZhiIdx - start) % 12) + 12) % 12];
}

export function getTimeTianShen(dayZhiIdx, timeZhiIdx) {
  const start = TIME_TIAN_SHEN_START_BY_DAY[((dayZhiIdx % 12) + 12) % 12] ?? 0;
  return TIAN_SHEN_12[(((timeZhiIdx - start) % 12) + 12) % 12];
}

// 经典建除十二神宜忌（《协纪辨方书》通书常见归类）
const YI_BY_ZHIXING = Object.freeze({
  建: ['祭祀', '祈福', '求嗣', '赴任', '会亲友'],
  除: ['祭祀', '解除', '沐浴', '整手足甲', '治病'],
  满: ['祭祀', '祈福', '移徙', '开市', '纳财'],
  平: ['修饰垣墙', '平治道涂', '扫舍', '涂泥'],
  定: ['祭祀', '祈福', '订盟', '纳采', '入学'],
  执: ['祭祀', '祈福', '捕捉', '畋猎', '求嗣'],
  破: ['破屋', '坏垣', '求医', '治病', '馀事勿取'],
  危: ['祭祀', '祈福', '安床', '拆卸', '动土'],
  成: ['祭祀', '祈福', '开市', '交易', '纳财', '立券'],
  收: ['祭祀', '祈福', '纳财', '捕捉', '纳畜'],
  开: ['祭祀', '祈福', '开市', '出行', '立券', '动土'],
  闭: ['祭祀', '祈福', '修造', '筑堤', '塞穴'],
});

const JI_BY_ZHIXING = Object.freeze({
  建: ['动土', '开仓', '掘井', '乘船'],
  除: ['嫁娶', '赴任', '远行', '开市'],
  满: ['动土', '栽种', '安葬', '造桥'],
  平: ['祈福', '嫁娶', '开市', '安葬'],
  定: ['诉讼', '出行', '出师', '分居'],
  执: ['开市', '交易', '移徙', '出行'],
  破: ['嫁娶', '开市', '立券', '移徙', '入宅'],
  危: ['登高', '乘船', '出行', '安葬'],
  成: ['诉讼', '分居', '安门'],
  收: ['开市', '安葬', '针灸', '赴任'],
  开: ['安葬', '动水', '放水'],
  闭: ['开市', '出行', '求医', '竖柱'],
});

// 四季天赦、月德、天德等古典吉神规则
const TIAN_DE_BY_MONTH = Object.freeze({
  2: '丁', 3: '申', 4: '壬', 5: '辛', 6: '亥', 7: '甲',
  8: '癸', 9: '寅', 10: '丙', 11: '乙', 0: '巳', 1: '庚',
});

const YUE_DE_BY_MONTH = Object.freeze({
  2: '丙', 6: '丙', 10: '丙',
  3: '甲', 7: '甲', 11: '甲',
  4: '壬', 8: '壬', 0: '壬',
  5: '庚', 9: '庚', 1: '庚',
});

// 旬煞日忌补充
function matchRuleToken(token, dayStem, dayBranch) {
  return token === dayStem || token === dayBranch;
}

export function getDayJiShen(monthZhiIdx, dayGanZhi) {
  const mZhi = ((monthZhiIdx % 12) + 12) % 12;
  const dStem = dayGanZhi[0];
  const dZhi = dayGanZhi[1];
  const dZhiIdx = BRANCHES.indexOf(dZhi);
  const res = [];

  if (matchRuleToken(TIAN_DE_BY_MONTH[mZhi], dStem, dZhi)) res.push('天德');
  if (YUE_DE_BY_MONTH[mZhi] === dStem) res.push('月德');

  const ts = getDayTianShen(mZhi, dZhiIdx);
  if (ts.quality === '黄道') res.push(ts.name);

  const zhiXing = getZhiXing(mZhi, dZhiIdx);
  if (['成', '开', '定', '满'].includes(zhiXing)) res.push('福德');

  // 甲子旬等日干三奇/天恩简法
  const dIdx = jiaziIndex(dayGanZhi);
  if ((dIdx >= 0 && dIdx <= 4) || (dIdx >= 15 && dIdx <= 19)) res.push('天恩');
  if (['甲子', '丙寅', '戊申', '庚午', '壬辰'].includes(dayGanZhi)) res.push('福生');

  // 季节母仓
  if ([2, 3, 4].includes(mZhi) && ['亥', '子'].includes(dZhi)) res.push('母仓');
  if ([5, 6, 7].includes(mZhi) && ['寅', '卯'].includes(dZhi)) res.push('母仓');
  if ([8, 9, 10].includes(mZhi) && ['辰', '戌', '丑', '未'].includes(dZhi)) res.push('母仓');
  if ([11, 0, 1].includes(mZhi) && ['申', '酉'].includes(dZhi)) res.push('母仓');

  return res.length > 0 ? [...new Set(res)] : ['普护'];
}

export function getDayXiongSha(monthZhiIdx, dayGanZhi) {
  const mZhi = ((monthZhiIdx % 12) + 12) % 12;
  const dZhi = dayGanZhi[1];
  const dZhiIdx = BRANCHES.indexOf(dZhi);
  const res = [];

  if (((dZhiIdx - mZhi + 12) % 12) === 6) {
    res.push('月破', '大耗');
  }
  const ts = getDayTianShen(mZhi, dZhiIdx);
  if (ts.quality === '黑道') res.push(ts.name);

  if (getZhiXing(mZhi, dZhiIdx) === '破') res.push('四击');

  // 杨公忌 / 往亡 / 天刑补充
  const mOffset = ((mZhi - 2) % 12 + 12) % 12;
  const wangWangZhi = (2 + (mOffset === 0 ? 0 : mOffset * 3)) % 12;
  if (dZhiIdx === wangWangZhi) res.push('往亡');

  if (['申', '酉', '亥'].includes(dZhi)) res.push('天贼');

  return res.length > 0 ? [...new Set(res)] : ['五虚'];
}

export function getDayYi(monthZhiIdx, dayGanZhi) {
  const mZhi = ((monthZhiIdx % 12) + 12) % 12;
  const dZhiIdx = BRANCHES.indexOf(dayGanZhi[1]);
  const zhiXing = getZhiXing(mZhi, dZhiIdx);
  const base = [...(YI_BY_ZHIXING[zhiXing] || ['祈福'])];
  if (((dZhiIdx - mZhi + 12) % 12) === 6) {
    return ['祭祀', '破屋', '坏垣', '馀事勿取'];
  }
  if (getDayTianShen(mZhi, dZhiIdx).quality === '黄道' && !base.includes('嫁娶')) {
    base.push('嫁娶');
  }
  return base;
}

export function getDayJi(monthZhiIdx, dayGanZhi) {
  const mZhi = ((monthZhiIdx % 12) + 12) % 12;
  const dZhiIdx = BRANCHES.indexOf(dayGanZhi[1]);
  const zhiXing = getZhiXing(mZhi, dZhiIdx);
  const base = [...(JI_BY_ZHIXING[zhiXing] || ['动土'])];
  if (['破', '闭'].includes(zhiXing)) {
    return ['祈福', '嫁娶', '开市', '入宅'];
  }
  return base;
}

const TIME_YI_GOOD = Object.freeze(['求嗣', '嫁娶', '移徙', '入宅', '开市', '交易', '见贵', '求财']);
const TIME_JI_BAD = Object.freeze(['祭祀', '祈福', '酬神', '出行', '修造', '动土', '安葬']);

export function getTimeYi(dayGanZhi, timeGanZhi) {
  const dZhiIdx = BRANCHES.indexOf(dayGanZhi[1]);
  const tZhiIdx = BRANCHES.indexOf(timeGanZhi[1]);
  const ts = getTimeTianShen(dZhiIdx, tZhiIdx);
  // 日破时辰诸事不宜
  if (((tZhiIdx - dZhiIdx + 12) % 12) === 6) return ['无'];
  if (ts.quality === '黄道') {
    const start = (tZhiIdx + dZhiIdx) % 4;
    return TIME_YI_GOOD.slice(start, start + 4);
  }
  return ['赴任', '见贵', '求财'];
}

export function getTimeJi(dayGanZhi, timeGanZhi) {
  const dZhiIdx = BRANCHES.indexOf(dayGanZhi[1]);
  const tZhiIdx = BRANCHES.indexOf(timeGanZhi[1]);
  const ts = getTimeTianShen(dZhiIdx, tZhiIdx);
  if (((tZhiIdx - dZhiIdx + 12) % 12) === 6) return ['诸事不宜'];
  if (ts.quality === '黑道') {
    const start = (tZhiIdx + dZhiIdx) % 3;
    return TIME_JI_BAD.slice(start, start + 4);
  }
  return ['白虎须用麒麟符制', '否则诸事不宜'];
}
