/**
 * 사주명리(四柱命理) 분석 엔진
 * - 년주·월주·일주·시주 산출 (입춘 및 12절기 정확 반영, 한국 태양시 -30분 보정 옵션)
 * - 오행(木火土金水), 십신(十神), 지장간(地藏干)
 * - 원국 및 세운(歲運) 간 형·충·파·해·원진·귀문관살·신살·삼재·공망 분석
 */

import {
  HEAVENLY_STEMS,
  HEAVENLY_STEMS_KO,
  EARTHLY_BRANCHES,
  EARTHLY_BRANCHES_KO,
  ZODIAC_ANIMALS,
  kstToJD,
  getYearSolarTerms,
  solarDateToDayGanZhi,
  yearToGanZhi,
  pairToGanZhi,
  lunarToSolar,
  solarToLunar
} from './calendar.js';

export const ELEMENTS = ['목', '화', '토', '금', '수'];
export const ELEMENTS_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
export const ELEMENT_COLORS = {
  목: '#2E7D5B',
  화: '#C83E2B',
  토: '#B88A3B',
  금: '#6E747B',
  수: '#254E70'
};

// 천간 오행 & 음양
export const STEM_ELEMENT = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
export const STEM_YINYANG = ['양', '음', '양', '음', '양', '음', '양', '음', '양', '음'];

// 지지 오행 & 음양 (체 기준)
export const BRANCH_ELEMENT = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];
export const BRANCH_YINYANG = ['양', '음', '양', '음', '양', '음', '양', '음', '양', '음'];

// 지장간 (여기, 중기, 정기)
export const HIDDEN_STEMS = [
  ['壬', '癸'],           // 子
  ['癸', '辛', '己'],     // 丑
  ['戊', '丙', '甲'],     // 寅
  ['甲', '乙'],           // 卯
  ['乙', '癸', '戊'],     // 辰
  ['戊', '庚', '丙'],     // 巳
  ['丙', '己', '丁'],     // 午
  ['丁', '乙', '己'],     // 未
  ['戊', '壬', '庚'],     // 申
  ['庚', '辛'],           // 酉
  ['辛', '丁', '戊'],     // 戌
  ['戊', '甲', '壬']      // 亥
];

// 12시진 목록 (한국 표준 태양시 보정 기준 안내 포함)
export const SHICHEN_LIST = [
  { branchIdx: 0, label: '자시 (子時)', range: '23:30 ~ 01:29', defaultHour: 0, defaultMinute: 30 },
  { branchIdx: 1, label: '축시 (丑時)', range: '01:30 ~ 03:29', defaultHour: 2, defaultMinute: 30 },
  { branchIdx: 2, label: '인시 (寅時)', range: '03:30 ~ 05:29', defaultHour: 4, defaultMinute: 30 },
  { branchIdx: 3, label: '묘시 (卯時)', range: '05:30 ~ 07:29', defaultHour: 6, defaultMinute: 30 },
  { branchIdx: 4, label: '진시 (辰時)', range: '07:30 ~ 09:29', defaultHour: 8, defaultMinute: 30 },
  { branchIdx: 5, label: '사시 (巳時)', range: '09:30 ~ 11:29', defaultHour: 10, defaultMinute: 30 },
  { branchIdx: 6, label: '오시 (午時)', range: '11:30 ~ 13:29', defaultHour: 12, defaultMinute: 30 },
  { branchIdx: 7, label: '미시 (未時)', range: '13:30 ~ 15:29', defaultHour: 14, defaultMinute: 30 },
  { branchIdx: 8, label: '신시 (申時)', range: '15:30 ~ 17:29', defaultHour: 16, defaultMinute: 30 },
  { branchIdx: 9, label: '유시 (酉時)', range: '17:30 ~ 19:29', defaultHour: 18, defaultMinute: 30 },
  { branchIdx: 10, label: '술시 (戌時)', range: '19:30 ~ 21:29', defaultHour: 20, defaultMinute: 30 },
  { branchIdx: 11, label: '해시 (亥時)', range: '21:30 ~ 23:29', defaultHour: 22, defaultMinute: 30 }
];

