/**
 * 천문 만세력 & 절기·음력 계산 엔진 (KST UTC+9 기준)
 * - Jean Meeus 천문 알고리즘 기반 태양 황경 및 합삭(신월) 계산
 * - 24절기(입춘 등 12절기 및 12중기) 정밀 시각 산출
 * - 60갑자 일진(JDN 기반) 및 음력↔양력 변환
 */

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const KST_OFFSET_DAYS = 9 / 24;

export const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const HEAVENLY_STEMS_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
export const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const EARTHLY_BRANCHES_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

export const ZODIAC_ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];

export const SOLAR_TERM_NAMES = [
  { deg: 285, name: '소한', hanja: '小寒', type: 'jeol', monthBranchIdx: 1 },
  { deg: 300, name: '대한', hanja: '大寒', type: 'jung' },
  { deg: 315, name: '입춘', hanja: '立春', type: 'jeol', monthBranchIdx: 2 },
  { deg: 330, name: '우수', hanja: '雨水', type: 'jung' },
  { deg: 345, name: '경칩', hanja: '驚蟄', type: 'jeol', monthBranchIdx: 3 },
  { deg: 0,   name: '춘분', hanja: '春分', type: 'jung' },
  { deg: 15,  name: '청명', hanja: '淸明', type: 'jeol', monthBranchIdx: 4 },
  { deg: 30,  name: '곡우', hanja: '穀雨', type: 'jung' },
  { deg: 45,  name: '입하', hanja: '立夏', type: 'jeol', monthBranchIdx: 5 },
  { deg: 60,  name: '소만', hanja: '小滿', type: 'jung' },
  { deg: 75,  name: '망종', hanja: '芒種', type: 'jeol', monthBranchIdx: 6 },
  { deg: 90,  name: '하지', hanja: '夏至', type: 'jung' },
  { deg: 105, name: '소서', hanja: '小暑', type: 'jeol', monthBranchIdx: 7 },
  { deg: 120, name: '대서', hanja: '大暑', type: 'jung' },
  { deg: 135, name: '입추', hanja: '立秋', type: 'jeol', monthBranchIdx: 8 },
  { deg: 150, name: '처서', hanja: '處暑', type: 'jung' },
  { deg: 165, name: '백로', hanja: '白露', type: 'jeol', monthBranchIdx: 9 },
  { deg: 180, name: '추분', hanja: '秋分', type: 'jung' },
  { deg: 195, name: '한로', hanja: '寒露', type: 'jeol', monthBranchIdx: 10 },
  { deg: 210, name: '상강', hanja: '霜降', type: 'jung' },
  { deg: 225, name: '입동', hanja: '立冬', type: 'jeol', monthBranchIdx: 11 },
  { deg: 240, name: '소설', hanja: '小雪', type: 'jung' },
  { deg: 255, name: '대설', hanja: '大雪', type: 'jeol', monthBranchIdx: 0 },
  { deg: 270, name: '동지', hanja: '冬至', type: 'jung' }
];

function norm360(deg) {
  return ((deg % 360) + 360) % 360;
}

function angleDiff(a, b) {
  let d = norm360(a - b);
  if (d > 180) d -= 360;
  return d;
}

/**
 * 그레고리력 날짜(UTC) -> 율리우스일(JD)
 */
export function gregorianToJD(year, month, day, hour = 0, minute = 0, second = 0) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const dayFrac = day + (hour + minute / 60 + second / 3600) / 24;
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + dayFrac + B - 1524.5;
}

/**
 * KST(UTC+9) 날짜 -> UTC JD
 */
export function kstToJD(year, month, day, hour = 0, minute = 0, second = 0) {
  return gregorianToJD(year, month, day, hour, minute, second) - KST_OFFSET_DAYS;
}

/**
 * 율리우스일(JD, UTC) -> 그레고리력 KST 날짜 객체
 */
export function jdToKst(jdUtc) {
  const jdKst = jdUtc + KST_OFFSET_DAYS + 0.5;
  const Z = Math.floor(jdKst);
  const F = jdKst - Z;
  let A = Z;
  if (Z >= 2299161) {
    const alpha = Math.floor((Z - 1867216.25) / 36524.25);
    A = Z + 1 + alpha - Math.floor(alpha / 4);
  }
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);

  const day = B - D - Math.floor(30.6001 * E);
  const month = E < 14 ? E - 1 : E - 13;
  const year = month > 2 ? C - 4716 : C - 4715;

  const totalSeconds = Math.round(F * 86400);
  const hour = Math.floor(totalSeconds / 3600) % 24;
  const minute = Math.floor((totalSeconds % 3600) / 60);
  const second = totalSeconds % 60;

  return { year, month, day, hour, minute, second };
}

