#!/usr/bin/env node
/**
 * 액제당(厄除堂) 한약방 — CLI 도구
 * 사용 예:
 *   node src/cli.js --birth 1990-06-18 --time 12:10 --year 2026
 *   node src/cli.js --birth 1995-11-24 --budget free --outdoor home --no-needles
 *   node src/cli.js (인자 없이 실행 시 대화형 문진 모드)
 */

import readline from 'node:readline/promises';
import fs from 'node:fs/promises';
import { stdin as input, stdout as output } from 'node:process';
import { runFullDiagnosis } from './engine/index.js';

function parseArgs(argv) {
  const args = {
    calendar: 'solar',
    isLeap: false,
    unknownTime: false,
    year: 2027,
    pack: 'auto',
    pace: 'relaxed',
    budget: 'any',
    outdoor: 'any',
    avoidNeedles: false,
    json: false,
    out: null,
    help: false
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') args.help = true;
    else if (a === '--birth' || a === '-b') args.birth = argv[++i];
    else if (a === '--time' || a === '-t') args.time = argv[++i];
    else if (a === '--lunar') args.calendar = 'lunar';
    else if (a === '--leap') args.isLeap = true;
    else if (a === '--unknown-time') args.unknownTime = true;
    else if (a === '--year' || a === '-y') args.year = Number(argv[++i]);
    else if (a === '--pack' || a === '-p') {
      const v = argv[++i];
      args.pack = v === 'auto' || v === 'extra' ? v : Number(v);
    }
    else if (a === '--pace') args.pace = argv[++i];
    else if (a === '--budget') args.budget = argv[++i];
    else if (a === '--outdoor') args.outdoor = argv[++i];
    else if (a === '--no-needles') args.avoidNeedles = true;
    else if (a === '--json') args.json = true;
    else if (a === '--out' || a === '-o') args.out = argv[++i];
  }
  return args;
}

function printHelp() {
  console.log(`
액제당(厄除堂) 한약방 (연말 종합 액땜 처방 CLI)

사용법:
  node src/cli.js [옵션]

옵션:
  -b, --birth YYYY-MM-DD   생년월일 (생략 시 대화형 문진 실행)
  -t, --time HH:MM         태어난 시각 (예: 14:30)
      --unknown-time       태어난 시각 모름
      --lunar              음력 생일 입력
      --leap               음력 윤달 여부
  -y, --year YYYY          볼 연도 (기본: 2027 정미년, 자유 지정)
  -p, --pack auto|extra|N  첩 수 (기본: auto 최소 효율)
      --pace relaxed|weekend|month|oneday  일정 페이스 (기본: relaxed 하루 1첩)
      --budget free|low|any   주머니 사정 (기본: any)
      --outdoor home|nearby|any  움직일 형편 (기본: any)
      --no-needles         헌혈·주사·침(바늘) 빼기
      --json               JSON 형식으로 출력
  -o, --out FILE           처방전을 Markdown 파일로 저장
  -h, --help               도움말 출력
`);
}

