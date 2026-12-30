/**
 * 한약방 진맥 엔진 — 사주 원국 + 세운을 짚어
 * 올해 가장 조심해야 할 핵심 탈(액운) 2~4가지를 골라 한의사 말투로 소견을 냅니다.
 */

export const HAZARD_CATALOG = [
  {
    id: 'bleeding',
    antigenCode: '혈광',
    name: '피 볼 탈 (혈광·다침)',
    hanja: '血光之災',
    shortName: '피 볼 탈',
    color: '#C83E2B',
    summary: '넘어지거나 베이고, 치과·시술처럼 쇠붙이 가까이할 기운',
    mulsangPrinciple: '큰 피 보기 전에 바늘이나 가위로 살짝 피와 쇠 기운을 미리 치러두면 비껴간다네.'
  },
  {
    id: 'shame',
    antigenCode: '망신',
    name: '체면 구길 탈 (망신살)',
    hanja: '亡身之厄',
    shortName: '체면 탈',
    color: '#B85D3B',
    summary: '괜한 실수나 민망한 자리에서 얼굴 붉힐 기운',
    mulsangPrinciple: '남 앞에서 먼저 옷을 벗거나(목욕탕) 실수담을 웃어넘겨 버리면 망신살이 맥을 못 추지.'
  },
  {
    id: 'wealth_loss',
    antigenCode: '손재',
    name: '돈 새어 나갈 탈 (손재수)',
    hanja: '損財之數',
    shortName: '손재 탈',
    color: '#B88A3B',
    summary: '생각지 못한 수리비·벌금·분실로 주머니가 비는 기운',
    mulsangPrinciple: '억울하게 깨지기 전에 남에게 베풀고 나눠서 좋은 쪽으로 먼저 돈을 흘려보내게.'
  },
  {
    id: 'legal_gossip',
    antigenCode: '구설',
    name: '구설·시비 붙을 탈 (관재구설)',
    hanja: '官災口舌',
    shortName: '구설·시비',
    color: '#6E4C7A',
    summary: '말이 헛나가 오해를 사거나 관청·서류 일로 시끄러워질 기운',
    mulsangPrinciple: '관공서에 좋은 일로 먼저 다녀오고, 입을 하루쯤 꾹 다물어 두면 시비가 잦아든다네.'
  },
  {
    id: 'travel_traffic',
    antigenCode: '역마',
    name: '길 위에서 흔들릴 탈 (역마·이동)',
    hanja: '驛馬動厄',
    shortName: '이동·길 탈',
    color: '#2B6E63',
    summary: '오가다 접촉사고 나거나 일정이 꼬여 몸 고생할 기운',
    mulsangPrinciple: '등 떠밀려 흔들리기 전에 제 발로 멀찍이 바람 쐬고, 신발·차바퀴부터 살펴두게.'
  },
  {
    id: 'fire_burnout',
    antigenCode: '화기',
    name: '속에 불이 치솟을 탈 (화기·진빠짐)',
    hanja: '火多燥熱',
    shortName: '화기·열 탈',
    color: '#D95D24',
    summary: '열이 뻗쳐 잠 못 들고 욱하거나, 전기·불 조심해야 할 기운',
    mulsangPrinciple: '찬물·물가 기운으로 열을 싹 식히고, 집 안 전선과 불씨부터 미리 다독여야 하네.'
  },
  {
    id: 'relationship',
    antigenCode: '인연',
    name: '가까운 이랑 서먹해질 탈 (이별·마찰)',
    hanja: '怨嗔離別',
    shortName: '인연 마찰',
    color: '#8C4A58',
    summary: '가족·연인·동료와 사소한 일로 마음이 틀어질 기운',
    mulsangPrinciple: '사람 대신 묵은 물건과 먼저 작별하고, 하루쯤 혼자 지내며 떨어져 있는 흉내를 내보게.'
  },
  {
    id: 'document_career',
    antigenCode: '문서',
    name: '문서·자리 꼬일 탈 (문서변동)',
    hanja: '文書官變',
    shortName: '문서·자리',
    color: '#3A5E7A',
    summary: '계약서 실수나 일자리·업무 변동으로 골치 아플 기운',
    mulsangPrinciple: '묵은 종이·영수증을 제 손으로 찢어 버리고 새 배움이나 책으로 기운을 갈아주게.'
  },
  {
    id: 'health_vitality',
    antigenCode: '병액',
    name: '기력 떨어져 앓을 탈 (잔병치레)',
    hanja: '病符虛弱',
    shortName: '기력·잔병',
    color: '#3E7A4B',
    summary: '면역이 뚝 떨어져 감기나 위장병으로 고생할 기운',
    mulsangPrinciple: '아파서 실려 가기 전에 멀쩡할 때 먼저 의원 문턱을 밟아두는 게 병액 막는 비결일세.'
  },
  {
    id: 'mental_ghost',
    antigenCode: '심란',
    name: '마음 뒤숭숭할 탈 (귀문·허탈)',
    hanja: '鬼門空亡',
    shortName: '심란·허탈',
    color: '#4B5563',
    summary: '까닭 없이 불안하고 잠자리 사납거나 헛수고할 기운',
    mulsangPrinciple: '집 안 탁한 기운을 씻어내고, 맑은 곳을 걷거나 가볍게 한 번 놀라두면 잡념이 흩어진다네.'
  }
];

