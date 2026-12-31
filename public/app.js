/**
 * 액제당(厄除堂) 한약방 — 인터랙티브 클라이언트 앱
 */

import {
  yearToGanZhi,
  runFullDiagnosis,
  computeCoverage,
  buildVaccinationSchedule,
  ELEMENTS,
  ELEMENTS_HANJA,
  ELEMENT_COLORS,
  SHICHEN_LIST,
  REMEDY_CATALOG,
  HAZARD_MAP
} from './engine/index.js';

const STORAGE_KEY = 'year-end-aekttaem-progress-v4';

const state = {
  birthInput: null,
  userName: '',
  options: {
    pace: 'relaxed',
    packSize: 'auto',
    budget: 'any',
    outdoor: 'any',
    avoidNeedles: false
  },
  diagnosis: null,
  activePrescriptions: [],
  completedIds: new Set(),
  openSwapId: null
};

const PRESETS = {
  '1990': {
    userName: '김병오',
    year: 1990,
    month: 6,
    day: 18,
    calendar: 'solar',
    isLeap: false,
    timeMode: 'exact',
    hour: 12,
    minute: 10,
    targetYear: 2027
  },
  '1995': {
    userName: '이삼재',
    year: 1995,
    month: 11,
    day: 24,
    calendar: 'solar',
    isLeap: false,
    timeMode: 'exact',
    hour: 16,
    minute: 40,
    targetYear: 2027
  },
  '1984': {
    userName: '박갑자',
    year: 1984,
    month: 12,
    day: 15,
    calendar: 'solar',
    isLeap: false,
    timeMode: 'exact',
    hour: 0,
    minute: 20,
    targetYear: 2027
  }
};

const el = {
  form: document.getElementById('intake-form'),
  userName: document.getElementById('user-name'),
  targetYear: document.getElementById('target-year'),
  targetYearGanji: document.getElementById('target-year-ganji'),
  birthYear: document.getElementById('birth-year'),
  birthMonth: document.getElementById('birth-month'),
  birthDay: document.getElementById('birth-day'),
  leapWrap: document.getElementById('leap-wrap'),
  isLeap: document.getElementById('is-leap'),
  timeMode: document.getElementById('time-mode'),
  exactTimeInputs: document.getElementById('exact-time-inputs'),
  birthHour: document.getElementById('birth-hour'),
  birthMinute: document.getElementById('birth-minute'),
  shichenSelect: document.getElementById('shichen-select'),
  koreanSolarTime: document.getElementById('korean-solar-time'),
  avoidNeedles: document.getElementById('avoid-needles'),
  formError: document.getElementById('form-error'),
  resultsRoot: document.getElementById('results-root'),
  summaryBanner: document.getElementById('summary-banner'),
  sajuMetaSummary: document.getElementById('saju-meta-summary'),
  sajuGrid: document.getElementById('saju-grid'),
  elementsChart: document.getElementById('elements-chart'),
  signalsList: document.getElementById('signals-list'),
  hazardGradeBox: document.getElementById('hazard-grade-box'),
  hazardsList: document.getElementById('hazards-list'),
  liveFilterBar: document.getElementById('live-filter-bar'),
  rxList: document.getElementById('rx-list'),
  certificateSheet: document.getElementById('certificate-sheet'),
  btnDownloadIcs: document.getElementById('btn-download-ics'),
  btnCopyMd: document.getElementById('btn-copy-md'),
  btnDownloadMd: document.getElementById('btn-download-md'),
  btnPrint: document.getElementById('btn-print'),
  toast: document.getElementById('toast')
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.toast.classList.add('hidden'), 2600);
}

function getStorageKeyForChart() {
  if (!state.diagnosis) return null;
  const s = state.diagnosis.saju;
  return `${STORAGE_KEY}:${s.meta.solarDate.year}-${s.meta.solarDate.month}-${s.meta.solarDate.day}-${s.meta.targetYear}`;
}

function loadCompletedIds() {
  const key = getStorageKeyForChart();
  if (!key) return new Set();
  try {
    const raw = localStorage.getItem(key);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveCompletedIds() {
  const key = getStorageKeyForChart();
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify([...state.completedIds]));
  } catch {
    // ignore
  }
}

function initShichenSelect() {
  el.shichenSelect.innerHTML = SHICHEN_LIST.map(
    (s) => `<option value="${s.branchIdx}">${s.label} (${s.range})</option>`
  ).join('');
}

function syncOptionChipUI(container) {
  container.querySelectorAll('.chip-row').forEach((row) => {
    const optName = row.dataset.opt;
    const current = String(state.options[optName]);
    row.querySelectorAll('.opt-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.val === current);
    });
  });
}

function updateTargetYearGanji() {
  const y = Number(el.targetYear.value);
  if (y >= 1900 && y <= 2100) {
    const gz = yearToGanZhi(y);
    el.targetYearGanji.textContent = `${gz.ko}년 (${gz.hanja})`;
  } else {
    el.targetYearGanji.textContent = '연도 확인';
  }
}