const ELEMENT_IDX = { 목: 0, 화: 1, 토: 2, 금: 3, 수: 4 };

/**
 * 일간 대비 특정 천간의 십신 계산
 */
export function getTenGod(dayStemIdx, targetStemIdx) {
  const meEl = ELEMENT_IDX[STEM_ELEMENT[dayStemIdx]];
  const tgEl = ELEMENT_IDX[STEM_ELEMENT[targetStemIdx]];
  const sameYinYang = STEM_YINYANG[dayStemIdx] === STEM_YINYANG[targetStemIdx];
  const diff = (tgEl - meEl + 5) % 5;

  if (diff === 0) return sameYinYang ? '비견' : '겁재';
  if (diff === 1) return sameYinYang ? '식신' : '상관';
  if (diff === 2) return sameYinYang ? '편재' : '정재';
  if (diff === 3) return sameYinYang ? '편관' : '정관';
  return sameYinYang ? '편인' : '정인';
}

/**
 * 지지의 정기(본기) 천간 인덱스
 */
export function branchMainStemIdx(branchIdx) {
  const hidden = HIDDEN_STEMS[branchIdx];
  return HEAVENLY_STEMS.indexOf(hidden[hidden.length - 1]);
}

/**
 * 일간 대비 지지(정기 기준)의 십신
 */
export function getBranchTenGod(dayStemIdx, branchIdx) {
  return getTenGod(dayStemIdx, branchMainStemIdx(branchIdx));
}

/**
 * 공망(空亡) 두 지지 인덱스 계산 (60갑자 인덱스 기반)
 */
export function getGongmang(idx60) {
  const xunStart = Math.floor(idx60 / 10) * 10;
  // 순(旬)의 첫 지지 = xunStart % 12, 공망은 그 직전 두 지지
  const firstBranch = xunStart % 12;
  return [(firstBranch + 10) % 12, (firstBranch + 11) % 12];
}

/**
 * 삼합 그룹 판별 (0: 申子辰 수국, 1: 寅午戌 화국, 2: 巳酉丑 금국, 3: 亥卯未 목국)
 */
function getSamhapGroup(branchIdx) {
  if ([8, 0, 4].includes(branchIdx)) return 'water'; // 申子辰
  if ([2, 6, 10].includes(branchIdx)) return 'fire'; // 寅午戌
  if ([5, 9, 1].includes(branchIdx)) return 'metal'; // 巳酉丑
  return 'wood';                                     // 亥卯未
}

const SHINSAL_BY_GROUP = {
  water: { mangsin: 11, geopsal: 5, jaesal: 6, yeokma: 2, dohwa: 9, hwagae: 4, samjae: [2, 3, 4] },   // 申子辰 -> 寅卯辰 삼재
  fire:  { mangsin: 5,  geopsal: 11, jaesal: 0, yeokma: 8, dohwa: 3, hwagae: 10, samjae: [8, 9, 10] }, // 寅午戌 -> 申酉戌 삼재
  metal: { mangsin: 8,  geopsal: 2, jaesal: 3, yeokma: 11, dohwa: 6, hwagae: 1, samjae: [11, 0, 1] },  // 巳酉丑 -> 亥子丑 삼재
  wood:  { mangsin: 2,  geopsal: 8, jaesal: 9, yeokma: 5, dohwa: 0, hwagae: 7, samjae: [5, 6, 7] }     // 亥卯未 -> 巳午未 삼재
};

const BAEKHO_PILLARS = new Set(['甲辰', '乙未', '丙戌', '丁丑', '戊辰', '壬戌', '癸丑']);
const GOEGANG_PILLARS = new Set(['庚辰', '庚戌', '壬辰', '戊戌']);
const YANGIN_BRANCH_BY_DAY_STEM = {
  0: 3, // 甲 -> 卯
  2: 6, // 丙 -> 午
  4: 6, // 戊 -> 午
  6: 9, // 庚 -> 酉
  8: 0  // 壬 -> 子
};