/**
 * KST 기준 정수 날짜번호 (00:00 KST 기준)
 */
export function kstDayNumber(year, month, day) {
  return Math.floor(gregorianToJD(year, month, day, 12, 0, 0) + 0.5);
}

/**
 * KST 날짜번호 -> { year, month, day }
 */
export function dayNumberToKstDate(dayNum) {
  const d = jdToKst(dayNum - 0.5 - KST_OFFSET_DAYS + 0.5);
  return { year: d.year, month: d.month, day: d.day };
}

/**
 * 태양 시황경 (Apparent Solar Longitude, degrees, Meeus Ch. 25)
 */
export function sunApparentLongitude(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mrad = M * DEG2RAD;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  const trueLong = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const apparent = trueLong - 0.00569 - 0.00478 * Math.sin(omega * DEG2RAD);
  return norm360(apparent);
}

/**
 * 특정 연도에서 태양이 targetDeg 황경에 도달하는 정확한 UTC JD (뉴턴 보간)
 */
export function findSolarTermJD(year, targetDeg) {
  // 대략적인 날짜 추정 (춘분 0도 ≈ 3월 20일 = 연초 + 79일)
  const approxDayOfYear = ((targetDeg + 79) % 360) * (365.2422 / 360);
  // 285(소한)~345(경칩)는 1~3월 초이므로 1월 1일 기준 보정
  let jd;
  if (targetDeg >= 270 && targetDeg < 360) {
    // 270(동지)는 12월, 285~345는 1~3월
    if (targetDeg === 270) {
      jd = gregorianToJD(year, 12, 21, 12);
    } else {
      const daysAfterJan1 = ((targetDeg - 280 + 360) % 360) * (365.2422 / 360);
      jd = gregorianToJD(year, 1, 1, 12) + daysAfterJan1;
    }
  } else {
    jd = gregorianToJD(year, 3, 20, 12) + targetDeg * (365.2422 / 360);
  }

  for (let i = 0; i < 8; i++) {
    const lon = sunApparentLongitude(jd);
    const diff = angleDiff(targetDeg, lon);
    jd += diff * (365.2422 / 360);
    if (Math.abs(diff) < 1e-6) break;
  }
  return jd;
}

/**
 * 특정 연도의 24절기 시각(UTC JD 및 KST) 반환
 */
const solarTermsCache = new Map();
export function getYearSolarTerms(year) {
  if (solarTermsCache.has(year)) return solarTermsCache.get(year);
  const terms = SOLAR_TERM_NAMES.map((t) => {
    const jd = findSolarTermJD(year, t.deg);
    return { ...t, jd, kst: jdToKst(jd) };
  }).sort((a, b) => a.jd - b.jd);
  solarTermsCache.set(year, terms);
  return terms;
}

/**
 * 합삭(New Moon, k번째 삭) 정밀 시각(UTC JD) - Meeus Ch. 49
 * k = 0은 2000년 1월 6일 신월
 */