function bindIntakeEvents() {
  el.targetYear.addEventListener('input', updateTargetYearGanji);
  document.querySelectorAll('[data-year]').forEach((btn) => {
    btn.addEventListener('click', () => {
      el.targetYear.value = btn.dataset.year;
      updateTargetYearGanji();
    });
  });

  el.form.querySelectorAll('input[name="calendar"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      const isLunar = radio.value === 'lunar' && radio.checked;
      el.leapWrap.classList.toggle('hidden', !isLunar);
      if (!isLunar) el.isLeap.checked = false;
    });
  });

  el.timeMode.addEventListener('change', () => {
    const mode = el.timeMode.value;
    el.exactTimeInputs.classList.toggle('hidden', mode !== 'exact');
    el.shichenSelect.classList.toggle('hidden', mode !== 'shichen');
  });

  el.form.querySelectorAll('.chip-row .opt-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const optName = btn.parentElement.dataset.opt;
      state.options[optName] = btn.dataset.val;
      syncOptionChipUI(el.form);
      if (state.diagnosis) {
        recomputePrescription();
      }
    });
  });

  el.avoidNeedles.addEventListener('change', () => {
    state.options.avoidNeedles = el.avoidNeedles.checked;
    if (state.diagnosis) {
      recomputePrescription();
    }
  });

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      el.userName.value = p.userName;
      el.targetYear.value = String(p.targetYear);
      updateTargetYearGanji();
      el.birthYear.value = p.year;
      el.birthMonth.value = p.month;
      el.birthDay.value = p.day;
      el.form.querySelector(`input[name="calendar"][value="${p.calendar}"]`).checked = true;
      el.leapWrap.classList.add('hidden');
      el.isLeap.checked = false;
      el.timeMode.value = p.timeMode;
      el.exactTimeInputs.classList.remove('hidden');
      el.shichenSelect.classList.add('hidden');
      el.birthHour.value = p.hour;
      el.birthMinute.value = p.minute;
      executeDiagnosis();
    });
  });

  el.form.addEventListener('submit', (e) => {
    e.preventDefault();
    executeDiagnosis();
  });

  el.btnPrint.addEventListener('click', () => window.print());
  el.btnCopyMd.addEventListener('click', async () => {
    const md = buildMarkdownExport();
    try {
      await navigator.clipboard.writeText(md);
      showToast('처방전을 복사해 두었네. 편한 곳에 붙여두게.');
    } catch {
      showToast('복사가 안 되는 환경이구먼. 파일 저장을 이용해 보게.');
    }
  });
  el.btnDownloadMd.addEventListener('click', () => {
    const md = buildMarkdownExport();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `액제당_처방전_${state.diagnosis.vaccine.lotNumber}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('처방전 파일을 챙겨주었네.');
  });
  el.btnDownloadIcs.addEventListener('click', () => {
    const ics = buildIcsExport();
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `액제당_일정_${state.diagnosis.vaccine.lotNumber}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('달력 일정(.ics)을 내려받았네. 캘린더에 넣어두고 잊지 말게나.');
  });
}

function readBirthInputFromForm() {
  const calendar = el.form.querySelector('input[name="calendar"]:checked').value;
  const year = Number(el.birthYear.value);
  const month = Number(el.birthMonth.value);
  const day = Number(el.birthDay.value);
  const isLeap = calendar === 'lunar' && el.isLeap.checked;
  const targetYear = Number(el.targetYear.value);
  const timeMode = el.timeMode.value;

  let hour = 12;
  let minute = 0;
  let unknownTime = false;

  if (timeMode === 'unknown') {
    unknownTime = true;
  } else if (timeMode === 'shichen') {
    const sc = SHICHEN_LIST[Number(el.shichenSelect.value)];
    hour = sc.defaultHour;
    minute = sc.defaultMinute;
  } else {
    hour = Number(el.birthHour.value);
    minute = Number(el.birthMinute.value || 0);
  }

  return {
    year,
    month,
    day,
    calendar,
    isLeap,
    hour,
    minute,
    unknownTime,
    useKoreanSolarTime: el.koreanSolarTime.checked,
    targetYear
  };
}

function executeDiagnosis() {
  el.formError.classList.add('hidden');
  try {
    state.birthInput = readBirthInputFromForm();
    state.userName = el.userName.value.trim();
    state.options.avoidNeedles = el.avoidNeedles.checked;

    const diagnosis = runFullDiagnosis(state.birthInput, state.options);
    state.diagnosis = diagnosis;
    state.activePrescriptions = [...diagnosis.vaccine.prescriptions];
    state.completedIds = loadCompletedIds();
    state.openSwapId = null;

    el.resultsRoot.classList.remove('hidden');
    renderAll();
    el.summaryBanner.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    el.formError.textContent = err.message || '생년월일시를 다시 확인해 주세요.';
    el.formError.classList.remove('hidden');
  }
}