export function formatMarkdownReport(result) {
  const { saju, hazards, vaccine } = result;
  const p = saju.pillars;
  const core = hazards.coreHazards;
  const lines = [];

  lines.push(`# 액제당(厄除堂) 한약방 처방전`);
  lines.push(`- **처방**: ${vaccine.formulaName} (\`${vaccine.lotNumber}\`)`);
  lines.push(
    `- **사주**: 시주 ${p.hour ? p.hour.hanja : '미상'} | 일주 ${p.day.hanja} | 월주 ${p.month.hanja} | 년주 ${p.year.hanja} × ${saju.meta.targetYear} 세운 ${saju.seun.hanja} (${saju.meta.zodiac}띠)`
  );
  lines.push('');
  lines.push(`## 한의사 진맥 소견`);
  lines.push(`> “${hazards.overallGrade.summary}”`);
  lines.push('');
  lines.push(`### 올해 조심할 핵심 탈 (${core.length}가지)`);
  for (const h of core) {
    const cov = vaccine.coverage.byHazard[h.id];
    lines.push(`- **${h.name}** (처방 시 ${cov.protectionPct}% 덜어냄): “${h.doctorLine}”`);
  }
  lines.push('');
  lines.push(`## 나눠 치를 액땜 첩약 (${vaccine.schedule.paceLabel})`);
  lines.push(`- 하루 최대 **${vaccine.schedule.maxDayDurationText}** · 핵심 탈 **${vaccine.coverage.coreProtectionPct}%** 덜어냄`);
  lines.push('');
  for (const session of vaccine.schedule.sessions) {
    lines.push(`### ${session.title}`);
    for (const rx of session.items) {
      const tags = rx.matchedHazards.slice(0, 3).map((m) => `${m.shortName}(${m.effPct}%)`).join(', ');
      lines.push(`- **${rx.name}** (${rx.vaccineCode} · ${rx.locationLabel} · ${rx.costLabel} · 약 ${rx.durationMin}분)`);
      lines.push(`  - 달래는 탈: ${tags}`);
      lines.push(`  - 한의사 한마디: “${rx.mulsangWhy}”`);
      lines.push(`  - 요령: ${rx.actionTip}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

function printConsoleReport(result) {
  const { saju, hazards, vaccine } = result;
  const p = saju.pillars;
  const core = hazards.coreHazards;

  console.log('\n══════════════════════════════════════════════════════════════════');
  console.log(` 🏮 액제당(厄除堂) 한약방 처방전  [${vaccine.lotNumber}] · 유효기간: 1년`);
  console.log('══════════════════════════════════════════════════════════════════');
  console.log(
    ` 손님 사주 : [시] ${p.hour ? p.hour.hanja : '미상'}  [일] ${p.day.hanja}  [월] ${p.month.hanja}  [년] ${p.year.hanja}  ×  [${saju.meta.targetYear}] ${saju.seun.hanja} (${saju.meta.zodiac}띠)`
  );
  if (saju.samjae?.active) console.log(` 삼재 참고 : ⚠ ${saju.samjae.stage}`);

  console.log(`\n── [진맥 소견] 올해 내게 걸린 액운과 대응 행동 (${core.length}가지) ───────────`);
  console.log(` “${hazards.overallGrade.summary}”\n`);
  for (const h of core) {
    const cov = vaccine.coverage.byHazard[h.id];
    const actions = cov.contributors.map((ct) => ct.shortName).join(' · ') || '보강 처방 권장';
    console.log(` • ${h.name}`);
    console.log(`   “${h.doctorLine}”`);
    console.log(`   → 대응 행동: ${actions}`);
  }

  console.log(`\n── [액땜 첩약] ${vaccine.schedule.paceShortLabel} (하루 최대 ${vaccine.schedule.maxDayDurationText}) ────────`);
  console.log(` “${vaccine.schedule.paceDesc}”\n`);

  for (const session of vaccine.schedule.sessions) {
    console.log(` ▸ ${session.title}`);
    for (const rx of session.items) {
      const tags = rx.matchedHazards.slice(0, 3).map((m) => `${m.shortName} ${m.effPct}%`).join(' · ');
      console.log(`   • ${rx.name}  (${rx.vaccineCode} · ${rx.tradition} · ${rx.costLabel} · 약 ${rx.durationMin}분)`);
      console.log(`     달래는 탈: ${tags}`);
      console.log(`     처방: “${rx.mulsangWhy}”`);
    }
    console.log('');
  }
  console.log('══════════════════════════════════════════════════════════════════\n');
}

async function interactivePrompt() {
  const rl = readline.createInterface({ input, output });
  try {
    console.log('\n🏮 어서 오게나, 액제당(厄除堂) 한약방일세. 몇 가지만 일러주게.\n');
    const birthStr = (await rl.question('1. 생년월일이 어떻게 되나? (예: 1993-08-15): ')).trim();
    const calAns = (await rl.question('2. 양력인가 음력인가? [1: 양력(기본) / 2: 음력]: ')).trim();
    const calendar = calAns === '2' ? 'lunar' : 'solar';
    let isLeap = false;
    if (calendar === 'lunar') {
      const leapAns = (await rl.question('   윤달에 태어났나? [y/N]: ')).trim().toLowerCase();
      isLeap = leapAns === 'y';
    }
    const timeStr = (await rl.question('3. 태어난 시각은 아나? (예: 14:30, 모르면 그냥 엔터): ')).trim();
    const yearStr = (await rl.question('4. 어느 해 운을 볼까요? (기본 2027 정미년, 다른 연도 입력 가능): ')).trim();
    const packStr = (await rl.question('5. 처방 분량은요? [1: 꼭 필요한 만큼(기본) / 2: 조금 더 든든히]: ')).trim();
    const needleAns = (await rl.question('6. 헌혈·침·주사(바늘)는 빼드릴까요? [y/N]: ')).trim().toLowerCase();

    return {
      birth: birthStr || '1993-08-15',
      calendar,
      isLeap,
      time: timeStr || null,
      unknownTime: !timeStr,
      year: yearStr ? Number(yearStr) : 2027,
      pack: packStr === '2' ? 'extra' : 'auto',
      pace: 'relaxed',
      budget: 'any',
      outdoor: 'any',
      avoidNeedles: needleAns === 'y'
    };
  } finally {
    rl.close();
  }
}

async function main() {
  let args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }
  if (!args.birth) {
    args = { ...args, ...(await interactivePrompt()) };
  }

  const [y, m, d] = args.birth.split(/[-./]/).map(Number);
  if (!y || !m || !d) {
    console.error('어허, 생년월일은 1993-08-15 처럼 적어주게나.');
    process.exit(1);
  }

  let hour = 12;
  let minute = 0;
  let unknownTime = args.unknownTime;
  if (args.time) {
    const [hh, mm] = args.time.split(':').map(Number);
    if (Number.isNaN(hh)) {
      console.error('시각은 14:30 처럼 적어주게나.');
      process.exit(1);
    }
    hour = hh;
    minute = Number.isNaN(mm) ? 0 : mm;
    unknownTime = false;
  } else if (!args.time && !args.unknownTime && process.argv.includes('--birth')) {
    unknownTime = true;
  }

  const result = runFullDiagnosis(
    {
      year: y,
      month: m,
      day: d,
      calendar: args.calendar,
      isLeap: args.isLeap,
      hour,
      minute,
      unknownTime,
      targetYear: args.year
    },
    {
      packSize: args.pack,
      pace: args.pace,
      budget: args.budget,
      outdoor: args.outdoor,
      avoidNeedles: args.avoidNeedles
    }
  );

  if (args.out) {
    const md = formatMarkdownReport(result);
    await fs.writeFile(args.out, md, 'utf-8');
    console.log(`✅ 처방전을 파일로 챙겨두었네: ${args.out}`);
  }

  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printConsoleReport(result);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error('실행 오류:', err.message);
    process.exit(1);
  });
}