const STEM_CLASH_PAIRS = [[0, 6], [1, 7], [2, 8], [3, 9]]; // 甲庚, 乙辛, 丙壬, 丁癸
const STEM_COMBINE_PAIRS = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]];
const BRANCH_CLASH_PAIRS = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
const BRANCH_PA_PAIRS = [[0, 9], [3, 6], [4, 1], [7, 10], [2, 11], [5, 8]];
const BRANCH_HAE_PAIRS = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
const BRANCH_WONJIN_PAIRS = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]];
const BRANCH_GWIMUN_PAIRS = [[0, 9], [1, 6], [2, 7], [3, 8], [4, 11], [5, 10]];
const SELF_HYUNG_BRANCHES = new Set([4, 6, 9, 11]); // 辰, 午, 酉, 亥

function hasPair(a, b, pairs) {
  return pairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
}

function enrichPillar(gz, dayStemIdx, position, isDay = false) {
  return {
    ...gz,
    position,
    stemElement: STEM_ELEMENT[gz.stemIdx],
    branchElement: BRANCH_ELEMENT[gz.branchIdx],
    stemYinYang: STEM_YINYANG[gz.stemIdx],
    branchYinYang: BRANCH_YINYANG[gz.branchIdx],
    stemTenGod: isDay ? '일간(나)' : getTenGod(dayStemIdx, gz.stemIdx),
    branchTenGod: getBranchTenGod(dayStemIdx, gz.branchIdx),
    hiddenStems: HIDDEN_STEMS[gz.branchIdx]
  };
}

/**
 * 사주팔자 및 세운 상호작용 종합 계산
 * @param {object} input
 * @param {number} input.year 출생 연도
 * @param {number} input.month 출생 월
 * @param {number} input.day 출생 일
 * @param {'solar'|'lunar'} [input.calendar='solar'] 양력/음력
 * @param {boolean} [input.isLeap=false] 윤달 여부 (음력일 때)
 * @param {number|null} [input.hour=null] 출생 시 (0~23), 모름이면 null
 * @param {number} [input.minute=0] 출생 분 (0~59)
 * @param {boolean} [input.unknownTime=false] 태어난 시간 모름
 * @param {boolean} [input.useKoreanSolarTime=true] 한국 태양시(-30분) 보정 여부
 * @param {number} [input.targetYear=2027] 분석 대상 세운 연도 (기본 2027 정미년)
 * @param {'M'|'F'|'N'} [input.gender='N'] 성별 (선택)
 */