function recomputePrescription() {
  if (!state.birthInput) return;
  const diagnosis = runFullDiagnosis(state.birthInput, state.options);
  state.diagnosis = diagnosis;
  state.activePrescriptions = [...diagnosis.vaccine.prescriptions];
  state.openSwapId = null;
  syncOptionChipUI(el.form);
  el.avoidNeedles.checked = state.options.avoidNeedles;
  renderAll();
}

function getCoreHazards() {
  return state.diagnosis.hazards.coreHazards || state.diagnosis.hazards.profile.slice(0, 3);
}

function getCurrentCoverage() {
  return computeCoverage(state.activePrescriptions, state.diagnosis.hazards.profile, getCoreHazards());
}

function getCurrentSchedule() {
  return buildVaccinationSchedule(state.activePrescriptions, state.options.pace);
}

function renderAll() {
  renderSummaryBanner();
  renderHazardsSection();
  renderLiveFilterBar();
  renderPrescriptionSection();
  renderSajuSection();
  renderCertificate();
}

function renderSummaryBanner() {
  const { saju, vaccine } = state.diagnosis;
  const coreHazards = getCoreHazards();
  const schedule = getCurrentSchedule();
  const doneCount = state.activePrescriptions.filter((r) => state.completedIds.has(r.id)).length;
  const totalCount = state.activePrescriptions.length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const caller = state.userName ? `${state.userName} 님` : '자네';
  const statusText =
    doneCount === 0
      ? '아래 처방을 하나씩 치르며 표시해 보게. 천천히 해도 충분하네.'
      : doneCount === totalCount
        ? `허허, 장하네! ${saju.meta.targetYear}년 액땜을 남김없이 다 치렀구먼. 이제 맘 편히 새해를 맞게나.`
        : `지금까지 ${totalCount}첩 중 ${doneCount}첩 치렀구먼. 잘 해내고 있네.`;

  const coreNames = coreHazards.map((h) => h.shortName).join(' · ');

  el.summaryBanner.innerHTML = `
    <div class="hero-grid">
      <div>
        <span class="lot-pill">${escapeHtml(vaccine.lotNumber)} · ${escapeHtml(schedule.paceShortLabel)}</span>
        <h2>“${escapeHtml(caller)}, 올해는 이 기운들만 미리 달래고 넘어가게.”</h2>
        <p class="hero-sub">
          <strong>${escapeHtml(coreNames)}</strong> 기운에 맞춰 ${totalCount}첩을 지어두었네.
          하루 최대 ${escapeHtml(schedule.maxDayDurationText)} 정도면 넉넉하니 무리하지 말게나.
        </p>
      </div>
      <div class="immunity-box">
        <div class="immunity-head">
          <span class="title">첩약 실천 현황</span>
          <span class="pct">${doneCount} / ${totalCount}첩</span>
        </div>
        <div class="immunity-track">
          <div class="immunity-fill" style="width:${progressPct}%"></div>
        </div>
        <p class="immunity-desc">${escapeHtml(statusText)}</p>
      </div>
    </div>
  `;
}

function renderHazardsSection() {
  const { hazards } = state.diagnosis;
  const coreHazards = getCoreHazards();
  const cov = getCurrentCoverage();

  el.hazardGradeBox.className = `grade-callout grade-${hazards.overallGrade.code}`;
  el.hazardGradeBox.innerHTML = `
    <div>
      <strong>한의사 소견 — “${escapeHtml(hazards.overallGrade.title)}”</strong>
      <div class="muted" style="margin-top:4px">${escapeHtml(hazards.overallGrade.summary)}</div>
    </div>
  `;

  el.hazardsList.innerHTML = coreHazards
    .map((h) => {
      const c = cov.byHazard[h.id];
      const contributors = [...c.contributors].sort((a, b) => b.eff - a.eff);
      const remedyChipsHtml =
        contributors.length > 0
          ? contributors
              .map(
                (ct) => `
                  <button type="button" class="remedy-link-chip" data-jump-rx="${ct.id}">
                    <span>${escapeHtml(ct.shortName)}</span>
                  </button>
                `
              )
              .join('')
          : `<span class="muted">아래 처방에서 맞는 행동으로 바꿔 보강해 보게.</span>`;

      return `
        <article class="hazard-item" style="border-left: 4px solid ${h.color}">
          <div class="hazard-top">
            <div class="hazard-title-wrap">
              <span class="ag-code">${escapeHtml(h.antigenCode)}</span>
              <span class="hazard-name">${escapeHtml(h.name)}</span>
            </div>
            <div class="hazard-scores">
              <span class="prot-pill">${escapeHtml(h.levelLabel)}</span>
            </div>
          </div>
          <p class="hazard-reason">“${escapeHtml(h.doctorLine || h.reasons[0])}”</p>
          <p class="hazard-principle"><strong>물상 요령:</strong> ${escapeHtml(h.mulsangPrinciple)}</p>
          <div class="hazard-remedy-map">
            <span class="map-label">→ 이 행동으로 달래게</span>
            <div class="map-chips">${remedyChipsHtml}</div>
          </div>
        </article>
      `;
    })
    .join('');

  el.hazardsList.querySelectorAll('[data-jump-rx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.jumpRx;
      const card = el.rxList.querySelector(`[data-rx-id="${targetId}"]`);
      if (!card) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.add('is-flash');
      setTimeout(() => card.classList.remove('is-flash'), 1600);
    });
  });
}