export function newMoonJD(k) {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  let JDE =
    2451550.09766 +
    29.530588861 * k +
    0.00015437 * T2 -
    0.000000150 * T3 +
    0.00000000073 * T4;

  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = norm360(2.5534 + 29.10535670 * k - 0.0000014 * T2 - 0.00000011 * T3) * DEG2RAD;
  const Mp = norm360(201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4) * DEG2RAD;
  const F = norm360(160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4) * DEG2RAD;
  const Om = norm360(124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3) * DEG2RAD;

  const corr =
    -0.40720 * Math.sin(Mp) +
    0.17241 * E * Math.sin(M) +
    0.01608 * Math.sin(2 * Mp) +
    0.01039 * Math.sin(2 * F) +
    0.00739 * E * Math.sin(Mp - M) -
    0.00514 * E * Math.sin(Mp + M) +
    0.00208 * E * E * Math.sin(2 * M) -
    0.00111 * Math.sin(Mp - 2 * F) -
    0.00057 * Math.sin(Mp + 2 * F) +
    0.00056 * E * Math.sin(2 * Mp + M) -
    0.00042 * Math.sin(3 * Mp) +
    0.00042 * E * Math.sin(M + 2 * F) +
    0.00038 * E * Math.sin(M - 2 * F) -
    0.00024 * E * Math.sin(2 * Mp - M) -
    0.00017 * Math.sin(Om) -
    0.00007 * Math.sin(Mp + 2 * M) +
    0.00004 * Math.sin(2 * Mp - 2 * F) +
    0.00004 * Math.sin(3 * M) +
    0.00003 * Math.sin(Mp + M - 2 * F) +
    0.00003 * Math.sin(2 * Mp + 2 * F) -
    0.00003 * Math.sin(Mp + M + 2 * F) +
    0.00003 * Math.sin(Mp - M + 2 * F) -
    0.00002 * Math.sin(Mp - M - 2 * F) -
    0.00002 * Math.sin(3 * Mp + M) +
    0.00002 * Math.sin(4 * Mp);

  const A1 = norm360(299.77 + 0.107408 * k - 0.009173 * T2) * DEG2RAD;
  const A2 = norm360(251.88 + 0.016321 * k) * DEG2RAD;
  const A3 = norm360(251.83 + 26.651886 * k) * DEG2RAD;
  const A4 = norm360(349.42 + 36.412478 * k) * DEG2RAD;
  const A5 = norm360(84.66 + 18.206239 * k) * DEG2RAD;
  const A6 = norm360(141.74 + 53.303771 * k) * DEG2RAD;
  const A7 = norm360(207.14 + 2.453732 * k) * DEG2RAD;
  const A8 = norm360(154.84 + 7.306860 * k) * DEG2RAD;
  const A9 = norm360(34.52 + 27.261239 * k) * DEG2RAD;
  const A10 = norm360(207.19 + 0.121824 * k) * DEG2RAD;
  const A11 = norm360(291.34 + 1.844379 * k) * DEG2RAD;
  const A12 = norm360(161.72 + 24.198154 * k) * DEG2RAD;
  const A13 = norm360(239.56 + 25.513099 * k) * DEG2RAD;
  const A14 = norm360(331.55 + 3.592518 * k) * DEG2RAD;

  const extra =
    0.000325 * Math.sin(A1) +
    0.000165 * Math.sin(A2) +
    0.000164 * Math.sin(A3) +
    0.000126 * Math.sin(A4) +
    0.000110 * Math.sin(A5) +
    0.000062 * Math.sin(A6) +
    0.000060 * Math.sin(A7) +
    0.000056 * Math.sin(A8) +
    0.000047 * Math.sin(A9) +
    0.000042 * Math.sin(A10) +
    0.000040 * Math.sin(A11) +
    0.000037 * Math.sin(A12) +
    0.000035 * Math.sin(A13) +
    0.000023 * Math.sin(A14);

  // Delta T 근사 (초 -> 일)
  const approxYear = 2000 + k / 12.3685;
  const deltaTSec = approxYear >= 2000 ? 64 + 0.45 * (approxYear - 2000) : 64 - 0.5 * (2000 - approxYear);
  return JDE + corr + extra - deltaTSec / 86400;
}

/**
 * UTC JD가 속하는 KST 날짜번호 (정수)
 */
function jdUtcToKstDayNum(jdUtc) {
  return Math.floor(jdUtc + KST_OFFSET_DAYS + 0.5);
}

/**
 * 특정 음력 연도(설날~다음 설날 전)의 월 목록 생성 (KST 천문 음력 규칙)
 * - 동지(270도)가 포함된 달이 음력 11월
 * - 두 동지 사이 13개 삭망월이 있으면 중기가 없는 첫 달이 윤달
 */
const lunarSuiCache = new Map();
function buildSuiFromWinterSolstice(wsYear) {
  if (lunarSuiCache.has(wsYear)) return lunarSuiCache.get(wsYear);

  const ws1 = findSolarTermJD(wsYear, 270);
  const ws2 = findSolarTermJD(wsYear + 1, 270);
  const ws1Day = jdUtcToKstDayNum(ws1);
  const ws2Day = jdUtcToKstDayNum(ws2);

  // ws1 직전/당일 합삭 k 찾기
  let k = Math.floor((wsYear + 11.5 / 12 - 2000) * 12.3685);
  while (jdUtcToKstDayNum(newMoonJD(k + 1)) <= ws1Day) k++;
  while (jdUtcToKstDayNum(newMoonJD(k)) > ws1Day) k--;

  // ws1 포함하는 달(m0)부터 ws2 포함하는 달까지 수집
  const months = [];
  let idx = k;
  while (true) {
    const startJd = newMoonJD(idx);
    const nextJd = newMoonJD(idx + 1);
    const startDay = jdUtcToKstDayNum(startJd);
    const nextDay = jdUtcToKstDayNum(nextJd);
    months.push({
      k: idx,
      startDay,
      length: nextDay - startDay,
      endDay: nextDay - 1
    });
    if (nextDay > ws2Day) break;
    idx++;
  }

  // months[0]은 wsYear 동지 포함(11월), 마지막은 wsYear+1 동지 포함(다음해 11월)
  // 두 동지 사이 달의 개수 = months.length - 1
  const hasLeap = months.length - 1 === 13;

  // 중기(30도 배수) 포함 여부 검사
  const majorTerms = [
    ...getYearSolarTerms(wsYear).filter((t) => t.type === 'jung'),
    ...getYearSolarTerms(wsYear + 1).filter((t) => t.type === 'jung')
  ].map((t) => ({ deg: t.deg, day: jdUtcToKstDayNum(t.jd) }));

  let leapAssigned = false;
  let monthNum = 11;
  let lunarYear = wsYear;

  const result = [];
  for (let i = 0; i < months.length - 1; i++) {
    const m = months[i];
    const hasMajor = majorTerms.some((t) => t.day >= m.startDay && t.day <= m.endDay);

    let isLeap = false;
    if (i > 0 && hasLeap && !leapAssigned && !hasMajor) {
      isLeap = true;
      leapAssigned = true;
    } else if (i > 0) {
      monthNum += 1;
      if (monthNum > 12) {
        monthNum = 1;
        lunarYear += 1;
      }
    }

    result.push({
      lunarYear,
      lunarMonth: monthNum,
      isLeap,
      startDay: m.startDay,
      endDay: m.endDay,
      length: m.length
    });
  }

  lunarSuiCache.set(wsYear, result);
  return result;
}