export const HAZARD_MAP = Object.fromEntries(HAZARD_CATALOG.map((h) => [h.id, h]));

function clamp(v, min = 8, max = 98) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function getRiskLevel(score) {
  if (score >= 72) return { level: 'high', label: '꼭 떼야 할 탈' };
  if (score >= 50) return { level: 'medium', label: '미리 달랠 탈' };
  if (score >= 32) return { level: 'mild', label: '살짝 챙길 탈' };
  return { level: 'low', label: '가벼운 기운' };
}

/**
 * 사주 분석 결과를 바탕으로 액운을 짚고, 가장 두드러진 2~4개의 핵심 탈을 추려냅니다.
 */
export function analyzeHazards(saju) {
  const scores = {};
  const reasons = {};

  for (const h of HAZARD_CATALOG) {
    scores[h.id] = 14;
    reasons[h.id] = [];
  }

  const addRisk = (id, pts, reason) => {
    scores[id] += pts;
    if (reason && !reasons[id].includes(reason)) {
      reasons[id].push(reason);
    }
  };

  const { seun, elements, tenGodCounts, interactions, shinsal, samjae, gongmang } = saju;
  const shinsalNames = shinsal.map((s) => s.name);
  const hasShinsal = (keyword) => shinsalNames.some((n) => n.includes(keyword));

  // 1) 세운의 큰 기운
  if (seun.stemElement === '화' && seun.branchElement === '화') {
    addRisk('fire_burnout', 22, `${saju.meta.targetYear}년(${seun.hanja}) 자체가 위아래로 불기운이라 속이 쉽게 달아오르네.`);
    addRisk('bleeding', 8, `불기운이 센 해라 급하게 움직이다 살짝 다치기 쉽구먼.`);
  } else if (seun.stemElement === '화' || seun.branchElement === '화') {
    addRisk('fire_burnout', 12, `올해 운에 불기운이 들어와 피로가 쌓이기 쉽네.`);
  }
  if (seun.stemElement === '수' && seun.branchElement === '수') {
    addRisk('mental_ghost', 14, `올해 물기운이 짙어 생각이 깊어지고 마음이 가라앉기 쉽네.`);
    addRisk('health_vitality', 10, `몸이 냉해지기 쉬운 해라 기력부터 챙겨야겠구먼.`);
  }

  // 2) 세운 십신
  const seunGods = [seun.stemTenGod, seun.branchTenGod];
  if (seunGods.includes('겁재') || seunGods.includes('비견')) {
    const pts = seunGods.includes('겁재') ? 26 : 16;
    addRisk('wealth_loss', pts, `올해 주머니 노리는 기운(비겁)이 들어와 돈이 슬금슬금 새기 쉽네.`);
    addRisk('relationship', 12, `가까운 사람과 괜히 자존심 싸움 붙기 쉬운 해구먼.`);
  }
  if (seunGods.includes('상관')) {
    addRisk('legal_gossip', 24, `올해 말발이 거세져서 무심코 뱉은 한마디가 구설이 되기 쉽네.`);
    addRisk('shame', 18, `흥이 앞서다 아차 하고 얼굴 붉힐 일이 생길 수 있구먼.`);
    if ((tenGodCounts['정관'] || 0) > 0) {
      addRisk('legal_gossip', 14, `윗사람이나 규정과 부딪히기 쉬운 기운이 겹쳤네.`);
      addRisk('document_career', 16, `일터나 계약 일로 자리 흔들림이 찾아올 수 있구먼.`);
    }
  }
  if (seunGods.includes('편관')) {
    addRisk('bleeding', 18, `몸을 누르는 험한 기운(칠살)이 와서 다치지 않게 조심해야겠네.`);
    addRisk('health_vitality', 18, `어깨가 무겁고 기력이 쭉 빠지기 쉬운 해일세.`);
    addRisk('legal_gossip', 16, `관청이나 윗자리에서 까다롭게 굴어 신경 쓰일 일이 비치네.`);
  }
  if (seunGods.includes('편인')) {
    addRisk('mental_ghost', 20, `쓸데없는 걱정이 꼬리를 물고 밤잠 설치기 쉬운 기운일세.`);
    addRisk('document_career', 14, `서류나 계약 도장 찍을 때 한 번 더 들여다봐야겠구먼.`);
    if ((tenGodCounts['식신'] || 0) > 0) {
      addRisk('health_vitality', 16, `입맛 떨어지고 속이 더부룩해지기 쉬운 기운이 들어왔네.`);
      addRisk('wealth_loss', 12, `잘 굴러가던 밥줄에 잠깐 제동이 걸릴 수 있으니 미리 챙기게.`);
    }
  }
  if (seunGods.includes('편재') || seunGods.includes('정재')) {
    addRisk('wealth_loss', 10, `돈이 크게 오가는 해라 허술하게 굴면 새는 푼돈이 크겠구먼.`);
    if ((tenGodCounts['비견'] || 0) + (tenGodCounts['겁재'] || 0) >= 2) {
      addRisk('wealth_loss', 20, `돈 들어오는 길목에 나눠 가질 손이 많아 지출이 커지기 쉽네.`);
    }
  }
  if (seunGods.includes('정관')) {
    addRisk('document_career', 14, `책임이나 평가 자리가 무거워져 서류·업무에 신경 쓸 일이 많겠네.`);
  }

  // 3) 원국×세운 형충파해원진귀문
  for (const inter of interactions) {
    const isDayOrMonth = inter.target === '일주' || inter.target === '월주';
    const mult = isDayOrMonth ? 1.25 : 1.0;

    if (inter.type === '지지충') {
      addRisk('travel_traffic', Math.round(24 * mult), `올해 운과 사주가 정면으로 부딪혀(${inter.pair}) 오가는 길과 거처가 흔들리네.`);
      addRisk('bleeding', Math.round(18 * mult), `부딪히는 기운이 세니 몸 어디 하나 찧거나 다치지 않게 조심하게.`);
      if (inter.target === '일주') {
        addRisk('relationship', 24, `가까운 인연 자리가 흔들려 곁에 있는 이와 다투기 쉽구먼.`);
      }
      if (inter.target === '월주') {
        addRisk('document_career', 22, `일터·사회 자리에 바람이 불어 변동이 생기기 쉽네.`);
      }
      if (inter.pair.includes('子') && inter.pair.includes('午')) {
        addRisk('fire_burnout', 18, `물과 불이 정면으로 맞붙어 속이 들끓고 잠이 얕아지겠구먼.`);
      }
    }
    if (inter.type === '천간충') {
      addRisk('legal_gossip', Math.round(18 * mult), `바깥에서 맞부딪히는 기운(${inter.pair})이라 사람들과 시비 붙기 쉽네.`);
      addRisk('document_career', Math.round(14 * mult), `세워둔 계획이나 약속이 중간에 틀어질 수 있구먼.`);
      if (inter.pair.includes('甲') || inter.pair.includes('乙')) {
        addRisk('bleeding', 14, `쇠가 나무를 치는 모양새라 칼·가위나 관절을 조심해야겠네.`);
      }
    }
    if (inter.type === '삼형살' || inter.type === '반형살') {
      const pts = inter.type === '삼형살' ? 34 : 20;
      addRisk('bleeding', pts, `올해 형살(${inter.pair})이 걸려 칼이나 바늘, 병원 신세 질 기운이 짙네.`);
      addRisk('legal_gossip', Math.round(pts * 0.85), `형살 기운 탓에 억울한 시비나 관청 일에 엮이지 않게 조심하게.`);
      addRisk('health_vitality', Math.round(pts * 0.7), `여기저기 쑤시고 급하게 몸살 나기 쉬우니 미리 살펴두게.`);
    }
    if (inter.type === '형살') {
      addRisk('shame', 24, `예의가 어긋나는 기운(${inter.pair})이라 남 앞에서 민망한 꼴 당하기 쉽네.`);
      addRisk('relationship', 20, `가까운 사이라고 선 넘다 서로 얼굴 붉히기 쉽구먼.`);
    }
    if (inter.type === '자형') {
      addRisk('shame', 20, `남 탓도 아니고 제 고집에 제 발등을 찍어 민망해질 기운(${inter.pair})일세.`);
      addRisk('mental_ghost', 18, `혼자 곱씹고 자책하다 속앓이하기 쉽구먼.`);
      if (inter.pair.includes('午')) {
        addRisk('fire_burnout', 22, `불기운이 제 몸끼리 부딪혀(午午) 조급함과 화병이 치밀기 쉽네.`);
      }
    }
    if (inter.type === '파살') {
      addRisk('document_career', 14, `약속이나 서류에 잔금이 가듯 사소한 엇박자가 생기기 쉽네.`);
      addRisk('wealth_loss', 10, `쓰던 물건이 고장 나 푼돈 나갈 일이 비치구먼.`);
    }
    if (inter.type === '해살') {
      addRisk('relationship', 20, `믿었던 사람한테 괜히 서운해져 마음이 멀어지기 쉽네.`);
      addRisk('health_vitality', 12, `피로가 야금야금 쌓여 잔병으로 나오기 쉽구먼.`);
    }
    if (inter.type === '원진') {
      addRisk('relationship', 24, `원진 기운이 끼어 별일 아닌데도 곁에 있는 이가 괜히 밉고 거슬리네.`);
      addRisk('mental_ghost', 14, `신경이 곤두서서 마음 편할 날이 줄어들 수 있구먼.`);
    }
    if (inter.type === '귀문관살') {
      addRisk('mental_ghost', 26, `귀문 기운이 스쳐 잡생각이 많아지고 꿈자리가 뒤숭숭하기 쉽네.`);
      addRisk('shame', 10, `헛짚어서 엉뚱한 실수하기 쉬우니 한 박자 쉬어가게.`);
    }
  }

  // 4) 신살·삼재·공망
  if (samjae?.active) {
    const stagePts = [20, 26, 18][samjae.stageIdx];
    addRisk('wealth_loss', stagePts, `${saju.meta.zodiac}띠라 올해 ${samjae.stage}에 걸렸네. 삼재엔 돈 새는 구멍부터 막아야지.`);
    addRisk('health_vitality', Math.round(stagePts * 0.85), `삼재 해엔 괜한 잔병이 오래 가니 몸부터 미리 살펴두게.`);
    addRisk('travel_traffic', 14, `삼재엔 발길 조심하는 게 상책이라네.`);
  }
  if (hasShinsal('백호대살')) {
    addRisk('bleeding', 28, `사주에 백호 기운이 서려 있어, 미리 피 조금 흘려 액을 떼두는 게 제일 든든하네.`);
    addRisk('travel_traffic', 14, `길 위에서 급하게 서두르다 놀랄 일이 없도록 천천히 다니게.`);
  }
  if (hasShinsal('양인살(세운)')) {
    addRisk('bleeding', 30, `올해 날 선 칼날 같은 기운(양인)이 들어왔구먼. 바늘이나 가위로 먼저 기운을 빼게.`);
    addRisk('fire_burnout', 14, `기세가 너무 날카로워 몸이 먼저 지치기 쉽네.`);
  } else if (hasShinsal('양인살(원국)')) {
    addRisk('bleeding', 14, `원래 날카로운 기운을 품고 태어나, 연말마다 피·쇠 액땜을 해두면 좋네.`);
  }
  if (hasShinsal('괴강살')) {
    addRisk('legal_gossip', 16, `기백이 세서 옳은 소리 하다가도 남과 부딪히기 쉽구먼.`);
    addRisk('relationship', 12, `마음이 강직해 곁사람이 조금 버거워할 수 있네.`);
  }
  if (hasShinsal('망신살(세운)')) {
    addRisk('shame', 34, `올해 망신살이 문턱까지 와 있네. 먼저 체면을 살짝 내려놓아 액을 떼두게.`);
  } else if (hasShinsal('망신살(원국)')) {
    addRisk('shame', 16, `연말 술자리나 모임에서 말실수·체면 실수 없게 미리 한 번 털어두게.`);
  }
  if (hasShinsal('겁살(세운)')) {
    addRisk('wealth_loss', 30, `올해 겁살이 들어와 물건 잃어버리거나 뜻밖의 돈 나갈 구멍이 보이네.`);
  } else if (hasShinsal('겁살(원국)')) {
    addRisk('wealth_loss', 12, `연말에 헛돈 쓰지 않게 먼저 좋은 데 베풀어두게.`);
  }
  if (hasShinsal('재살(세운)')) {
    addRisk('legal_gossip', 28, `올해 답답하게 묶이는 기운(재살)이 비치니 시비와 관청 일을 조심해야겠네.`);
  }
  if (hasShinsal('역마살(세운)')) {
    addRisk('travel_traffic', 30, `올해 역마가 발동해 가만히 있어도 여기저기 불려 다닐 팔자일세.`);
  } else if (hasShinsal('역마살(원국)')) {
    addRisk('travel_traffic', 14, `발걸음이 바쁜 사주라 오가는 길 안전부터 챙겨두게.`);
  }
  if (hasShinsal('도화살(세운)')) {
    addRisk('shame', 22, `남들 시선이 쏠리는 해라 사소한 일도 입방아에 오르기 쉽네.`);
    addRisk('relationship', 14, `사람은 많이 꼬이는데 실속 없는 감정 소모가 생기기 쉽구먼.`);
  }
  if (hasShinsal('화개살(세운)')) {
    addRisk('mental_ghost', 18, `지나간 일이 자꾸 떠올라 마음이 쓸쓸해지기 쉬운 해일세.`);
    addRisk('relationship', 12, `혼자 동굴 속으로 들어가고 싶어져 주변과 서먹해질 수 있네.`);
  }
  if (gongmang.seunActive) {
    addRisk('mental_ghost', 22, `올해 공망이 걸려 애쓴 만큼 손에 안 잡히고 허탈해지기 쉽구먼.`);
    addRisk('document_career', 18, `빈 껍데기 약속에 속지 않게 문서와 조건을 꼼꼼히 보게.`);
  }

  // 5) 오행 편중
  const r = elements.ratio;
  if (r['화'] >= 32) {
    addRisk('fire_burnout', 24, `몸에 불기운이 펄펄 넘치니(화 ${r['화']}%) 찬물 기운으로 식혀주어야 하네.`);
  }
  if (r['금'] >= 32) {
    addRisk('bleeding', 16, `쇠 기운이 쨍쨍해서(금 ${r['금']}%) 베임이나 뻐근함이 오기 쉽구먼.`);
  }
  if (r['목'] >= 34) {
    addRisk('travel_traffic', 12, `뻗어나가는 기운이 세서(목 ${r['목']}%) 한곳에 진득이 있기 어렵네.`);
  }
  if (r['수'] >= 34) {
    addRisk('mental_ghost', 16, `물기운이 깊어(수 ${r['수']}%) 생각이 끝도 없이 깊어지기 쉽구먼.`);
  }
  if (r['토'] >= 34) {
    addRisk('health_vitality', 14, `흙 기운이 묵직해(토 ${r['토']}%) 몸이 잘 붓고 속이 더부룩하기 쉽네.`);
  }

  if (elements.deficient.length > 0) {
    addRisk(
      'health_vitality',
      10 + elements.deficient.length * 6,
      `사주에 ${elements.deficient.join('·')} 기운이 빠져 있어 연말에 기력이 쉽게 축나겠구먼.`
    );
    if (elements.deficient.includes('수')) {
      addRisk('fire_burnout', 16, `물기운이 말라 있으니 올해 열기를 받아낼 물 보충이 꼭 필요하네.`);
    }
    if (elements.deficient.includes('토')) {
      addRisk('travel_traffic', 10, `중심 잡아줄 흙 기운이 부족해 이리저리 흔들리기 쉽구먼.`);
    }
  }

  const profile = HAZARD_CATALOG.map((h) => {
    const score = clamp(scores[h.id]);
    const risk = getRiskLevel(score);
    const finalReasons =
      reasons[h.id].length > 0
        ? reasons[h.id]
        : [`큰 탈은 아니나, 연말 마무리 겸 살짝 짚고 넘어가면 마음이 편할 걸세.`];
    return {
      ...h,
      score,
      level: risk.level,
      levelLabel: risk.label,
      reasons: finalReasons,
      doctorLine: finalReasons[0]
    };
  }).sort((a, b) => b.score - a.score);

  // ★ 핵심 탈 2~4개만 엄선 (10개 전부 나열하지 않음!)
  // 위험도 46점 이상인 항목을 우선 추리되, 최소 2개 ~ 최대 4개로 깔끔하게 제한
  let coreHazards = profile.filter((h) => h.score >= 46).slice(0, 4);
  if (coreHazards.length < 2) {
    coreHazards = profile.slice(0, 3);
  }

  const topAvg = coreHazards.reduce((acc, h) => acc + h.score, 0) / coreHazards.length;
  const overallRiskIndex = clamp(Math.round(topAvg), 20, 96);

  const coreNames = coreHazards.map((h) => `'${h.shortName}'`).join(', ');
  const countKo = ['', '한', '두', '세', '네'][coreHazards.length] || `${coreHazards.length}`;

  let overallGrade;
  if (overallRiskIndex >= 72) {
    overallGrade = {
      code: 'RED',
      title: '올해는 꼭 액을 좀 떼고 넘어가게',
      summary: `허허, 맥을 짚어보니 올해는 딱 ${countKo} 가지 — ${coreNames} 기운이 도드라지는구먼. 겁낼 건 없고, 아래 처방대로 며칠에 나눠 미리 치러두면 큰 탈 없이 훌쩍 넘어갈 걸세.`
    };
  } else if (overallRiskIndex >= 52) {
    overallGrade = {
      code: 'AMBER',
      title: '가볍게 액땜 몇 첩 지어두면 든든하네',
      summary: `전체적으론 괜찮은데 ${coreNames} 쪽으로 기운이 살짝 몰렸구먼. 굳이 애쓰지 말고 아래 처방 몇 가지만 편한 날 골라 치러두고 새해를 맞게나.`
    };
  } else {
    overallGrade = {
      code: 'TEAL',
      title: '큰 탈은 없으나 보약 삼아 털어두게',
      summary: `올해 사주가 꽤 순탄하구먼! 그래도 ${coreNames} 기운만 살짝 다독여 두면 연말 마무리가 한결 개운할 걸세.`
    };
  }

  return {
    overallRiskIndex,
    overallGrade,
    coreHazards,
    profile,
    topRisks: coreHazards
  };
}