function renderLiveFilterBar() {
  el.liveFilterBar.innerHTML = `
    <div class="opt-group">
      <span class="opt-title">일정 페이스</span>
      <div class="chip-row" data-opt="pace">
        <button type="button" class="opt-chip" data-val="relaxed">여유롭게 나눠서 할게요</button>
        <button type="button" class="opt-chip" data-val="weekend">주말 이틀에 할게요</button>
        <button type="button" class="opt-chip" data-val="month">한 달 천천히 할게요</button>
        <button type="button" class="opt-chip" data-val="oneday">하루에 몰아서 할게요</button>
      </div>
    </div>
    <div class="opt-group">
      <span class="opt-title">처방 분량</span>
      <div class="chip-row" data-opt="packSize">
        <button type="button" class="opt-chip" data-val="auto">꼭 필요한 만큼만 할게요</button>
        <button type="button" class="opt-chip" data-val="extra">조금 더 든든히 할게요</button>
      </div>
    </div>
    <div class="opt-group">
      <span class="opt-title">비용</span>
      <div class="chip-row" data-opt="budget">
        <button type="button" class="opt-chip" data-val="any">상관없어요</button>
        <button type="button" class="opt-chip" data-val="low">3만 원 이하로 할게요</button>
        <button type="button" class="opt-chip" data-val="free">무료로만 할게요</button>
      </div>
    </div>
    <div class="opt-group">
      <span class="opt-title">활동 범위</span>
      <div class="chip-row" data-opt="outdoor">
        <button type="button" class="opt-chip" data-val="any">멀리 나가도 괜찮아요</button>
        <button type="button" class="opt-chip" data-val="nearby">동네 외출만 할게요</button>
        <button type="button" class="opt-chip" data-val="home">집에서만 할게요</button>
      </div>
    </div>
    <label class="inline-check strong-check" style="margin-top:0 !important">
      <input type="checkbox" id="live-avoid-needles" ${state.options.avoidNeedles ? 'checked' : ''} />
      <span>바늘(헌혈·침·주사)은 빼주세요</span>
    </label>
  `;

  syncOptionChipUI(el.liveFilterBar);

  el.liveFilterBar.querySelectorAll('.chip-row .opt-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const optName = btn.parentElement.dataset.opt;
      state.options[optName] = btn.dataset.val;
      if (optName === 'pace') {
        syncOptionChipUI(el.form);
        syncOptionChipUI(el.liveFilterBar);
        renderSummaryBanner();
        renderPrescriptionSection();
        renderCertificate();
        showToast('알겠네, 일정을 다시 짜주었네.');
      } else {
        recomputePrescription();
        showToast('자네 형편에 맞춰 처방을 새로 달여주었네.');
      }
    });
  });

  document.getElementById('live-avoid-needles').addEventListener('change', (e) => {
    state.options.avoidNeedles = e.target.checked;
    recomputePrescription();
    showToast(e.target.checked ? '바늘이 싫다면 빼주지. 다른 처방으로 바꿨네.' : '바늘 처방도 다시 넣어주었네.');
  });
}

function getSwapCandidates(currentId) {
  const activeIds = new Set(state.activePrescriptions.map((r) => r.id));
  const costRank = { free: 0, low: 1, any: 2 };
  const locRank = { home: 0, nearby: 1, any: 2 };
  const maxC = costRank[state.options.budget] ?? 2;
  const maxL = locRank[state.options.outdoor] ?? 2;
  const coreIds = new Set(getCoreHazards().map((h) => h.id));

  return REMEDY_CATALOG.filter((r) => {
    if (activeIds.has(r.id) || r.id === currentId) return false;
    if (costRank[r.costLevel] > maxC) return false;
    if (locRank[r.locationLevel] > maxL) return false;
    if (state.options.avoidNeedles && r.involvesNeedles) return false;
    return true;
  })
    .map((r) => {
      const rel = Object.entries(r.covers).reduce(
        (acc, [hId, eff]) => acc + (coreIds.has(hId) ? eff * 2 : eff * 0.4),
        0
      );
      return { r, rel };
    })
    .sort((a, b) => b.rel - a.rel)
    .slice(0, 10)
    .map((x) => x.r);
}

