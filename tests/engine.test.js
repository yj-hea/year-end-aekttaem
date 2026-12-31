import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  solarDateToDayGanZhi,
  yearToGanZhi,
  lunarToSolar,
  solarToLunar,
  getYearSolarTerms
} from '../src/engine/calendar.js';
import { runFullDiagnosis, REMEDY_CATALOG } from '../src/engine/index.js';
import { createServer } from '../src/server.js';

test('천문 만세력: 기준일 60갑자 일주 및 연주 정확성', () => {
  assert.equal(solarDateToDayGanZhi(1900, 1, 1).hanja, '甲戌');
  assert.equal(solarDateToDayGanZhi(2000, 1, 1).hanja, '戊午');
  assert.equal(solarDateToDayGanZhi(2024, 1, 1).hanja, '甲子');
  assert.equal(yearToGanZhi(1984).hanja, '甲子');
  assert.equal(yearToGanZhi(2026).hanja, '丙午');
  assert.equal(yearToGanZhi(2027).hanja, '丁未');
});

test('음력↔양력 변환: 설날·추석 및 윤달 왕복 정확성', () => {
  assert.deepEqual(lunarToSolar(2024, 1, 1), { year: 2024, month: 2, day: 10 });
  assert.deepEqual(lunarToSolar(2025, 1, 1), { year: 2025, month: 1, day: 29 });
  assert.deepEqual(lunarToSolar(2026, 1, 1), { year: 2026, month: 2, day: 17 });
  assert.deepEqual(lunarToSolar(2026, 8, 15), { year: 2026, month: 9, day: 25 });
  assert.deepEqual(lunarToSolar(2025, 6, 1, true), { year: 2025, month: 7, day: 25 });

  // 왕복 변환 확인
  const lunar = solarToLunar(2025, 7, 25);
  assert.equal(lunar.year, 2025);
  assert.equal(lunar.month, 6);
  assert.equal(lunar.day, 1);
  assert.equal(lunar.isLeap, true);
});

test('절기 경계: 입춘 전/후 년주 및 월주 전환 정확성', () => {
  const ipchun2026 = getYearSolarTerms(2026).find((t) => t.name === '입춘');
  assert.equal(ipchun2026.kst.month, 2);
  assert.equal(ipchun2026.kst.day, 4);

  // 입춘 전날(2026-02-03 12:00)은 乙巳년 己丑월
  const before = runFullDiagnosis({ year: 2026, month: 2, day: 3, hour: 12, minute: 0, targetYear: 2026 });
  assert.equal(before.saju.pillars.year.hanja, '乙巳');
  assert.equal(before.saju.pillars.month.hanja, '己丑');

  // 입춘 당일 정오(2026-02-04 12:00)는 丙午년 庚寅월
  const after = runFullDiagnosis({ year: 2026, month: 2, day: 4, hour: 12, minute: 0, targetYear: 2026 });
  assert.equal(after.saju.pillars.year.hanja, '丙午');
  assert.equal(after.saju.pillars.month.hanja, '庚寅');
});

test('세운 상호작용: 1995 을해생 2026 눌삼재 및 1984 갑자생 자오충 검출', () => {
  const r1995 = runFullDiagnosis({ year: 1995, month: 11, day: 24, hour: 16, minute: 40, targetYear: 2026 });
  assert.equal(r1995.saju.samjae?.active, true);
  assert.match(r1995.saju.samjae.stage, /눌삼재/);

  const r1984 = runFullDiagnosis({ year: 1984, month: 12, day: 15, hour: 0, minute: 20, targetYear: 2026 });
  const hasJaOChung = r1984.saju.interactions.some((i) => i.type === '지지충' && i.pair === '子-午');
  assert.equal(hasJaOChung, true);
});