/**
 * 양력 -> 음력 변환 (KST)
 */
export function solarToLunar(year, month, day) {
  const dayNum = kstDayNumber(year, month, day);
  for (const wsYear of [year - 1, year, year - 2]) {
    const months = buildSuiFromWinterSolstice(wsYear);
    for (const m of months) {
      if (dayNum >= m.startDay && dayNum <= m.endDay) {
        return {
          year: m.lunarYear,
          month: m.lunarMonth,
          day: dayNum - m.startDay + 1,
          isLeap: m.isLeap,
          monthLength: m.length
        };
      }
    }
  }
  throw new Error(`음력 변환 실패: ${year}-${month}-${day}`);
}

/**
 * 음력 -> 양력 변환 (KST)
 */
export function lunarToSolar(lunarYear, lunarMonth, lunarDay, isLeap = false) {
  const candidates = [
    ...buildSuiFromWinterSolstice(lunarYear - 1),
    ...buildSuiFromWinterSolstice(lunarYear)
  ];
  const found = candidates.find(
    (m) => m.lunarYear === lunarYear && m.lunarMonth === lunarMonth && m.isLeap === isLeap
  );
  if (!found) {
    // 윤달이 없는 해에 윤달 체크된 경우 평달 안내
    if (isLeap) {
      throw new Error(`${lunarYear}년 음력 ${lunarMonth}월은 윤달이 없습니다.`);
    }
    throw new Error(`유효하지 않은 음력 날짜입니다: ${lunarYear}-${lunarMonth}-${lunarDay}`);
  }
  if (lunarDay < 1 || lunarDay > found.length) {
    throw new Error(`${lunarYear}년 음력 ${lunarMonth}월${isLeap ? '(윤)' : ''}은 ${found.length}일까지입니다.`);
  }
  const dayNum = found.startDay + lunarDay - 1;
  return dayNumberToKstDate(dayNum);
}

/**
 * 60갑자 인덱스 -> 간지 객체
 */
export function indexToGanZhi(idx60) {
  const i = ((idx60 % 60) + 60) % 60;
  const stemIdx = i % 10;
  const branchIdx = i % 12;
  return {
    index: i,
    stemIdx,
    branchIdx,
    stem: HEAVENLY_STEMS[stemIdx],
    branch: EARTHLY_BRANCHES[branchIdx],
    stemKo: HEAVENLY_STEMS_KO[stemIdx],
    branchKo: EARTHLY_BRANCHES_KO[branchIdx],
    hanja: HEAVENLY_STEMS[stemIdx] + EARTHLY_BRANCHES[branchIdx],
    ko: HEAVENLY_STEMS_KO[stemIdx] + EARTHLY_BRANCHES_KO[branchIdx]
  };
}

/**
 * 간지 인덱스 쌍 -> 간지 객체
 */
export function pairToGanZhi(stemIdx, branchIdx) {
  const s = ((stemIdx % 10) + 10) % 10;
  const b = ((branchIdx % 12) + 12) % 12;
  // 60갑자 인덱스 역산
  let idx60 = 0;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === s && i % 12 === b) {
      idx60 = i;
      break;
    }
  }
  return indexToGanZhi(idx60);
}

/**
 * 연도(사주 연도) -> 년주
 */
export function yearToGanZhi(sajuYear) {
  return indexToGanZhi(sajuYear - 4);
}

/**
 * 양력 KST 날짜 -> 일주 (정밀 JDN 기반: 2000-01-01 = 戊午(54), 2024-01-01 = 甲子(0))
 */
export function solarDateToDayGanZhi(year, month, day) {
  const jdn = kstDayNumber(year, month, day);
  return indexToGanZhi(jdn + 49);
}