function enrichRemedyForDisplay(remedy) {
  const profile = state.diagnosis.hazards.profile;
  const coreIdSet = new Set(getCoreHazards().map((h) => h.id));
  const matchedHazards = Object.entries(remedy.covers)
    .map(([hId, eff]) => ({
      id: hId,
      shortName: HAZARD_MAP[hId].shortName,
      antigenCode: HAZARD_MAP[hId].antigenCode,
      isCore: coreIdSet.has(hId),
      effPct: Math.round(eff * 100),
      userRisk: profile.find((p) => p.id === hId)?.score || 0
    }))
    .sort((a, b) => (b.isCore ? 1 : 0) - (a.isCore ? 1 : 0) || b.effPct * b.userRisk - a.effPct * a.userRisk);
  return {
    ...remedy,
    valence: Object.keys(remedy.covers).length,
    matchedHazards
  };
}

function renderPrescriptionSection() {
  const schedule = getCurrentSchedule();

  const bannerHtml = `
    <div class="pace-banner">
      <strong>🍵 한의사 당부</strong> — “${escapeHtml(schedule.paceDesc)}”
    </div>
    ${schedule.warnings
      .map((w) => `<div class="pace-warning">⚠ “${escapeHtml(w)}”</div>`)
      .join('')}
  `;

  const sessionsHtml = schedule.sessions
    .map((session) => {
      const itemsHtml = session.items
        .map((rx) => {
          const isDone = state.completedIds.has(rx.id);
          const swapOpen = state.openSwapId === rx.id;
          const swapCands = swapOpen ? getSwapCandidates(rx.id) : [];

          return `
            <article class="rx-item ${isDone ? 'is-done' : ''}" data-rx-id="${rx.id}">
              <div class="rx-header">
                <div>
                  <div class="rx-meta-row">
                    <span class="time-badge">${escapeHtml(rx.scheduleLabel || rx.timeLabel)}</span>
                    <span class="code-badge">${escapeHtml(rx.vaccineCode)}</span>
                    <span class="tradition-badge ${rx.tradition === '현대 신방' ? 'is-modern' : ''}">${escapeHtml(rx.tradition || '현대 신방')}</span>
                    <span class="effort-badge">${escapeHtml(rx.effort.label)}</span>
                  </div>
                  <h3 class="rx-title">${escapeHtml(rx.name)}</h3>
                  <div class="rx-submeta">
                    어디서: ${escapeHtml(rx.locationLabel)} · 비용: ${escapeHtml(rx.costLabel)} · 약 ${rx.durationMin}분
                  </div>
                </div>
                <div class="rx-actions-col">
                  <button type="button" class="btn-done-toggle ${isDone ? 'checked' : ''}" data-action="toggle" data-id="${rx.id}">
                    ${isDone ? '✓ 완료했어요' : '○ 완료 표시할게요'}
                  </button>
                  <button type="button" class="btn-swap" data-action="swap-open" data-id="${rx.id}">
                    ${swapOpen ? '닫을게요' : '다른 행동으로 바꿀게요'}
                  </button>
                </div>
              </div>

              <div class="rx-tags">
                ${rx.matchedHazards
                  .slice(0, 3)
                  .map(
                    (m) =>
                      `<span class="cover-tag">${m.isCore ? '★ ' : ''}${escapeHtml(m.shortName)}</span>`
                  )
                  .join('')}
              </div>

              <p class="rx-why">“${escapeHtml(rx.mulsangWhy)}”</p>
              <p class="rx-tip"><strong>한마디 팁:</strong> ${escapeHtml(rx.actionTip)}</p>

              ${
                swapOpen
                  ? `<div class="swap-drawer">
                      <p class="swap-drawer-title">대신할 행동을 골라주세요:</p>
                      <div class="swap-options">
                        ${
                          swapCands.length > 0
                            ? swapCands
                                .map(
                                  (c) => `
                                  <button type="button" class="swap-opt-btn" data-action="swap-pick" data-old-id="${rx.id}" data-new-id="${c.id}">
                                    <strong>${escapeHtml(c.shortName)}</strong> <span class="muted">(${escapeHtml(c.tradition || '현대 신방')})</span><br />
                                    <span class="muted">${escapeHtml(c.costLabel)} · ${escapeHtml(c.locationLabel)} · 약 ${c.durationMin}분</span>
                                  </button>
                                `
                                )
                                .join('')
                            : `<span class="muted">현재 조건에서 바꿀 수 있는 다른 행동이 없구먼.</span>`
                        }
                      </div>
                    </div>`
                  : ''
              }
            </article>
          `;
        })
        .join('');

      return `
        <div class="session-group">
          <div class="session-head">
            <div class="session-title-wrap">
              <span class="session-badge">${escapeHtml(session.badge)}</span>
              <h3 class="session-title">${escapeHtml(session.title)}</h3>
            </div>
            <span class="session-sub">${escapeHtml(session.subtitle)}</span>
          </div>
          ${itemsHtml}
        </div>
      `;
    })
    .join('');

  el.rxList.innerHTML = bannerHtml + sessionsHtml;

  el.rxList.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      if (action === 'toggle') {
        const id = btn.dataset.id;
        if (state.completedIds.has(id)) state.completedIds.delete(id);
        else state.completedIds.add(id);
        saveCompletedIds();
        renderSummaryBanner();
        renderPrescriptionSection();
        renderCertificate();
      } else if (action === 'swap-open') {
        const id = btn.dataset.id;
        state.openSwapId = state.openSwapId === id ? null : id;
        renderPrescriptionSection();
      } else if (action === 'swap-pick') {
        const oldId = btn.dataset.oldId;
        const newId = btn.dataset.newId;
        const replacement = REMEDY_CATALOG.find((r) => r.id === newId);
        if (!replacement) return;
        const idx = state.activePrescriptions.findIndex((r) => r.id === oldId);
        if (idx !== -1) {
          state.activePrescriptions[idx] = enrichRemedyForDisplay(replacement);
          state.openSwapId = null;
          renderAll();
          showToast(`'${replacement.shortName}' 처방으로 바꿔주었네.`);
        }
      }
    });
  });
}