test('혼합백신 최적화: 핵심 탈 2~4개 엄선 및 제약조건(공짜·집콕·바늘제외) 준수', () => {
  const birth = { year: 1990, month: 6, day: 18, hour: 12, minute: 10, targetYear: 2026 };

  // 표준 4첩 처방 & 핵심 탈 2~4개 엄선 & 풍부한 액땜 행동 카탈로그 확인
  assert.ok(REMEDY_CATALOG.length >= 45, '액땜 행동 카탈로그가 45종 이상이어야 함');
  const standard = runFullDiagnosis(birth, { packSize: 4, budget: 'any', outdoor: 'any', avoidNeedles: false });
  assert.ok(
    standard.hazards.coreHazards.length >= 2 && standard.hazards.coreHazards.length <= 4,
    '핵심 탈은 2~4개로 엄선되어야 함'
  );
  assert.equal(standard.vaccine.prescriptions.length, 4);
  assert.ok(standard.vaccine.coverage.coreProtectionPct >= 80, '표준 4첩은 핵심 탈 80% 이상 방어해야 함');

  // 집콕 + 공짜 + 바늘 제외 제약
  const homeFree = runFullDiagnosis(birth, { packSize: 4, budget: 'free', outdoor: 'home', avoidNeedles: true });
  assert.equal(homeFree.vaccine.prescriptions.length, 4);
  for (const rx of homeFree.vaccine.prescriptions) {
    assert.equal(rx.costLevel, 'free');
    assert.equal(rx.locationLevel, 'home');
    assert.equal(rx.involvesNeedles, false);
  }
});

test('분할 접종 스케줄러: 기본 하루 1개 분산 및 주말 이틀 헌혈·사우나 자동 분리', () => {
  const birth = { year: 1990, month: 6, day: 18, hour: 12, minute: 10, targetYear: 2026 };

  // 기본(relaxed): 하루 1개씩 5회 분할
  const relaxed = runFullDiagnosis(birth, { packSize: 5 });
  assert.equal(relaxed.vaccine.schedule.pace, 'relaxed');
  assert.equal(relaxed.vaccine.schedule.sessionCount, 5);
  assert.ok(relaxed.vaccine.schedule.sessions.every((s) => s.items.length === 1));

  // 주말 이틀(weekend): 헌혈과 대중목욕탕이 같은 날에 배치되지 않음
  const weekend = runFullDiagnosis(birth, { packSize: 5, pace: 'weekend' });
  assert.equal(weekend.vaccine.schedule.sessionCount, 2);
  for (const s of weekend.vaccine.schedule.sessions) {
    const ids = s.items.map((i) => i.id);
    assert.ok(
      !(ids.includes('blood_donation') && ids.includes('public_bath_cold')),
      '헌혈과 대중목욕탕·사우나는 서로 다른 날에 배치되어야 함'
    );
  }

  // 하루 집중(oneday): 경고 안내 생성 확인
  const oneday = runFullDiagnosis(birth, { packSize: 5, pace: 'oneday' });
  assert.equal(oneday.vaccine.schedule.sessionCount, 1);
  assert.ok(oneday.vaccine.schedule.warnings.length >= 1);
});

test('태어난 시간 모름 및 음력 입력 처리', () => {
  const res = runFullDiagnosis({
    year: 1992,
    month: 5,
    day: 10,
    calendar: 'lunar',
    isLeap: false,
    unknownTime: true,
    targetYear: 2026
  });
  assert.equal(res.saju.pillars.hour, null);
  assert.ok(res.hazards.coreHazards.length >= 2 && res.hazards.coreHazards.length <= 4);
  assert.equal(res.vaccine.prescriptions.length, 4);
});

test('HTTP 서버: 정적 파일·엔진 모듈 및 /api/diagnose 정상 응답', async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    // 1) index.html
    const htmlRes = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /액제당\(厄除堂\) 한약방/);

    // 2) 브라우저용 ESM 엔진 서빙
    const engRes = await fetch(`http://127.0.0.1:${port}/engine/index.js`);
    assert.equal(engRes.status, 200);

    // 3) POST /api/diagnose
    const apiRes = await fetch(`http://127.0.0.1:${port}/api/diagnose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        birth: { year: 1993, month: 8, day: 15, hour: 14, minute: 30, targetYear: 2026 },
        options: { packSize: 5 }
      })
    });
    assert.equal(apiRes.status, 200);
    const data = await apiRes.json();
    assert.equal(data.saju.seun.hanja, '丙午');
    assert.equal(data.vaccine.prescriptions.length, 5);
  } finally {
    server.close();
  }
});