export function calculateSaju(input) {
  const {
    year,
    month,
    day,
    calendar = 'solar',
    isLeap = false,
    hour = 12,
    minute = 0,
    unknownTime = false,
    useKoreanSolarTime = true,
    targetYear = 2027,
    gender = 'N'
  } = input;

  // 1) 양력 날짜 확정
  let solarDate;
  let lunarDate;
  if (calendar === 'lunar') {
    solarDate = lunarToSolar(year, month, day, isLeap);
    lunarDate = { year, month, day, isLeap };
  } else {
    solarDate = { year, month, day };
    lunarDate = solarToLunar(year, month, day);
  }

  const effHour = unknownTime || hour === null || hour === undefined ? 12 : Number(hour);
  const effMinute = unknownTime || hour === null || hour === undefined ? 0 : Number(minute || 0);

  // 한국 태양시 보정 (-30분): 23:30 이후는 다음날 자시(조자시)로 처리
  let calcYear = solarDate.year;
  let calcMonth = solarDate.month;
  let calcDay = solarDate.day;
  let adjustedMinutes = effHour * 60 + effMinute - (useKoreanSolarTime ? 30 : 0);

  // 시지 결정 (00:00~01:59 = 子(0), ... 22:00~23:59 = 亥(11), 단 보정 후 23:00~23:59 -> 다음날 子시)
  let dayShift = 0;
  let normMin = adjustedMinutes;
  if (normMin < 0) {
    normMin += 1440;
    dayShift = -1;
  } else if (normMin >= 1440) {
    normMin -= 1440;
    dayShift = 1;
  }

  // 자시(23:00~00:59 보정시간 기준, 즉 KST 23:30~01:29)는 다음 날 일진 적용
  let hourBranchIdx;
  if (normMin >= 23 * 60) {
    hourBranchIdx = 0;
    // 보정시간이 23:00~23:59(원래 KST 23:30~24:29 중 23:30~23:59)이면 다음날 자시
    dayShift += 1;
  } else {
    hourBranchIdx = Math.floor((normMin + 60) / 120) % 12;
  }

  // 일주 계산용 날짜 보정
  if (!unknownTime && dayShift !== 0) {
    const dt = new Date(Date.UTC(calcYear, calcMonth - 1, calcDay + dayShift));
    calcYear = dt.getUTCFullYear();
    calcMonth = dt.getUTCMonth() + 1;
    calcDay = dt.getUTCDate();
  }

  const birthJD = kstToJD(solarDate.year, solarDate.month, solarDate.day, effHour, effMinute, 0);

  // 2) 년주 (입춘 기준)
  const termsThisYear = getYearSolarTerms(solarDate.year);
  const ipchunThisYear = termsThisYear.find((t) => t.name === '입춘');
  const sajuYear = birthJD < ipchunThisYear.jd ? solarDate.year - 1 : solarDate.year;
  const yearGZ = yearToGanZhi(sajuYear);

  // 3) 월주 (12절기 기준)
  const jeolList = [
    ...getYearSolarTerms(solarDate.year - 1).filter((t) => t.type === 'jeol'),
    ...termsThisYear.filter((t) => t.type === 'jeol'),
    ...getYearSolarTerms(solarDate.year + 1).filter((t) => t.type === 'jeol')
  ].sort((a, b) => a.jd - b.jd);

  let currentJeol = jeolList[0];
  for (const t of jeolList) {
    if (t.jd <= birthJD) currentJeol = t;
    else break;
  }
  const monthBranchIdx = currentJeol.monthBranchIdx;
  // 오호둔법
  const yinStemIdx = ((yearGZ.stemIdx % 5) * 2 + 2) % 10;
  const monthOffset = (monthBranchIdx - 2 + 12) % 12;
  const monthStemIdx = (yinStemIdx + monthOffset) % 10;
  const monthGZ = pairToGanZhi(monthStemIdx, monthBranchIdx);

  // 4) 일주
  const dayGZ = solarDateToDayGanZhi(calcYear, calcMonth, calcDay);

  // 5) 시주 (오서둔법)
  let hourGZ = null;
  if (!unknownTime && hour !== null && hour !== undefined) {
    const ziStemIdx = ((dayGZ.stemIdx % 5) * 2) % 10;
    const hourStemIdx = (ziStemIdx + hourBranchIdx) % 10;
    hourGZ = pairToGanZhi(hourStemIdx, hourBranchIdx);
  }

  const dayStemIdx = dayGZ.stemIdx;
  const pillars = {
    year: enrichPillar(yearGZ, dayStemIdx, '년주'),
    month: enrichPillar(monthGZ, dayStemIdx, '월주'),
    day: enrichPillar(dayGZ, dayStemIdx, '일주', true),
    hour: hourGZ ? enrichPillar(hourGZ, dayStemIdx, '시주') : null
  };

  // 세운 (Target Year)
  const targetYearGZ = yearToGanZhi(targetYear);
  const seun = enrichPillar(targetYearGZ, dayStemIdx, `${targetYear}년 세운`);

  // 6) 오행 분포 계산 (원국 & 원국+세운)
  const natalElements = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  const activePillars = [pillars.year, pillars.month, pillars.day, ...(pillars.hour ? [pillars.hour] : [])];

  // 천간 1.0, 지지 1.2 (월지 1.6 가중)로 현실적 체감 오행 비중 반영
  for (const p of activePillars) {
    natalElements[p.stemElement] += 1;
    natalElements[p.branchElement] += p.position === '월주' ? 1.5 : 1;
  }
  const combinedElements = { ...natalElements };
  combinedElements[seun.stemElement] += 1.2;
  combinedElements[seun.branchElement] += 1.5;

  const totalCombined = Object.values(combinedElements).reduce((a, b) => a + b, 0);
  const elementRatio = {};
  for (const el of ELEMENTS) {
    elementRatio[el] = Math.round((combinedElements[el] / totalCombined) * 100);
  }

  // 원국 십신 카운트
  const tenGodCounts = {};
  for (const p of activePillars) {
    if (p.position !== '일주') {
      tenGodCounts[p.stemTenGod] = (tenGodCounts[p.stemTenGod] || 0) + 1;
    }
    tenGodCounts[p.branchTenGod] = (tenGodCounts[p.branchTenGod] || 0) + 1;
  }

  // 7) 원국 + 세운 형충파해원진귀문 분석
  const interactions = [];
  const allNatalBranches = activePillars.map((p) => p.branchIdx);
  const combinedBranches = [...allNatalBranches, seun.branchIdx];

  for (const p of activePillars) {
    // 천간충
    if (hasPair(p.stemIdx, seun.stemIdx, STEM_CLASH_PAIRS)) {
      interactions.push({
        type: '천간충',
        severity: p.position === '일주' ? 'high' : 'medium',
        target: p.position,
        pair: `${p.stem}-${seun.stem}`,
        desc: `${p.position} 천간 ${p.stem}(${p.stemKo})와 세운 ${seun.stem}(${seun.stemKo})의 천간충`
      });
    }
    // 천간합
    if (hasPair(p.stemIdx, seun.stemIdx, STEM_COMBINE_PAIRS)) {
      interactions.push({
        type: '천간합',
        severity: 'info',
        target: p.position,
        pair: `${p.stem}-${seun.stem}`,
        desc: `${p.position} 천간 ${p.stem}와 세운 ${seun.stem}의 천간합 (묶임/변화)`
      });
    }
    // 지지충
    if (hasPair(p.branchIdx, seun.branchIdx, BRANCH_CLASH_PAIRS)) {
      interactions.push({
        type: '지지충',
        severity: p.position === '일주' || p.position === '월주' ? 'high' : 'medium',
        target: p.position,
        pair: `${p.branch}-${seun.branch}`,
        desc: `${p.position} 지지 ${p.branch}(${p.branchKo})와 세운 ${seun.branch}(${seun.branchKo})의 육충(六沖)`
      });
    }
    // 자형 (辰辰, 午午, 酉酉, 亥亥)
    if (p.branchIdx === seun.branchIdx && SELF_HYUNG_BRANCHES.has(seun.branchIdx)) {
      interactions.push({
        type: '자형',
        severity: p.position === '일주' ? 'high' : 'medium',
        target: p.position,
        pair: `${p.branch}-${seun.branch}`,
        desc: `${p.position} 지지 ${p.branch}와 세운 ${seun.branch}의 자형살(自刑)`
      });
    }
    // 무례지형 (子卯)
    if (hasPair(p.branchIdx, seun.branchIdx, [[0, 3]])) {
      interactions.push({
        type: '형살',
        severity: 'high',
        target: p.position,
        pair: `${p.branch}-${seun.branch}`,
        desc: `${p.position} 지지 ${p.branch}와 세운 ${seun.branch}의 무례지형(子卯刑)`
      });
    }
    // 지지파
    if (hasPair(p.branchIdx, seun.branchIdx, BRANCH_PA_PAIRS)) {
      interactions.push({
        type: '파살',
        severity: 'low',
        target: p.position,
        pair: `${p.branch}-${seun.branch}`,
        desc: `${p.position} 지지 ${p.branch}와 세운 ${seun.branch}의 파(破)`
      });
    }
    // 지지해
    if (hasPair(p.branchIdx, seun.branchIdx, BRANCH_HAE_PAIRS)) {
      interactions.push({
        type: '해살',
        severity: 'medium',
        target: p.position,
        pair: `${p.branch}-${seun.branch}`,
        desc: `${p.position} 지지 ${p.branch}와 세운 ${seun.branch}의 육해(六害)`
      });
    }
    // 원진살
    if (hasPair(p.branchIdx, seun.branchIdx, BRANCH_WONJIN_PAIRS)) {
      interactions.push({
        type: '원진',
        severity: 'medium',
        target: p.position,
        pair: `${p.branch}-${seun.branch}`,
        desc: `${p.position} 지지 ${p.branch}와 세운 ${seun.branch}의 원진살(怨嗔)`
      });
    }
    // 귀문관살
    if (hasPair(p.branchIdx, seun.branchIdx, BRANCH_GWIMUN_PAIRS)) {
      interactions.push({
        type: '귀문관살',
        severity: 'medium',
        target: p.position,
        pair: `${p.branch}-${seun.branch}`,
        desc: `${p.position} 지지 ${p.branch}와 세운 ${seun.branch}의 귀문관살(鬼門關)`
      });
    }
  }

  // 삼형살 (寅巳申, 丑戌未) 체크 — 세운이 참여할 때
  const branchSet = new Set(combinedBranches);
  const samhyungGroups = [
    { name: '인사신 삼형(寅巳申)', members: [2, 5, 8] },
    { name: '축술미 삼형(丑戌未)', members: [1, 10, 7] }
  ];
  for (const grp of samhyungGroups) {
    if (grp.members.includes(seun.branchIdx)) {
      const matched = grp.members.filter((m) => branchSet.has(m));
      if (matched.length === 3) {
        interactions.push({
          type: '삼형살',
          severity: 'high',
          target: '원국+세운',
          pair: grp.name,
          desc: `세운 ${seun.branch}가 합류하여 ${grp.name} 완성`
        });
      } else if (matched.length === 2 && grp.members.some((m) => m !== seun.branchIdx && allNatalBranches.includes(m))) {
        interactions.push({
          type: '반형살',
          severity: 'medium',
          target: '원국+세운',
          pair: grp.name,
          desc: `세운 ${seun.branch}와 원국 지지가 만나 ${grp.name} 반형(半刑) 작용`
        });
      }
    }
  }

  // 8) 신살 & 삼재 & 공망 검출
  const shinsal = [];
  const yearGroup = SHINSAL_BY_GROUP[getSamhapGroup(pillars.year.branchIdx)];
  const dayGroup = SHINSAL_BY_GROUP[getSamhapGroup(pillars.day.branchIdx)];

  // 삼재 (출생년 지지 기준)
  const samjaePos = yearGroup.samjae.indexOf(seun.branchIdx);
  let samjaeStatus = null;
  if (samjaePos !== -1) {
    const labels = ['들삼재(入三災)', '눌삼재(坐三災)', '날삼재(出三災)'];
    samjaeStatus = {
      active: true,
      stage: labels[samjaePos],
      stageIdx: samjaePos,
      desc: `${ZODIAC_ANIMALS[pillars.year.branchIdx]}띠 기준 ${targetYear}년(${seun.hanja})은 ${labels[samjaePos]}에 해당`
    };
    shinsal.push({ name: labels[samjaePos], source: '세운', desc: samjaeStatus.desc });
  }

  // 원국 백호대살·괴강살
  for (const p of activePillars) {
    if (BAEKHO_PILLARS.has(p.hanja)) {
      shinsal.push({ name: '백호대살', source: p.position, desc: `${p.position} ${p.hanja}(백호대살) 보유` });
    }
    if (GOEGANG_PILLARS.has(p.hanja) && (p.position === '일주' || p.position === '월주')) {
      shinsal.push({ name: '괴강살', source: p.position, desc: `${p.position} ${p.hanja}(괴강살) 보유` });
    }
  }

  // 양인살 (원국 및 세운)
  const yanginBranch = YANGIN_BRANCH_BY_DAY_STEM[dayStemIdx];
  if (yanginBranch !== undefined) {
    if (seun.branchIdx === yanginBranch) {
      shinsal.push({
        name: '양인살(세운)',
        source: '세운',
        desc: `${pillars.day.stem}일간이 세운 ${seun.branch}(양인)를 만나 날카로운 기운 급증`
      });
    } else if (allNatalBranches.includes(yanginBranch)) {
      shinsal.push({
        name: '양인살(원국)',
        source: '원국',
        desc: `${pillars.day.stem}일간 원국 내 ${EARTHLY_BRANCHES[yanginBranch]}(양인) 보유`
      });
    }
  }

  // 세운으로 들어오는 12신살 (년지 또는 일지 기준)
  const check12Shinsal = (key, label) => {
    const byYear = yearGroup[key] === seun.branchIdx;
    const byDay = dayGroup[key] === seun.branchIdx;
    if (byYear || byDay) {
      const basis = byYear && byDay ? '년지·일지' : byYear ? '년지' : '일지';
      shinsal.push({
        name: `${label}(세운)`,
        source: '세운',
        desc: `${basis} 기준 ${targetYear}년 세운 ${seun.branch}가 ${label}에 해당`
      });
    } else {
      // 원국 내부 보유 체크 (일지 기준)
      const inNatal = activePillars.some((p) => p.position !== '일주' && dayGroup[key] === p.branchIdx);
      if (inNatal) {
        shinsal.push({
          name: `${label}(원국)`,
          source: '원국',
          desc: `원국 내 ${label} 기운 내재`
        });
      }
    }
  };

  check12Shinsal('mangsin', '망신살');
  check12Shinsal('geopsal', '겁살');
  check12Shinsal('jaesal', '재살');
  check12Shinsal('yeokma', '역마살');
  check12Shinsal('dohwa', '도화살');
  check12Shinsal('hwagae', '화개살');

  // 공망 체크 (일주 기준)
  const dayGongmang = getGongmang(dayGZ.index);
  const seunInGongmang = dayGongmang.includes(seun.branchIdx);
  if (seunInGongmang) {
    shinsal.push({
      name: '세운 공망(空亡)',
      source: '세운',
      desc: `일주 ${dayGZ.hanja}의 공망(${EARTHLY_BRANCHES[dayGongmang[0]]}·${EARTHLY_BRANCHES[dayGongmang[1]]})에 세운 ${seun.branch}가 해당`
    });
  }

  return {
    meta: {
      solarDate,
      lunarDate,
      unknownTime,
      useKoreanSolarTime,
      gender,
      zodiac: ZODIAC_ANIMALS[pillars.year.branchIdx],
      birthJeol: `${currentJeol.name}(${currentJeol.hanja}) 절기`,
      targetYear
    },
    pillars,
    seun,
    elements: {
      natal: natalElements,
      combined: combinedElements,
      ratio: elementRatio,
      dominant: ELEMENTS.reduce((a, b) => (combinedElements[a] >= combinedElements[b] ? a : b)),
      deficient: ELEMENTS.filter((el) => natalElements[el] === 0)
    },
    tenGodCounts,
    interactions,
    shinsal,
    samjae: samjaeStatus,
    gongmang: {
      branches: dayGongmang.map((b) => EARTHLY_BRANCHES[b]),
      seunActive: seunInGongmang
    }
  };
}