function renderPillarCard(pillar, title, extraClass = '') {
  if (!pillar) {
    return `
      <div class="pillar-card ${extraClass}">
        <span class="pillar-title">${title}</span>
        <span class="pillar-tengod">시간 미상</span>
        <div class="glyph-box glyph-unknown"><span class="glyph-hanja">?</span><span class="glyph-ko">모름</span></div>
        <div class="glyph-box glyph-unknown"><span class="glyph-hanja">?</span><span class="glyph-ko">모름</span></div>
        <span class="hidden-stems">시주 제외</span>
      </div>
    `;
  }
  const stemColor = ELEMENT_COLORS[pillar.stemElement];
  const branchColor = ELEMENT_COLORS[pillar.branchElement];
  return `
    <div class="pillar-card ${extraClass}">
      <span class="pillar-title">${title}</span>
      <span class="pillar-tengod">${escapeHtml(pillar.stemTenGod)}</span>
      <div class="glyph-box" style="background:${stemColor}">
        <span class="glyph-hanja">${pillar.stem}</span>
        <span class="glyph-ko">${pillar.stemKo} · ${pillar.stemElement}(${ELEMENTS_HANJA[pillar.stemElement]})</span>
      </div>
      <div class="glyph-box" style="background:${branchColor}">
        <span class="glyph-hanja">${pillar.branch}</span>
        <span class="glyph-ko">${pillar.branchKo} · ${pillar.branchElement}(${ELEMENTS_HANJA[pillar.branchElement]})</span>
      </div>
      <span class="pillar-tengod">${escapeHtml(pillar.branchTenGod)}</span>
      <span class="hidden-stems">지장간 ${pillar.hiddenStems.join(' ')}</span>
    </div>
  `;
}

function renderSajuSection() {
  const { saju } = state.diagnosis;
  const p = saju.pillars;
  const sDate = saju.meta.solarDate;
  const lDate = saju.meta.lunarDate;

  el.sajuMetaSummary.innerHTML = `
    <span class="pill-badge pill-subtle">양력 ${sDate.year}.${sDate.month}.${sDate.day}</span>
    <span class="pill-badge pill-subtle">음력 ${lDate.year}.${lDate.month}.${lDate.day}${lDate.isLeap ? '(윤)' : ''}</span>
    <span class="pill-badge pill-subtle">${saju.meta.zodiac}띠 · ${saju.meta.birthJeol}</span>
  `;

  el.sajuGrid.innerHTML = [
    renderPillarCard(p.hour, '시주 (時柱)'),
    renderPillarCard(p.day, '일주 (日柱 · 나)', 'is-day'),
    renderPillarCard(p.month, '월주 (月柱)'),
    renderPillarCard(p.year, '년주 (年柱)'),
    renderPillarCard(saju.seun, `${saju.meta.targetYear} 올해 운`, 'is-seun')
  ].join('');

  el.elementsChart.innerHTML = ELEMENTS.map((elem) => {
    const pct = saju.elements.ratio[elem];
    const isDef = saju.elements.deficient.includes(elem);
    return `
      <div class="el-row">
        <span><strong>${elem}(${ELEMENTS_HANJA[elem]})</strong></span>
        <div class="el-track">
          <div class="el-bar" style="width:${Math.max(4, pct)}%; background:${ELEMENT_COLORS[elem]}"></div>
        </div>
        <span>${pct}%${isDef ? ' ⚠' : ''}</span>
      </div>
    `;
  }).join('');

  const signals = [];
  if (saju.samjae?.active) {
    signals.push(`<span class="signal-tag samjae" title="${escapeHtml(saju.samjae.desc)}">⚠ ${escapeHtml(saju.samjae.stage)}</span>`);
  }
  for (const inter of saju.interactions) {
    const cls = inter.severity === 'high' ? 'high' : '';
    signals.push(
      `<span class="signal-tag ${cls}" title="${escapeHtml(inter.desc)}">${escapeHtml(inter.type)} (${escapeHtml(inter.pair)})</span>`
    );
  }
  for (const s of saju.shinsal) {
    if (s.name.includes('삼재')) continue;
    const cls = s.source === '세운' || s.name.includes('백호') ? 'high' : '';
    signals.push(`<span class="signal-tag ${cls}" title="${escapeHtml(s.desc)}">${escapeHtml(s.name)}</span>`);
  }
  if (signals.length === 0) {
    signals.push(`<span class="signal-tag">큰 흉살 없이 잔잔한 편일세</span>`);
  }
  el.signalsList.innerHTML = signals.join('');
}

function renderCertificate() {
  const { saju, vaccine } = state.diagnosis;
  const coreHazards = getCoreHazards();
  const cov = getCurrentCoverage();
  const schedule = getCurrentSchedule();
  const scheduledItems = schedule.sessions.flatMap((s) => s.items);
  const doneCount = scheduledItems.filter((r) => state.completedIds.has(r.id)).length;
  const totalCount = scheduledItems.length;
  const isStamped = totalCount > 0 && doneCount >= Math.ceil(totalCount * 0.6);
  const displayName = state.userName || `${saju.pillars.day.hanja}(${saju.pillars.day.ko}) 일주 손님`;
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const nextYearDate = new Date(today);
  nextYearDate.setFullYear(today.getFullYear() + 1);
  const validUntilStr = nextYearDate.toISOString().slice(0, 10);

  const mappingRows = coreHazards
    .map((h) => {
      const c = cov.byHazard[h.id];
      const actions = c.contributors.map((ct) => ct.shortName).join(', ') || '맞춤 행동 보강 권장';
      return `<li><strong>${escapeHtml(h.name)}</strong> → ${escapeHtml(actions)}</li>`;
    })
    .join('');

  el.certificateSheet.innerHTML = `
    <div class="cert-top">
      <div>
        <p class="cert-sub">액제당(厄除堂) 한약방 · 物象代替 處方箋</p>
        <h3 class="cert-title">연말 종합 액땜 처방전</h3>
        <p class="muted">${escapeHtml(vaccine.formulaName)} · ${escapeHtml(schedule.paceShortLabel)} (${escapeHtml(vaccine.lotNumber)})</p>
      </div>
      <div class="cert-seal ${isStamped ? 'is-stamped' : ''}">
        <span>${isStamped ? '厄除畢' : '處方箋'}</span>
        <span style="font-size:11px;font-family:var(--font-sans);margin-top:2px;">
          ${isStamped ? '액땜 끝' : `${doneCount}/${totalCount}첩`}
        </span>
      </div>
    </div>

    <div class="cert-meta-grid">
      <div><span class="cm-lbl">손님 성함</span><strong>${escapeHtml(displayName)}</strong></div>
      <div><span class="cm-lbl">사주 (일주 / 띠)</span><strong>${saju.pillars.day.hanja}(${saju.pillars.day.ko}) 일주 · ${saju.meta.zodiac}띠</strong></div>
      <div><span class="cm-lbl">대응 운세</span><strong>${saju.meta.targetYear}년 ${saju.seun.hanja}(${saju.seun.ko})</strong></div>
      <div><span class="cm-lbl">약효 유효기간</span><strong>처방일로부터 1년 (~${validUntilStr})</strong></div>
    </div>

    <div class="cert-map-box">
      <p class="cert-map-title">① 내게 걸린 액운과 대응 행동</p>
      <ul class="cert-map-list">${mappingRows}</ul>
    </div>

    <table class="cert-table">
      <thead>
        <tr>
          <th style="width:140px">권장 시기</th>
          <th style="width:74px">첩명</th>
          <th>액땜 행동 처방</th>
          <th>대응하는 액운</th>
          <th style="width:84px">실천 여부</th>
        </tr>
      </thead>
      <tbody>
        ${scheduledItems
          .map((rx) => {
            const done = state.completedIds.has(rx.id);
            const covText = rx.matchedHazards.slice(0, 3).map((m) => m.shortName).join(' · ');
            return `
              <tr>
                <td>${escapeHtml(rx.scheduleLabel || rx.timeLabel)}</td>
                <td><strong>${escapeHtml(rx.vaccineCode)}</strong></td>
                <td><strong>${escapeHtml(rx.name)}</strong></td>
                <td>${escapeHtml(covText)}</td>
                <td>${done ? '<strong style="color:var(--celadon)">✓ 완료</strong>' : '<span class="muted">예정</span>'}</td>
              </tr>
            `;
          })
          .join('')}
      </tbody>
    </table>

    <div class="cert-footer">
      <span>처방일: ${todayStr} · 액제당(厄除堂) 한약방 한의사 배상</span>
      <span>실천을 마치고 완료 표시를 남기면 <strong>厄除畢(액땜 끝)</strong> 도장이 찍힙니다.</span>
    </div>
  `;
}

function buildMarkdownExport() {
  const { saju, hazards, vaccine } = state.diagnosis;
  const coreHazards = getCoreHazards();
  const cov = getCurrentCoverage();
  const schedule = getCurrentSchedule();
  const p = saju.pillars;
  const lines = [
    `# 액제당(厄除堂) 한약방 처방전`,
    `- **손님**: ${state.userName || `${p.day.hanja} 일주`} (${saju.meta.zodiac}띠)`,
    `- **처방**: ${vaccine.formulaName} (\`${vaccine.lotNumber}\`)`,
    `- **유효기간**: ${vaccine.validityPeriod || '처방일로부터 1년'}`,
    `- **일정 페이스**: ${schedule.paceLabel} (하루 최대 ${schedule.maxDayDurationText})`,
    `- **사주**: 시주 ${p.hour ? p.hour.hanja : '미상'} | 일주 ${p.day.hanja} | 월주 ${p.month.hanja} | 년주 ${p.year.hanja} × ${saju.meta.targetYear} 세운 ${saju.seun.hanja}`,
    '',
    `## 한의사 진맥 소견`,
    `> “${hazards.overallGrade.summary}”`,
    '',
    `### 올해 내게 걸린 액운과 대응 행동`,
    ...coreHazards.map((h) => {
      const c = cov.byHazard[h.id];
      const actions = c.contributors.map((ct) => ct.shortName).join(', ');
      return `- **${h.name}** → ${actions}\n  - “${h.doctorLine}”`;
    }),
    '',
    `## 나눠 치를 액땜 처방전`,
    ...schedule.sessions.flatMap((s) => [
      `\n### ${s.title}`,
      ...s.items.map((rx) => {
        const mark = state.completedIds.has(rx.id) ? 'x' : ' ';
        const tags = rx.matchedHazards.slice(0, 3).map((m) => m.shortName).join(', ');
        return `- [${mark}] **${rx.name}** (${rx.vaccineCode} · ${rx.locationLabel} · ${rx.costLabel} · 약 ${rx.durationMin}분)\n  - 대응 액운: ${tags}\n  - 한의사 한마디: “${rx.mulsangWhy}”`;
      })
    ])
  ];
  return lines.join('\n');
}

function buildIcsExport() {
  const { vaccine } = state.diagnosis;
  const schedule = getCurrentSchedule();
  const pad = (n) => String(n).padStart(2, '0');
  const fmtLocal = (d) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const slotHour = { morning: 10, midday: 13, afternoon: 15, evening: 19, anytime: 20 };
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  base.setDate(base.getDate() + 1);

  const events = [];
  let cursor = new Date(base);

  const nextDayMatching = (wantWeekend) => {
    const d = new Date(cursor);
    for (let i = 0; i < 7; i++) {
      const dow = d.getDay();
      const isWknd = dow === 0 || dow === 6;
      if (wantWeekend === null || isWknd === wantWeekend) return d;
      d.setDate(d.getDate() + 1);
    }
    return d;
  };

  schedule.sessions.forEach((session, sIdx) => {
    let sessionDate;
    if (schedule.pace === 'weekend') {
      sessionDate = nextDayMatching(true);
      if (sIdx === 1 && sessionDate.getDay() === 6) sessionDate.setDate(sessionDate.getDate() + 1);
    } else if (schedule.pace === 'relaxed') {
      const preferWknd = session.items[0]?.effort?.dayPref === 'weekend';
      sessionDate = nextDayMatching(preferWknd);
    } else if (schedule.pace === 'month') {
      sessionDate = new Date(base);
      sessionDate.setDate(base.getDate() + sIdx * 7);
    } else {
      sessionDate = new Date(base);
    }

    session.items.forEach((rx, iIdx) => {
      const start = new Date(sessionDate);
      const baseHour = slotHour[rx.timeSlot] ?? 19;
      start.setHours(baseHour + (schedule.pace === 'oneday' ? 0 : iIdx * 2), 0, 0, 0);
      const end = new Date(start.getTime() + Math.max(30, rx.durationMin) * 60000);
      const covList = rx.matchedHazards.slice(0, 3).map((m) => m.shortName).join(', ');
      events.push(
        [
          'BEGIN:VEVENT',
          `UID:${vaccine.lotNumber}-${sIdx}-${iIdx}@aekttaem.local`,
          `DTSTAMP:${fmtLocal(new Date())}`,
          `DTSTART:${fmtLocal(start)}`,
          `DTEND:${fmtLocal(end)}`,
          `SUMMARY:[액제당 ${session.badge}] ${esc(rx.shortName)}`,
          `LOCATION:${esc(rx.locationLabel)}`,
          `DESCRIPTION:${esc(`대응 액운: ${covList}\n한의사 처방: ${rx.mulsangWhy}\n한마디 팁: ${rx.actionTip}`)}`,
          'END:VEVENT'
        ].join('\r\n')
      );
    });

    cursor = new Date(sessionDate);
    cursor.setDate(cursor.getDate() + (schedule.pace === 'relaxed' ? 2 : 1));
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Aekjedang Apothecary//KO',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR'
  ].join('\r\n');
}

initShichenSelect();
updateTargetYearGanji();
bindIntakeEvents();
