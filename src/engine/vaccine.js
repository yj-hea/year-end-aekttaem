/**
 * 한약방 액땜 첩약(혼합백신) 처방 엔진
 * - 28종의 현대 물상대체 처방을 한약방 한의사 말투로 구성
 * - 내게 걸린 핵심 탈 2~4가지를 최소한의 행동으로 한꺼번에 덜어내는 최적 조합 산출
 * - 하루 1첩 여유 분산 / 주말 이틀 / 한 달 천천히 / 하루 몰아치기 스케줄 지원
 */

import { HAZARD_MAP } from './hazards.js';

export const REMEDY_CATALOG = [
  {
    id: 'blood_donation',
    vaccineCode: '혈광첩',
    name: '헌혈의 집 가서 피 뽑고 헌혈증 기부하기',
    shortName: '헌혈 + 헌혈증 기부',
    category: '혈광·나눔',
    costLevel: 'free',
    costLabel: '공짜 (기념품 덤)',
    locationLevel: 'nearby',
    locationLabel: '헌혈의 집',
    timeSlot: 'morning',
    timeLabel: '오전',
    durationMin: 45,
    involvesNeedles: true,
    mulsangWhy: '큰 피 볼 기운이 비칠 땐 제 발로 가서 팔뚝 한 번 내주는 게 제일 싸게 먹히는 약일세. 헌혈증까지 남 주면 돈 새는 탈까지 한꺼번에 떨어지지.',
    actionTip: '전날 푹 자고 물 든든히 마시고 가게. 몸이 영 안 따라주면 억지로 하지 말고 치과 스케일링으로 바꾸게나.',
    covers: { bleeding: 0.94, wealth_loss: 0.62, fire_burnout: 0.45, health_vitality: 0.52 }
  },
  {
    id: 'public_bath_cold',
    vaccineCode: '세신첩',
    name: '동네 목욕탕 가서 때 밀고 냉탕 한 번 푹 담그기',
    shortName: '대중목욕탕 + 냉탕',
    category: '망신·수기',
    costLevel: 'low',
    costLabel: '1만 원 남짓',
    locationLevel: 'nearby',
    locationLabel: '동네 목욕탕·사우나',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 90,
    involvesNeedles: false,
    mulsangWhy: '남 앞에서 옷 훌훌 벗고 씻고 나면 망신살이 제 풀에 꺾인다네. 거기다 냉탕 물 한 번 끼얹으면 속의 불기운까지 싹 가라앉지.',
    actionTip: '뜨거운 탕만 오래 있지 말고, 마지막에 미지근한 물 거쳐 냉탕에 딱 30초만 담갔다 나오게.',
    covers: { shame: 0.92, fire_burnout: 0.86, health_vitality: 0.60, mental_ghost: 0.52 }
  },
  {
    id: 'dental_checkup_blood',
    vaccineCode: '의원첩',
    name: '치과 스케일링 & 피 뽑는 건강검진 미리 다녀오기',
    shortName: '스케일링 + 건강검진',
    category: '의료·혈광',
    costLevel: 'low',
    costLabel: '보험 1~3만 원',
    locationLevel: 'nearby',
    locationLabel: '동네 치과·내과',
    timeSlot: 'morning',
    timeLabel: '오전',
    durationMin: 60,
    involvesNeedles: true,
    mulsangWhy: '아파서 실려 가기 전에 멀쩡할 때 의원 문턱을 먼저 밟아두는 게 병액 떼는 정석일세. 잇몸 피 살짝 비치고 채혈 한 번 하면 혈광도 덤으로 치르네.',
    actionTip: '올해 치과 보험 스케일링은 해 넘기면 날아가니 연말 전에 얼른 다녀오게나.',
    covers: { bleeding: 0.86, health_vitality: 0.94 }
  },
  {
    id: 'dental_scaling_only',
    vaccineCode: '치아첩',
    name: '동네 치과 가서 스케일링만 가볍게 받기',
    shortName: '치과 스케일링',
    category: '의료·혈광',
    costLevel: 'low',
    costLabel: '보험 약 1.6만 원',
    locationLevel: 'nearby',
    locationLabel: '동네 치과',
    timeSlot: 'morning',
    timeLabel: '오전',
    durationMin: 35,
    involvesNeedles: false,
    mulsangWhy: '주사 바늘 질색하는 사람은 치과 스케일링이 딱일세. 쇠 기구에 잇몸 피 살짝 비치는 걸로 칼날·병원 액땜을 깔끔하게 끝내는 법이지.',
    actionTip: '묵은 치석 털어내면서 올해 입방아 오를 구설 기운도 같이 헹궈낸다고 생각하게.',
    covers: { bleeding: 0.72, health_vitality: 0.84, legal_gossip: 0.40 }
  },
  {
    id: 'free_giveaway_donate',
    vaccineCode: '나눔첩',
    name: '안 쓰는 물건 이웃에 무료나눔 & 가게에 기부하기',
    shortName: '무료나눔 + 물품기부',
    category: '손재·나눔',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'nearby',
    locationLabel: '집·동네 나눔',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 60,
    involvesNeedles: false,
    mulsangWhy: '돈이나 물건이 억울하게 나갈 팔자엔 제 손으로 기분 좋게 남 줘버리는 게 약일세. 묵은 물건과 작별하면 사람과 헤어질 탈도 대신 치러주지.',
    actionTip: '일 년 내내 손 안 댄 물건 딱 다섯 점만 골라 먼지 닦아서 보내게나.',
    covers: { wealth_loss: 0.90, relationship: 0.74, document_career: 0.45, mental_ghost: 0.48 }
  },
  {
    id: 'haircut_makeover',
    vaccineCode: '이발첩',
    name: '미용실 가서 과감하게 머리 자르고 기분 바꾸기',
    shortName: '과감한 이발·변신',
    category: '절단·쇄신',
    costLevel: 'low',
    costLabel: '1.5~3만 원',
    locationLevel: 'nearby',
    locationLabel: '동네 미용실',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 50,
    involvesNeedles: false,
    mulsangWhy: '가위와 면도날로 머리카락 싹둑 자르는 것도 훌륭한 쇠붙이 액땜이라네. 바늘 무서운 사람에겐 이게 제일 만만하고 개운한 처방이지.',
    actionTip: '늘 하던 머리보다 조금만 더 시원하게 다듬고 나오게. 묵은 심란함도 같이 잘려 나갈 걸세.',
    covers: { bleeding: 0.66, shame: 0.56, mental_ghost: 0.58, relationship: 0.48 }
  },
  {
    id: 'civic_office_tax',
    vaccineCode: '관청첩',
    name: '주민센터 서류 정리 & 밀린 세금·공과금 미리 완납하기',
    shortName: '관청 서류 + 세금 선납',
    category: '관재·문서',
    costLevel: 'free',
    costLabel: '공짜 (수수료 소액)',
    locationLevel: 'nearby',
    locationLabel: '주민센터·홈택스',
    timeSlot: 'morning',
    timeLabel: '낮 틈새',
    durationMin: 40,
    involvesNeedles: false,
    mulsangWhy: '관재수라는 게 별거 있나, 관청 문턱 넘을 기운이지. 나쁜 일로 불려 가기 전에 좋은 용무로 먼저 들르고 나라에 낼 돈 깔끔히 내버리면 끝일세.',
    actionTip: '과태료나 지방세 남은 거 없는지 조회해서 싹 털어두고, 중요한 계약서 한 군데 모아두게.',
    covers: { legal_gossip: 0.92, document_career: 0.85, wealth_loss: 0.65 }
  },
  {
    id: 'winter_train_trip',
    vaccineCode: '역마첩',
    name: '당일치기 겨울바다나 산으로 바람 쐬고 오기',
    shortName: '겨울바다·산 당일치기',
    category: '역마·수기',
    costLevel: 'any',
    costLabel: '3~7만 원',
    locationLevel: 'any',
    locationLabel: '근교 바다·산',
    timeSlot: 'midday',
    timeLabel: '낮',
    durationMin: 300,
    involvesNeedles: false,
    mulsangWhy: '역마가 동했을 땐 집에 처박혀 있으면 오히려 속이 터지네. 제 발로 먼 바람 쐬고 바닷물 기운 마시고 오면 이동 탈도, 화기도 한 번에 풀리지.',
    actionTip: '혼자 훌쩍 다녀오면 잠시 떨어져 있는 흉내까지 내니 인연 마찰 액땜도 덤으로 되네.',
    covers: { travel_traffic: 0.92, fire_burnout: 0.80, relationship: 0.66, mental_ghost: 0.68 }
  },
  {
    id: 'karaoke_or_acting',
    vaccineCode: '흥취첩',
    name: '노래방 가서 목청껏 부르거나 원데이 춤·연기 체험하기',
    shortName: '노래방 열창 / 원데이 체험',
    category: '망신·발산',
    costLevel: 'low',
    costLabel: '3천~3만 원',
    locationLevel: 'nearby',
    locationLabel: '노래방·동네 공방',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 60,
    involvesNeedles: false,
    mulsangWhy: '체면 차리다 곪으면 꼭 망신살로 터지네. 미리 목청 높여 노래 부르고 몸 흔들며 한바탕 망가져 두면 구설도, 체면 탈도 싹 비껴간다네.',
    actionTip: '평소 절대 안 부르던 신나는 노래 딱 세 곡만 완창하고 나오게. 가슴이 뻥 뚫릴 걸세.',
    covers: { shame: 0.88, legal_gossip: 0.64, fire_burnout: 0.56, mental_ghost: 0.52 }
  },
  {
    id: 'acupuncture_clinic',
    vaccineCode: '침구첩',
    name: '동네 한의원 가서 침·부항 맞고 쌍화탕 한 잔 하기',
    shortName: '한의원 침·부항',
    category: '혈광·기력',
    costLevel: 'low',
    costLabel: '1~2만 원',
    locationLevel: 'nearby',
    locationLabel: '동네 한의원',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 45,
    involvesNeedles: true,
    mulsangWhy: '내 같은 한의원 가서 침 몇 방 맞고 나쁜 피 살짝 빼는 것만큼 점잖은 혈광 액땜이 또 있나. 뭉친 어깨 풀고 기력까지 챙기니 일석이조지.',
    actionTip: '올 한 해 제일 뻐근했던 목이랑 어깨 위주로 침 맞고 따뜻한 차 한 잔 천천히 마시게.',
    covers: { bleeding: 0.80, health_vitality: 0.84, fire_burnout: 0.58 }
  },
  {
    id: 'treat_friends_apology',
    vaccineCode: '인심첩',
    name: '가까운 이에게 밥 한 끼 쿨하게 사며 안부 전하기',
    shortName: '밥 한 끼 사기 + 안부',
    category: '손재·화합',
    costLevel: 'any',
    costLabel: '3~6만 원',
    locationLevel: 'nearby',
    locationLabel: '단골 식당·카페',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 90,
    involvesNeedles: false,
    mulsangWhy: '돈 나갈 운일 땐 생돈 날리지 말고 아끼는 사람 입에 밥 넣어주는 게 제일 남는 장사일세. 인심 쓰면 구설도 잠잠해지고 서먹한 인연도 녹는다네.',
    actionTip: '계산대 앞에서 눈치 보지 말고 쿨하게 먼저 긁어야 손재수 액땜 약발이 제대로 받네.',
    covers: { wealth_loss: 0.86, relationship: 0.84, legal_gossip: 0.74 }
  },
  {
    id: 'vehicle_shoe_check',
    vaccineCode: '발길첩',
    name: '차 바퀴·자전거·신발 밑창 꼼꼼히 살펴 고쳐두기',
    shortName: '차·신발 미리 점검',
    category: '역마·안전',
    costLevel: 'low',
    costLabel: '공짜~3만 원',
    locationLevel: 'nearby',
    locationLabel: '정비소·수선집',
    timeSlot: 'morning',
    timeLabel: '오전',
    durationMin: 45,
    involvesNeedles: false,
    mulsangWhy: '길 위에서 놀랄 기운이 비칠 땐 타는 것과 신는 것부터 손보는 법일세. 미리 푼돈 들여 고쳐두면 큰 사고 막고 다칠 탈까지 비껴가지.',
    actionTip: '차가 없으면 매일 신는 운동화 깨끗이 빨고 깔창만 새 걸로 갈아도 충분하네.',
    covers: { travel_traffic: 0.88, bleeding: 0.50 }
  },
  {
    id: 'shred_docs_cleanup',
    vaccineCode: '정리첩',
    name: '묵은 영수증·서류 찢어 버리고 안 쓰는 구독 해지하기',
    shortName: '묵은 서류 파쇄 + 구독 정리',
    category: '문서·정리',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 책상 앞',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 45,
    involvesNeedles: false,
    mulsangWhy: '지나간 종이 쪼가리를 제 손으로 북북 찢어 버리면 문서 꼬일 탈이 풀린다네. 새고 있던 자동결제 구독도 끊어내니 돈 새는 구멍까지 막히지.',
    actionTip: '세 달 넘게 안 쓴 정기구독 딱 하나만 찾아서 오늘 바로 해지하게나.',
    covers: { document_career: 0.90, relationship: 0.66, wealth_loss: 0.64, legal_gossip: 0.48 }
  },
  {
    id: 'fire_safety_water',
    vaccineCode: '수화첩',
    name: '집 안 멀티탭 먼지 털고 하루 물 8잔 마시기',
    shortName: '전선 점검 + 물 보충',
    category: '화기·안전',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 안',
    timeSlot: 'morning',
    timeLabel: '틈새 시간',
    durationMin: 25,
    involvesNeedles: false,
    mulsangWhy: '불기운이 센 해엔 집 안 전선부터 살펴야 탈이 없네. 낡은 콘센트 먼지 싹 털어내고, 몸에도 시원한 물 여덟 잔 부어 넣어 열기를 식히게.',
    actionTip: '책상 옆에 큰 물병 하나 갖다 두고 틈틈이 비우는 것만으로도 화기가 한결 누그러지네.',
    covers: { fire_burnout: 0.90, health_vitality: 0.56 }
  },
  {
    id: 'temple_incense_meditation',
    vaccineCode: '청심첩',
    name: '절이나 성당·고궁 천천히 걸으며 마음 비우기',
    shortName: '절·고궁 조용한 산책',
    category: '심란·정화',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'nearby',
    locationLabel: '근처 절·성당·고궁',
    timeSlot: 'midday',
    timeLabel: '낮',
    durationMin: 70,
    involvesNeedles: false,
    mulsangWhy: '마음이 뒤숭숭하고 꿈자리 사나울 땐 맑은 터에 가서 조용히 숨 고르는 게 제일이지. 향냄새나 겨울 찬 공기 마시며 걷다 보면 잡념이 흩어지네.',
    actionTip: '전화기 주머니에 넣어두고 딱 이십 분만 아무 생각 없이 천천히 걸어보게나.',
    covers: { mental_ghost: 0.92, fire_burnout: 0.64, legal_gossip: 0.56, health_vitality: 0.48 }
  },
  {
    id: 'escape_room_thriller',
    vaccineCode: '해방첩',
    name: '방탈출 카페 가거나 무서운 영화 한 편 보기',
    shortName: '방탈출 / 스릴러 관람',
    category: '재살·심란',
    costLevel: 'low',
    costLabel: '1.5~2.8만 원',
    locationLevel: 'nearby',
    locationLabel: '방탈출·영화관',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 80,
    involvesNeedles: false,
    mulsangWhy: '답답하게 갇히거나 깜짝 놀랄 기운이 비칠 땐, 돈 내고 방탈출 가서 미리 갇혔다 탈출하고 한 번 놀라두는 게 아주 영리한 액땜일세.',
    actionTip: '탈출 못 해도 상관없네. 웃으며 문 열고 나오는 순간 답답한 기운이 툭 풀릴 걸세.',
    covers: { mental_ghost: 0.84, legal_gossip: 0.76, shame: 0.46 }
  },
  {
    id: 'swimming_or_run',
    vaccineCode: '수기첩',
    name: '수영장 자유수영이나 강변 가볍게 달리기',
    shortName: '자유수영 / 강변 달리기',
    category: '수기·기력',
    costLevel: 'low',
    costLabel: '공짜~8천 원',
    locationLevel: 'nearby',
    locationLabel: '공공수영장·강변',
    timeSlot: 'morning',
    timeLabel: '오전',
    durationMin: 60,
    involvesNeedles: false,
    mulsangWhy: '속에 열이 꽉 차 있을 땐 물속에 풍덩 들어가 헤엄치거나 강바람 맞으며 땀 빼는 게 특효약이지. 역마 기운도 건강한 땀으로 싹 빠진다네.',
    actionTip: '수영할 줄 알면 딱 삼십 분만 물에 떠 있어도 불기운이 거짓말처럼 가라앉네.',
    covers: { fire_burnout: 0.88, health_vitality: 0.82, travel_traffic: 0.64 }
  },
  {
    id: 'flu_vaccine_firstaid',
    vaccineCode: '면역첩',
    name: '독감 예방주사 맞고 집 상비약 통 새로 챙기기',
    shortName: '예방접종 + 상비약 정비',
    category: '기력·혈광',
    costLevel: 'low',
    costLabel: '2~4만 원',
    locationLevel: 'nearby',
    locationLabel: '동네 의원·약국',
    timeSlot: 'morning',
    timeLabel: '오전',
    durationMin: 40,
    involvesNeedles: true,
    mulsangWhy: '주사 바늘 한 방으로 피 볼 탈도 미리 치르고, 겨울 감기 병액까지 진짜로 막아주니 이만한 일거양득 처방이 어디 있겠나.',
    actionTip: '집에 굴러다니는 기한 지난 약은 싹 버리고 새 반창고 하나 사다 넣어두게.',
    covers: { health_vitality: 0.94, bleeding: 0.76 }
  },
  {
    id: 'book_donate_class',
    vaccineCode: '학문첩',
    name: '안 보는 책 도서관에 보내고 새 배움 하나 기웃거리기',
    shortName: '헌책 기증 + 새 배움',
    category: '문서·성장',
    costLevel: 'low',
    costLabel: '공짜~3만 원',
    locationLevel: 'nearby',
    locationLabel: '도서관·동네 강좌',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 75,
    involvesNeedles: false,
    mulsangWhy: '문서운이 흔들릴 땐 묵은 책 몇 권 흘려보내고 새 공부를 들이는 게 정석일세. 허탈한 마음도 무언가 새로 배우면 금세 차오르지.',
    actionTip: '책장에 먼지 쌓인 책 세 권만 골라 기증하고, 새해에 쓸 공책 한 권 사두게나.',
    covers: { document_career: 0.86, mental_ghost: 0.60 }
  },
  {
    id: 'volunteer_service',
    vaccineCode: '적선첩',
    name: '반나절 봉사활동이나 동네 쓰레기 줍기 산책하기',
    shortName: '동네 플로깅 / 봉사',
    category: '적선·개운',
    costLevel: 'free',
    costLabel: '공짜 (시간 기부)',
    locationLevel: 'any',
    locationLabel: '동네 공원·봉사처',
    timeSlot: 'midday',
    timeLabel: '낮',
    durationMin: 120,
    involvesNeedles: false,
    mulsangWhy: '예부터 남 돕는 적선(積善)만 한 액땜이 없다 했네. 몸 써서 좋은 일 한 번 하고 나면 손재도, 구설도, 험한 살기도 다 맥없이 물러나지.',
    actionTip: '거창할 것 없네. 봉투 하나 들고 동네 한 바퀴 돌며 쓰레기 주워도 훌륭한 적선일세.',
    covers: { wealth_loss: 0.78, legal_gossip: 0.76, relationship: 0.72, bleeding: 0.48 }
  },
  {
    id: 'home_bath_salt_reset',
    vaccineCode: '정화첩',
    name: '집에서 따뜻한 족욕 + 현관 닦고 베개 커버 갈기',
    shortName: '집 족욕 + 현관·침구 정화',
    category: '집콕·정화',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 50,
    involvesNeedles: false,
    mulsangWhy: '밖에 나가기 귀찮으면 집에서 이 첩약으로 끝내게. 발 데우고 신발장 먼지 싹 닦아 베개 커버만 갈아 끼워도 묵은 탁기가 싹 씻겨 나간다네.',
    actionTip: '현관은 복이 드나드는 입구라네. 신발만 가지런히 정리해도 기운이 달라질 걸세.',
    covers: { fire_burnout: 0.76, mental_ghost: 0.78, shame: 0.62, health_vitality: 0.64 }
  },
  {
    id: 'online_micro_donation',
    vaccineCode: '보시첩',
    name: '잠자는 카드 포인트 전액 기부하기 (집에서 5분)',
    shortName: '카드 포인트 전액 기부',
    category: '집콕·손재',
    costLevel: 'free',
    costLabel: '공짜 (포인트)',
    locationLevel: 'home',
    locationLabel: '집 (핸드폰 5분)',
    timeSlot: 'anytime',
    timeLabel: '틈새 시간',
    durationMin: 15,
    involvesNeedles: false,
    mulsangWhy: '집에서 꼼짝 안 하고 5분 만에 손재수 막는 제일 편한 약일세. 묵혀둔 포인트 시원하게 털어 기부해 버리면 돈 새는 탈이 얌전해진다네.',
    actionTip: '해피빈이나 같이가치, 카드사 앱 들어가서 잠자는 포인트 남김없이 보내버리게.',
    covers: { wealth_loss: 0.88, legal_gossip: 0.56, document_career: 0.48 }
  },
  {
    id: 'digital_security_audit',
    vaccineCode: '문단속첩',
    name: '중요 비밀번호 바꾸고 휴면계좌 한 번에 정리하기',
    shortName: '비밀번호·휴면계좌 정리',
    category: '집콕·문서',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 (PC·폰)',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 35,
    involvesNeedles: false,
    mulsangWhy: '요즘 세상에 도둑맞고 문서 꼬이는 건 다 전화기랑 계좌에서 터지네. 비밀번호 새로 갈고 안 쓰는 통장 정리해 두면 구설도, 손재도 딱 막히지.',
    actionTip: '어카운트인포 앱 한 번 켜서 잊고 있던 자투리 잔돈까지 싹 챙겨 오게나.',
    covers: { document_career: 0.84, legal_gossip: 0.78, wealth_loss: 0.66 }
  },
  {
    id: 'home_grooming_discard',
    vaccineCode: '단정첩',
    name: '손발톱 단정히 깎고 금 간 그릇·고장 물건 바로 버리기',
    shortName: '손발톱 정리 + 깨진 물건 폐기',
    category: '집콕·절단',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 25,
    involvesNeedles: false,
    mulsangWhy: '바늘도 외출도 부담스럽다면 손톱깎이로 단정히 다듬고 이 빠진 컵·고장 난 우산 미련 없이 내다 버리게. 깨진 물건 치우면 흉한 기운도 같이 나가네.',
    actionTip: '안 가는 시계나 금 간 머그컵은 집에 두는 게 아니니 오늘 바로 비우게나.',
    covers: { bleeding: 0.56, relationship: 0.60, travel_traffic: 0.50 }
  },
  {
    id: 'unfamiliar_walk_10k',
    vaccineCode: '유람첩',
    name: '안 가본 옆 동네 골목 산책 & 동네 서점 기웃거리기',
    shortName: '낯선 옆 동네 산책',
    category: '역마·환기',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'nearby',
    locationLabel: '인근 낯선 동네',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 75,
    involvesNeedles: false,
    mulsangWhy: '멀리 여행 갈 틈 없을 땐 옆 동네만 걸어도 역마 기운이 풀린다네. 늘 다니던 길 벗어나 낯선 골목 한 바퀴 돌면 답답한 마음도 같이 트이지.',
    actionTip: '집에 올 때 딱 두 정거장 전에 내려서 골목 구경하며 걸어오게나.',
    covers: { travel_traffic: 0.78, mental_ghost: 0.72, document_career: 0.56 }
  },
  {
    id: 'digital_silence_24h',
    vaccineCode: '묵언첩',
    name: '하루 동안 SNS·단톡방 알림 끄고 입 닫고 쉬기',
    shortName: '하루 디지털 묵언수행',
    category: '집콕·구설',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 (어디서나)',
    timeSlot: 'evening',
    timeLabel: '저녁~다음날',
    durationMin: 60,
    involvesNeedles: false,
    mulsangWhy: '구설수며 다툼이며 열에 여덟은 홧김에 보낸 톡 한 줄에서 나네. 하루만 폰 알림 끄고 조용히 쉬면 말 탈도, 인연 탈도, 속 불도 싹 가라앉지.',
    actionTip: '밤에 휴대폰 거실에 두고 자게. 다음 날 아침 머리가 얼마나 맑은지 놀랄 걸세.',
    covers: { legal_gossip: 0.84, relationship: 0.76, fire_burnout: 0.72, mental_ghost: 0.62 }
  },
  {
    id: 'self_roast_toast',
    vaccineCode: '해학첩',
    name: '연말 자리에서 내 작은 실수담 먼저 웃으며 털어놓기',
    shortName: '내 실수담 먼저 풀기',
    category: '망신·관계',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '가족 식탁·연말 모임',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 20,
    involvesNeedles: false,
    mulsangWhy: '남이 내 흉보기 전에 내가 먼저 웃으며 실수담 하나 풀어버리면 망신살이 할 일이 없어진다네. 돈 한 푼 안 들이고 구설을 웃음으로 바꾸는 비방이지.',
    actionTip: '"올해 나 이런 바보 같은 짓 했어" 하고 한 번 크게 웃고 털어버리게나.',
    covers: { shame: 0.85, legal_gossip: 0.66, relationship: 0.72 }
  },
  {
    id: 'closet_10_new_socks',
    vaccineCode: '환복첩',
    name: '안 입는 옷 몇 벌 비우고 새 양말·속옷 꺼내 입기',
    shortName: '헌 옷 비우기 + 새 양말',
    category: '집콕·쇄신',
    costLevel: 'low',
    costLabel: '공짜~1.5만 원',
    locationLevel: 'home',
    locationLabel: '집 옷장 앞',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 40,
    involvesNeedles: false,
    mulsangWhy: '묵은 옷 벗어 비우고 새 속옷·양말 신는 건 옛날부터 새해 액 막는 제일 흔하고 좋은 풍습일세. 망신 탈도, 인연 탈도, 손재도 골고루 덜어주지.',
    actionTip: '목 늘어난 티셔츠랑 구멍 난 양말은 미련 두지 말고 오늘 바로 내보내게.',
    covers: { shame: 0.66, relationship: 0.66, wealth_loss: 0.58, travel_traffic: 0.50 }
  },
  {
    id: 'spicy_food_sweat',
    vaccineCode: '이열첩',
    name: '얼큰하게 매운 음식 먹고 땀 뻘뻘 빼기',
    shortName: '매운 음식 먹고 땀 빼기',
    category: '화기·발산',
    costLevel: 'low',
    costLabel: '1~2만 원',
    locationLevel: 'nearby',
    locationLabel: '동네 식당·배달',
    timeSlot: 'midday',
    timeLabel: '점심·저녁',
    durationMin: 45,
    involvesNeedles: false,
    mulsangWhy: '속에 화가 꽉 막혀 있을 땐 이열치열로 매운 거 한 그릇 먹고 땀과 눈물 살짝 빼는 게 의외로 직방일세. 답답한 구설 기운도 땀구멍으로 싹 빠져나가지.',
    actionTip: '속 상하지 않게 우유나 계란찜 곁들여 먹고, 식사 뒤엔 찬물 한 잔으로 마무리하게.',
    covers: { fire_burnout: 0.74, legal_gossip: 0.58, shame: 0.50, health_vitality: 0.45 }
  },
  {
    id: 'lottery_planned_loss',
    vaccineCode: '해학첩',
    name: '복권 1~3천 원어치 사서 쿨하게 꽝 즐기기',
    shortName: '소액 복권으로 푼돈 흘리기',
    category: '손재·해학',
    costLevel: 'low',
    costLabel: '1천~3천 원',
    locationLevel: 'nearby',
    locationLabel: '동네 복권방',
    timeSlot: 'afternoon',
    timeLabel: '오후 틈새',
    durationMin: 15,
    involvesNeedles: false,
    mulsangWhy: '손재수라는 건 결국 푼돈이라도 한 번 날려야 직성이 풀리는 기운일세. 커피 한 잔 값만 딱 정해 사서 꽝 나오면 액땜 끝이고, 혹시 맞으면 그건 개운이지.',
    actionTip: '욕심내서 많이 사면 액땜이 아니라 투기라네. 딱 3천 원 넘기지 말게나.',
    covers: { wealth_loss: 0.76, mental_ghost: 0.48, document_career: 0.40 }
  },
  {
    id: 'solo_dining_movie',
    vaccineCode: '독행첩',
    name: '혼자 영화관이나 식당 가서 당당히 혼영·혼밥 즐기기',
    shortName: '당당한 혼밥·혼영 나들이',
    category: '인연·체면',
    costLevel: 'low',
    costLabel: '1.5~2.5만 원',
    locationLevel: 'nearby',
    locationLabel: '영화관·단골 식당',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 130,
    involvesNeedles: false,
    mulsangWhy: '이별수나 고독 기운이 비칠 땐 사람과 싸워 떨어지기 전에 스스로 혼자 즐겁게 노는 게 상책일세. 남 시선 신경 안 쓰고 앉아 있으니 체면 탈도 같이 누그러지지.',
    actionTip: '평소 꼭 보고 싶었던 영화 한 편 골라 팝콘 쥐고 온전히 내 시간을 보내게나.',
    covers: { relationship: 0.84, shame: 0.70, mental_ghost: 0.68 }
  },
  {
    id: 'red_bean_cold_rinse',
    vaccineCode: '동지첩',
    name: '팥죽·시루떡 나눠 먹고 찬물로 세수하며 기운 깨우기',
    shortName: '팥죽 나누기 + 찬물 세수',
    category: '전통·수기',
    costLevel: 'low',
    costLabel: '5천~1.5만 원',
    locationLevel: 'home',
    locationLabel: '집·동네 떡집',
    timeSlot: 'morning',
    timeLabel: '오전',
    durationMin: 30,
    involvesNeedles: false,
    mulsangWhy: '예부터 붉은 팥은 잡귀와 뒤숭숭한 살을 쫓는 으뜸 음식이라 했네. 이웃이나 가족과 한 그릇 나누고 찬물 세수로 정신을 번쩍 깨우면 화기와 심란함이 싹 가시지.',
    actionTip: '팥죽이 번거로우면 팥빵이나 시루떡 한 팩 사서 주변 사람과 나눠 먹어도 약발은 같네.',
    covers: { mental_ghost: 0.84, fire_burnout: 0.72, legal_gossip: 0.56, health_vitality: 0.54 }
  },
  {
    id: 'used_trade_discount',
    vaccineCode: '에누리첩',
    name: '중고거래에서 시세보다 조금 깎아 쿨하게 넘겨주기',
    shortName: '중고거래 쿨하게 에누리',
    category: '손재·문서',
    costLevel: 'free',
    costLabel: '공짜 (오히려 소액 수익)',
    locationLevel: 'nearby',
    locationLabel: '동네 직거래·택배',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 40,
    involvesNeedles: false,
    mulsangWhy: '손재가 들 땐 일부러 몇 천 원 밑지고 팔아주는 게 기가 막힌 물상대체일세. "조금 손해 봤다" 하고 웃어넘기는 순간 큰돈 깨질 운이 얌전히 지나간다네.',
    actionTip: '구매자가 에누리 부탁하면 기분 좋게 깎아주고, 깔끔히 거래를 마무리하게나.',
    covers: { wealth_loss: 0.85, document_career: 0.62, relationship: 0.56 }
  },
  {
    id: 'sunrise_hill_hike',
    vaccineCode: '양기첩',
    name: '이른 아침 동네 뒷산 올라 겨울 햇볕 듬뿍 쬐기',
    shortName: '아침 뒷산 산행 + 햇볕 쬐기',
    category: '역마·기력',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'nearby',
    locationLabel: '동네 뒷산·둘레길',
    timeSlot: 'morning',
    timeLabel: '이른 오전',
    durationMin: 90,
    involvesNeedles: false,
    mulsangWhy: '마음이 가라앉고 기력이 처질 땐 아침 햇볕을 정수리로 좍 받아야 하네. 제 발로 산길 밟아 땀을 살짝 내면 역마 기운과 잡념이 산바람에 흩어지지.',
    actionTip: '꼭 높은 산일 필요 없네. 집 근처 언덕이나 둘레길 40분만 걸어도 충분하네.',
    covers: { travel_traffic: 0.82, mental_ghost: 0.80, health_vitality: 0.78 }
  },
  {
    id: 'car_wash_detailing',
    vaccineCode: '세차첩',
    name: '손세차·하부세차로 차나 자전거 묵은 때 싹 씻어내기',
    shortName: '차·자전거 묵은 때 세차',
    category: '역마·수기',
    costLevel: 'low',
    costLabel: '5천~2만 원',
    locationLevel: 'nearby',
    locationLabel: '셀프세차장',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 50,
    involvesNeedles: false,
    mulsangWhy: '오가는 탈것에 붙은 묵은 먼지를 시원한 물줄기로 씻어내는 게 길 위 사고 막는 좋은 물상일세. 물기운도 보태지니 들뜬 화기도 함께 가라앉네.',
    actionTip: '차가 없으면 자전거 물걸레질이나 매일 메는 가방·우산 깨끗이 닦는 걸로 대신하게.',
    covers: { travel_traffic: 0.84, fire_burnout: 0.66, mental_ghost: 0.52 }
  },
  {
    id: 'thrill_ride_park',
    vaccineCode: '담력첩',
    name: '놀이기구·케이블카·전망대 등 아찔한 스릴 한 번 겪기',
    shortName: '아찔한 놀이기구 / 전망대',
    category: '심란·역마',
    costLevel: 'any',
    costLabel: '1.5~5만 원',
    locationLevel: 'any',
    locationLabel: '놀이공원·전망대·케이블카',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 150,
    involvesNeedles: false,
    mulsangWhy: '깜짝 놀라거나 심장 철렁할 기운이 올 땐, 안전한 곳에서 미리 소리 한 번 지르고 내려오는 게 묘약일세. 높은 데서 바람 쐬면 답답한 운도 확 트이지.',
    actionTip: '고소공포가 심하면 무리하지 말고 VR 체험이나 아찔한 다큐멘터리로 대신하게나.',
    covers: { mental_ghost: 0.82, travel_traffic: 0.72, shame: 0.54 }
  },
  {
    id: 'ceramic_or_ice_break',
    vaccineCode: '파쇄첩',
    name: '도자기 공방 체험 또는 얼음·견과류 속 시원히 깨부수기',
    shortName: '도자기 빚기 / 얼음 깨부수기',
    category: '파살·화기',
    costLevel: 'low',
    costLabel: '공짜~3만 원',
    locationLevel: 'home',
    locationLabel: '집·동네 공방',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 45,
    involvesNeedles: false,
    mulsangWhy: '뭔가 깨지고 틀어질 기운(파살)이 비칠 땐 내 손으로 호두나 얼음을 바삭 깨뜨려 버리면 되네. 흙 만지며 그릇 빚는 것도 들뜬 기운을 묵직하게 눌러주지.',
    actionTip: '집이라면 호두·피스타치오 까먹으며 껍질 깨기만 해도 깨짐 액땜이 쏠쏠하네.',
    covers: { document_career: 0.74, fire_burnout: 0.64, relationship: 0.62, legal_gossip: 0.50 }
  },
  {
    id: 'delete_old_embarrassing_files',
    vaccineCode: '흑역사첩',
    name: '앨범·메모 속 부끄러운 흑역사 사진·글 정리해 비우기',
    shortName: '묵은 흑역사 사진·글 비우기',
    category: '집콕·망신',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 (핸드폰·PC)',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 35,
    involvesNeedles: false,
    mulsangWhy: '지나간 부끄러운 기록을 제 손으로 들여다보고 한 번 웃은 뒤 휴지통 비워버리면 망신살과 묵은 미련이 함께 털린다네. 서류·파일 정리 효과도 크지.',
    actionTip: '휴지통 비우기 버튼까지 꾹 눌러야 묵은 기운이 완전히 빠져나가네.',
    covers: { shame: 0.80, relationship: 0.68, document_career: 0.66, mental_ghost: 0.62 }
  },
  {
    id: 'organ_or_redcross_pledge',
    vaccineCode: '생명첩',
    name: '적십자 회비 납부 또는 생명나눔 희망등록 살펴보기',
    shortName: '적십자 후원 / 생명나눔 등록',
    category: '집콕·혈광',
    costLevel: 'low',
    costLabel: '공짜~1만 원',
    locationLevel: 'home',
    locationLabel: '집 (온라인)',
    timeSlot: 'anytime',
    timeLabel: '틈새 시간',
    durationMin: 20,
    involvesNeedles: false,
    mulsangWhy: '바늘이 무서워 헌혈 못 하는 사람에겐 생명을 돕는 일에 마음을 보태는 게 훌륭한 대안일세. 남 살리는 기운이 쌓이면 피 볼 탈과 구설이 절로 비껴가지.',
    actionTip: '가족과 미리 뜻만 나누고 소액의 응급·의료 후원으로 마음을 보태도 충분하네.',
    covers: { bleeding: 0.70, wealth_loss: 0.72, legal_gossip: 0.60 }
  },
  {
    id: 'derma_or_eye_check',
    vaccineCode: '진료첩',
    name: '미뤄둔 안과·피부과·정형외과 동네 병원 딱 한 곳 들르기',
    shortName: '미뤄둔 동네 병원 검진',
    category: '의료·기력',
    costLevel: 'low',
    costLabel: '진료비 1~2만 원',
    locationLevel: 'nearby',
    locationLabel: '동네 의원',
    timeSlot: 'morning',
    timeLabel: '오전',
    durationMin: 45,
    involvesNeedles: false,
    mulsangWhy: '큰 병 얻어 눕기 전에 눈이나 피부, 허리처럼 살짝 신경 쓰이던 데를 제 발로 가볍게 짚어두게. 주사 없이도 병원 출입 액땜과 건강 챙기기가 한 번에 끝나네.',
    actionTip: '의사 선생님한테 "큰 문제 없네요" 소리 한 번 듣고 나오면 마음의 병액까지 싹 낫지.',
    covers: { health_vitality: 0.88, bleeding: 0.54, mental_ghost: 0.48 }
  },
  {
    id: 'warm_drink_to_neighbor',
    vaccineCode: '정담첩',
    name: '경비원·택배기사님·이웃에게 따뜻한 음료 한 캔 건네기',
    shortName: '이웃·기사님께 따뜻한 음료',
    category: '구설·화합',
    costLevel: 'low',
    costLabel: '2천~5천 원',
    locationLevel: 'nearby',
    locationLabel: '집 앞·동네',
    timeSlot: 'midday',
    timeLabel: '낮',
    durationMin: 15,
    involvesNeedles: false,
    mulsangWhy: '작은 음료 한 캔 건네며 "올 한 해 고생 많으셨습니다" 한마디 얹어보게. 구설과 시비는 얼어붙은 마음에서 생기지만, 따뜻한 인심 앞엔 발붙일 곳이 없다네.',
    actionTip: '편의점에서 온장고 캔커피나 유자차 두어 개 집어 들고 가볍게 인사 건네보게나.',
    covers: { legal_gossip: 0.80, relationship: 0.78, wealth_loss: 0.62 }
  },
  {
    id: 'incense_ventilation_home',
    vaccineCode: '청풍첩',
    name: '창문 활짝 열어 집 안 대환기 & 향초·편백수 뿌리기',
    shortName: '집 안 대환기 + 향기 정화',
    category: '집콕·심란',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집',
    timeSlot: 'morning',
    timeLabel: '오전',
    durationMin: 25,
    involvesNeedles: false,
    mulsangWhy: '겨울이라고 창문 꽁꽁 닫아두면 탁한 기운이 집 안에 고여 마음까지 답답해지네. 찬 바람 십 분만 좍 통하게 하고 맑은 향을 피우면 귀문과 화기가 싹 빠져나가지.',
    actionTip: '현관문과 맞은편 창문을 동시에 열어 맞바람을 5분만 불어넣어 보게.',
    covers: { mental_ghost: 0.82, fire_burnout: 0.68, health_vitality: 0.54 }
  },
  {
    id: 'feed_winter_animals',
    vaccineCode: '방생첩',
    name: '겨울 새·길동물 먹이 챙겨주거나 화분·나무에 물 주기',
    shortName: '작은 생명 돌보기 (현대 방생)',
    category: '적선·혈광',
    costLevel: 'free',
    costLabel: '공짜~5천 원',
    locationLevel: 'nearby',
    locationLabel: '동네 공원·베란다',
    timeSlot: 'morning',
    timeLabel: '오전',
    durationMin: 25,
    involvesNeedles: false,
    mulsangWhy: '옛사람들이 험한 살을 누그러뜨릴 때 물고기나 새를 살려주는 방생(放生)을 했지. 작은 생명이나 시든 화분 하나 정성껏 돌봐주는 것만으로도 험한 기운이 순해지네.',
    actionTip: '집에 둔 화분 잎사귀 먼지 닦고 흙 갈아주는 것도 아주 좋은 생명 기운일세.',
    covers: { bleeding: 0.60, legal_gossip: 0.62, health_vitality: 0.64, relationship: 0.56 }
  },
  {
    id: 'wallet_bag_cleanse',
    vaccineCode: '주머니첩',
    name: '지갑·가방 속 묵은 영수증 싹 비우고 마른 천으로 닦기',
    shortName: '지갑·가방 비우고 닦기',
    category: '집콕·손재',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 20,
    involvesNeedles: false,
    mulsangWhy: '지갑에 기한 지난 영수증이 그득하면 재물 들어올 자리가 막히고 문서도 꼬인다네. 싹 털어내고 지폐 방향을 가지런히 맞추면 손재수가 한결 얌전해지지.',
    actionTip: '안 쓰는 포인트 카드·명함은 몽땅 빼서 지갑을 가볍게 만들어 두게나.',
    covers: { wealth_loss: 0.78, document_career: 0.74, travel_traffic: 0.45 }
  },
  {
    id: 'ewaste_old_meds_dispose',
    vaccineCode: '청소첩',
    name: '고장 난 충전기·폐건전지 & 묵은 약 수거함에 싹 버리기',
    shortName: '폐가전·묵은 약 수거함 배출',
    category: '화기·건강',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'nearby',
    locationLabel: '주민센터·약국 수거함',
    timeSlot: 'afternoon',
    timeLabel: '오후 틈새',
    durationMin: 30,
    involvesNeedles: false,
    mulsangWhy: '부푼 배터리나 낡은 전선은 진짜 불씨요, 기한 지난 약봉지는 묵은 병액이라네. 이걸 한 봉지 모아 제자리에 버리고 오면 화재 탈과 잔병 탈을 한 번에 치우지.',
    actionTip: '서랍 깊숙이 굴러다니는 정체 모를 케이블과 알약부터 먼저 꺼내보게나.',
    covers: { fire_burnout: 0.80, health_vitality: 0.74, document_career: 0.48 }
  },
  {
    id: 'phishing_guard_family_call',
    vaccineCode: '안부첩',
    name: '스미싱 차단 설정 켜고 가족·부모님께 안부 전화 한 통',
    shortName: '사기 예방 설정 + 가족 안부',
    category: '집콕·화합',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 (전화 15분)',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 20,
    involvesNeedles: false,
    mulsangWhy: '관재며 손재며 요즘은 엉뚱한 문자 하나 잘못 눌러 터지는 일이 태반일세. 보안 단속하고 뜸했던 가족 목소리 한 번 들으면 서먹한 인연 탈까지 싹 풀리지.',
    actionTip: '"별일 없죠? 연말이라 그냥 전화했어요" 딱 이 한마디면 충분하네.',
    covers: { legal_gossip: 0.72, wealth_loss: 0.68, relationship: 0.82 }
  },
  {
    id: 'letter_to_self_newyear',
    vaccineCode: '서원첩',
    name: '올 한 해 수고한 나에게 손편지 쓰고 새해 다짐 3줄 적기',
    shortName: '나에게 손편지 + 새해 다짐',
    category: '집콕·문서',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 책상 앞',
    timeSlot: 'evening',
    timeLabel: '조용한 밤',
    durationMin: 30,
    involvesNeedles: false,
    mulsangWhy: '공망이 걸려 허탈하거나 문서운이 흔들릴 땐 종이 위에 제 손으로 또박또박 글씨를 써 내려가는 게 마음을 다잡는 제일 고요한 약일세.',
    actionTip: '거창하게 쓰지 말고 올해 잘 버텨낸 일 한 줄, 내년엔 덜 애쓸 일 한 줄만 적어보게나.',
    covers: { document_career: 0.78, mental_ghost: 0.80, relationship: 0.56 }
  },
  {
    id: 'ear_or_skin_minor_care',
    vaccineCode: '시술첩',
    name: '피부과 작은 점·각질 관리 또는 눈썹 깔끔히 다듬기',
    shortName: '눈썹 다듬기 / 피부 소소한 관리',
    category: '혈광·쇄신',
    costLevel: 'low',
    costLabel: '공짜~3만 원',
    locationLevel: 'nearby',
    locationLabel: '집·피부과·뷰티샵',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 40,
    involvesNeedles: false,
    mulsangWhy: '얼굴에 걸린 자잘한 점 하나 빼거나 눈썹칼로 단정히 다듬는 것도 옛날부터 작은 쇠·불 기운을 미리 치러 큰 흉터를 막는 영리한 물상대체라네.',
    actionTip: '인상이 환해지면 괜히 시비 걸어올 사람도 한 발 물러서는 법일세.',
    covers: { bleeding: 0.68, shame: 0.64, mental_ghost: 0.52 }
  },
  {
    id: 'bumper_car_bump',
    vaccineCode: '충돌첩',
    name: '놀이공원·오락실 범퍼카 타며 일부러 쿵 부딪혀보기',
    shortName: '범퍼카 타고 쿵 부딪히기',
    category: '역마·충돌',
    costLevel: 'low',
    costLabel: '5천~1.5만 원',
    locationLevel: 'nearby',
    locationLabel: '놀이공원·실내 테마파크',
    timeSlot: 'afternoon',
    timeLabel: '오후',
    durationMin: 40,
    involvesNeedles: false,
    mulsangWhy: '차 몰다 찧는 탈이 비칠 땐 범퍼카 타고 안전하게 몇 번 들이받아 보는 게 제일 영리한 물상대체일세. 충돌하는 맛을 미리 봤으니 길 위 사고가 비껴가지.',
    actionTip: '허리 무리 안 가게 안전벨트 잘 매고, 웃으면서 가볍게 한두 번만 부딪혀보게나.',
    covers: { travel_traffic: 0.92, bleeding: 0.56, fire_burnout: 0.50, mental_ghost: 0.54 }
  },
  {
    id: 'soft_mat_fall',
    vaccineCode: '낙상첩',
    name: '두꺼운 이불이나 푹신한 매트 위에 일부러 철푸덕 드러눕기',
    shortName: '푹신한 매트 위에 드러눕기',
    category: '집콕·낙상',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 (침대·요가매트)',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 10,
    involvesNeedles: false,
    mulsangWhy: '길바닥에 넘어져 다칠 탈이 비칠 땐 푹신한 이불 깔고 제 발로 철푸덕 한 번 드러누워 보게. 몸이 바닥에 닿는 시늉만 안전하게 치러도 낙상 액이 빠진다네.',
    actionTip: '드러누운 김에 5분만 천장 보며 깊게 숨 고르면 지친 기력까지 덤으로 올라오지.',
    covers: { bleeding: 0.72, health_vitality: 0.62, mental_ghost: 0.56 }
  },
  {
    id: 'candle_blow_out',
    vaccineCode: '촛불첩',
    name: '작은 초 하나 켜서 잠시 바라보다 후 불어 끄기',
    shortName: '촛불 켜고 후 불어 끄기',
    category: '집콕·화기',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 10,
    involvesNeedles: false,
    mulsangWhy: '불기운이나 화재 탈이 엿보일 땐 작은 초 하나 켜서 불이 피었다 꺼지는 모양을 안전하게 미리 치러두게. 불씨를 내 손으로 잠재웠으니 큰 화가 비껴간다네.',
    actionTip: '불을 완전히 끈 뒤 창문을 잠깐 열어 연기까지 내보내면 속의 답답함도 싹 가시지.',
    covers: { fire_burnout: 0.88, mental_ghost: 0.70, relationship: 0.48 }
  },
  {
    id: 'paper_house_water',
    vaccineCode: '침수첩',
    name: '세면대나 욕조에 물 받고 종이집 띄워 살짝 적시기',
    shortName: '물에 종이집 살짝 적시기',
    category: '집콕·수기',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 욕실',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 15,
    involvesNeedles: false,
    mulsangWhy: '물 난리나 집안 습기·화기 탈이 스칠 땐 작은 종이집 하나 접어 세면대 물에 살짝 적셔보게. 집이 물에 젖는 흉내를 미리 냈으니 주거 탈과 열기가 누그러지네.',
    actionTip: '적신 종이는 깔끔히 버리고, 욕실 배수구 머리카락만 한 번 치워두면 금상첨화일세.',
    covers: { fire_burnout: 0.80, document_career: 0.60, mental_ghost: 0.64, health_vitality: 0.48 }
  },
  {
    id: 'hard_puzzle_fail',
    vaccineCode: '난제첩',
    name: '어려운 퍼즐·스도쿠 도전해서 일부러 한 번 막혀보기',
    shortName: '어려운 퍼즐 도전해 막혀보기',
    category: '집콕·문서',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 (종이·앱)',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 25,
    involvesNeedles: false,
    mulsangWhy: '일이나 시험에서 삐끗할 탈이 보일 땐 괜히 중요한 자리에서 막히지 말고, 어려운 퍼즐 붙잡고 일부러 한 번 헤매보게. 실패 맛을 미리 보면 본판에선 술술 풀리지.',
    actionTip: '못 풀고 내려놓아도 전혀 상관없네. "미리 한 번 막혔다" 하고 웃어넘기면 약발이 서네.',
    covers: { document_career: 0.86, shame: 0.56, mental_ghost: 0.58 }
  },
  {
    id: 'game_graceful_loss',
    vaccineCode: '패배첩',
    name: '온라인 게임·보드게임 한 판 붙고 쿨하게 패배 인정하기',
    shortName: '게임 한 판 지고 쿨하게 인정',
    category: '집콕·구설',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 (폰·PC·식탁)',
    timeSlot: 'evening',
    timeLabel: '저녁',
    durationMin: 25,
    involvesNeedles: false,
    mulsangWhy: '구설이나 시비, 체면 구길 기운이 낄 땐 게임 한 판에서 쿨하게 져주고 "잘하시네요" 한마디 건네보게. 남한테 밀리고 평가받는 기운을 가볍게 털어버리는 법일세.',
    actionTip: '졌다고 열내면 액땜이 아니라 화병이라네. 깔끔하게 박수 치고 끝내는 게 핵심이지.',
    covers: { legal_gossip: 0.84, shame: 0.78, relationship: 0.62, document_career: 0.52 }
  },
  {
    id: 'delete_unused_files',
    vaccineCode: '소실첩',
    name: '안 쓰는 파일·스크린샷 몽땅 지우고 휴지통 비우기',
    shortName: '안 쓰는 파일 삭제 + 휴지통 비우기',
    category: '집콕·데이터',
    costLevel: 'free',
    costLabel: '공짜',
    locationLevel: 'home',
    locationLabel: '집 (폰·PC)',
    timeSlot: 'anytime',
    timeLabel: '틈새 시간',
    durationMin: 20,
    involvesNeedles: false,
    mulsangWhy: '중요한 문서나 자료가 날아갈 탈이 보일 땐 쓸모없는 스크린샷과 묵은 파일을 제 손으로 몽땅 지워버리게. 자료 소실의 흉내를 미리 치러두면 진짜 소중한 파일은 무사하네.',
    actionTip: '지운 김에 진짜 중요한 사진이나 문서 하나만 클라우드에 백업해 두면 빈틈이 없지.',
    covers: { document_career: 0.88, wealth_loss: 0.52, mental_ghost: 0.56 }
  }
];

const TRADITIONAL_REMEDY_IDS = new Set([
  'blood_donation',
  'public_bath_cold',
  'dental_checkup_blood',
  'free_giveaway_donate',
  'haircut_makeover',
  'civic_office_tax',
  'acupuncture_clinic',
  'treat_friends_apology',
  'temple_incense_meditation',
  'volunteer_service',
  'home_bath_salt_reset',
  'closet_10_new_socks',
  'red_bean_cold_rinse',
  'feed_winter_animals',
  'ear_or_skin_minor_care',
  'home_grooming_discard'
]);

for (const item of REMEDY_CATALOG) {
  item.tradition = TRADITIONAL_REMEDY_IDS.has(item.id) ? '전통 비방' : '현대 신방';
}

const COST_RANK = { free: 0, low: 1, any: 2 };
const LOC_RANK = { home: 0, nearby: 1, any: 2 };
const SLOT_ORDER = { morning: 1, midday: 2, afternoon: 3, evening: 4, anytime: 5 };

const SAME_DAY_CONFLICTS = [
  ['blood_donation', 'public_bath_cold'],
  ['blood_donation', 'swimming_or_run'],
  ['blood_donation', 'winter_train_trip'],
  ['blood_donation', 'volunteer_service'],
  ['flu_vaccine_firstaid', 'public_bath_cold'],
  ['flu_vaccine_firstaid', 'swimming_or_run']
];

export const PACE_OPTIONS = {
  relaxed: {
    id: 'relaxed',
    label: '여유 분산 (1~2주 · 하루 1첩)',
    shortLabel: '여유 분산 (하루 1첩)',
    desc: '보약도 나눠 먹어야 약발이 받는 법일세. 평일엔 가벼운 집콕, 주말엔 외출 액땜으로 하루 한 가지만 편히 치르게.'
  },
  weekend: {
    id: 'weekend',
    label: '주말 이틀 분할 (토·일)',
    shortLabel: '주말 이틀 (토·일)',
    desc: '바쁜 사람은 토요일·일요일 이틀로 나눠 치르게나. 헌혈이랑 목욕탕처럼 겹치면 안 되는 건 알아서 떼어놓았네.'
  },
  month: {
    id: 'month',
    label: '한 달 천천히 (주 1첩씩)',
    shortLabel: '한 달 천천히',
    desc: '급할 것 없네. 일주일에 한 번꼴로 천천히 1첩씩 해치우며 한 해를 정리하게.'
  },
  oneday: {
    id: 'oneday',
    label: '연말 막차 하루 몰아치기',
    shortLabel: '하루 몰아치기',
    desc: '정말 날이 하루밖에 안 남았을 때만 쓰게. 무리하면 오히려 몸살 나니 적당히 끊어 쉬어가며 하게나.'
  }
};

export function getRemedyEffort(r) {
  if (r.locationLevel === 'home') {
    return { level: 1, label: '가벼움 · 집에서', dayPref: 'weekday' };
  }
  if (r.durationMin >= 150 || r.locationLevel === 'any') {
    return { level: 3, label: '나들이 · 반나절', dayPref: 'weekend' };
  }
  if (r.id === 'civic_office_tax') {
    return { level: 1, label: '가벼움 · 평일 틈새', dayPref: 'weekday' };
  }
  return { level: 2, label: '보통 · 동네 마실', dayPref: 'weekend' };
}

function hasDayConflict(aId, bId) {
  return SAME_DAY_CONFLICTS.some(([x, y]) => (x === aId && y === bId) || (x === bId && y === aId));
}

function formatDuration(mins) {
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `약 ${h}시간 ${m}분` : `약 ${h}시간`;
  }
  return `약 ${mins}분`;
}

/**
 * 선택된 처방 목록을 접종 페이스에 따라 분할 스케줄로 편성
 */
export function buildVaccinationSchedule(prescriptions, pace = 'relaxed') {
  const paceMeta = PACE_OPTIONS[pace] || PACE_OPTIONS.relaxed;
  const enriched = prescriptions.map((r) => ({
    ...r,
    effort: getRemedyEffort(r)
  }));

  let sessions = [];
  const warnings = [];

  if (pace === 'relaxed') {
    const light = enriched.filter((r) => r.effort.dayPref === 'weekday');
    const outings = enriched.filter((r) => r.effort.dayPref !== 'weekday');
    const ordered = [];
    while (light.length || outings.length) {
      if (light.length) ordered.push(light.shift());
      if (outings.length) ordered.push(outings.shift());
    }

    const total = ordered.length;
    sessions = ordered.map((rx, idx) => {
      const isLast = idx === total - 1 && total > 1;
      const whenHint =
        rx.effort.dayPref === 'weekday'
          ? `평일 ${rx.timeLabel}`
          : `주말·휴일 ${rx.timeLabel}`;
      const phaseTag = isLast ? `${idx + 1}첩 (마무리)` : `${idx + 1}첩`;

      return {
        sessionIndex: idx + 1,
        badge: phaseTag,
        title: `${phaseTag} · ${whenHint}`,
        subtitle: `하루 딱 한 가지만 (${formatDuration(rx.durationMin)})`,
        totalMinutes: rx.durationMin,
        items: [{ ...rx, scheduleLabel: `${phaseTag} · ${whenHint}` }]
      };
    });
  } else if (pace === 'weekend') {
    const day1 = [];
    const day2 = [];
    const sorted = [...enriched].sort((a, b) => b.durationMin - a.durationMin);

    for (const rx of sorted) {
      const conflict1 = day1.some((d) => hasDayConflict(d.id, rx.id));
      const conflict2 = day2.some((d) => hasDayConflict(d.id, rx.id));
      const sum1 = day1.reduce((acc, d) => acc + d.durationMin, 0);
      const sum2 = day2.reduce((acc, d) => acc + d.durationMin, 0);

      if (conflict1 && !conflict2) day2.push(rx);
      else if (conflict2 && !conflict1) day1.push(rx);
      else if (sum1 <= sum2) day1.push(rx);
      else day2.push(rx);
    }

    const sortSlot = (arr) =>
      arr.sort((a, b) => (SLOT_ORDER[a.timeSlot] || 5) - (SLOT_ORDER[b.timeSlot] || 5));
    sortSlot(day1);
    sortSlot(day2);

    const makeSession = (idx, dayName, items) => {
      const mins = items.reduce((acc, r) => acc + r.durationMin, 0);
      return {
        sessionIndex: idx,
        badge: `${idx}일차`,
        title: `${dayName} (${items.length}첩 · ${formatDuration(mins)})`,
        subtitle: idx === 1 ? '첫날 핵심 처방' : '둘째 날 마무리 처방',
        totalMinutes: mins,
        items: items.map((r) => ({ ...r, scheduleLabel: `${dayName} ${r.timeLabel}` }))
      };
    };

    if (day1.length) sessions.push(makeSession(1, '토요일', day1));
    if (day2.length) sessions.push(makeSession(2, '일요일', day2));
  } else if (pace === 'month') {
    const weekNames = [
      { badge: '1주차', title: '1주차 · 가볍게 첫 첩 시작', sub: '부담 없이 문 열기' },
      { badge: '2주차', title: '2주차 · 굵직한 탈 털어내기', sub: '가장 걸리는 기운 달래기' },
      { badge: '3주차', title: '3주차 · 남은 기운 보강하기', sub: '빈틈없이 다독이기' },
      { badge: '4주차', title: '4주차 · 연말 개운한 마무리', sub: '털고 새해 맞기' }
    ];
    const buckets = [[], [], [], []];
    enriched.forEach((rx, idx) => {
      const wIdx = Math.min(3, Math.floor((idx * 4) / Math.max(1, enriched.length)));
      buckets[wIdx].push(rx);
    });
    buckets.forEach((items, i) => {
      if (!items.length) return;
      const mins = items.reduce((acc, r) => acc + r.durationMin, 0);
      sessions.push({
        sessionIndex: sessions.length + 1,
        badge: weekNames[i].badge,
        title: `${weekNames[i].title} (${items.length}첩)`,
        subtitle: `${weekNames[i].sub} · ${formatDuration(mins)}`,
        totalMinutes: mins,
        items: items.map((r) => ({
          ...r,
          scheduleLabel: `${weekNames[i].badge} (${r.effort.dayPref === 'weekday' ? '평일' : '주말'})`
        }))
      });
    });
  } else {
    const sorted = [...enriched].sort(
      (a, b) => (SLOT_ORDER[a.timeSlot] || 5) - (SLOT_ORDER[b.timeSlot] || 5)
    );
    const totalMins = sorted.reduce((acc, r) => acc + r.durationMin, 0);

    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        if (hasDayConflict(sorted[i].id, sorted[j].id)) {
          warnings.push(
            `어허, '${sorted[i].shortName}' 하고 같은 날 '${sorted[j].shortName}'까지 하면 몸에 무리 오네! '여유 분산'이나 '주말 이틀'로 나누게.`
          );
        }
      }
    }
    if (totalMins >= 240) {
      warnings.push(
        `하루에 ${formatDuration(totalMins)}이면 너무 빡세네. 액 떼려다 몸살 나겠어. '여유 분산 (하루 1첩)'으로 돌리게나.`
      );
    }

    sessions = [
      {
        sessionIndex: 1,
        badge: '하루 몰아치기',
        title: `연말 막차 하루 완성 (${sorted.length}첩 · ${formatDuration(totalMins)})`,
        subtitle: '하루에 다 털고 넘어가려는 급한 사람용',
        totalMinutes: totalMins,
        items: sorted.map((r) => ({ ...r, scheduleLabel: `당일 ${r.timeLabel}` }))
      }
    ];
  }

  const maxDayMinutes = sessions.reduce((max, s) => Math.max(max, s.totalMinutes), 0);
  const totalMinutes = enriched.reduce((acc, r) => acc + r.durationMin, 0);

  return {
    pace: paceMeta.id,
    paceLabel: paceMeta.label,
    paceShortLabel: paceMeta.shortLabel,
    paceDesc: paceMeta.desc,
    sessionCount: sessions.length,
    sessions,
    warnings,
    totalMinutes,
    totalDurationText: formatDuration(totalMinutes),
    maxDayMinutes,
    maxDayDurationText: formatDuration(maxDayMinutes)
  };
}

/**
 * 선택된 처방 집합에 대해 각 탈별 예방률 산출
 * - coreHazards(핵심 2~4개) 기준 방어율과 전체 가중 방어율을 함께 계산
 */
export function computeCoverage(selectedRemedies, hazardProfile, coreHazards = null) {
  const byHazard = {};
  for (const h of hazardProfile) {
    let missProb = 1.0;
    const contributors = [];
    for (const r of selectedRemedies) {
      const eff = r.covers[h.id] || 0;
      if (eff > 0) {
        missProb *= 1 - eff;
        contributors.push({ id: r.id, shortName: r.shortName, eff });
      }
    }
    const protection = Math.min(0.98, 1 - missProb);
    const protectionPct = Math.round(protection * 100);
    const residualRisk = Math.max(2, Math.round(h.score * (1 - protection)));
    byHazard[h.id] = {
      hazardId: h.id,
      name: h.name,
      shortName: h.shortName,
      antigenCode: h.antigenCode,
      beforeRisk: h.score,
      protectionPct,
      residualRisk,
      contributors
    };
  }

  const focusList = coreHazards && coreHazards.length > 0 ? coreHazards : hazardProfile.slice(0, 4);

  let focusWeightedNum = 0;
  let focusWeightedDen = 0;
  for (const h of focusList) {
    const w = Math.pow(h.score, 1.2);
    focusWeightedNum += w * byHazard[h.id].protectionPct;
    focusWeightedDen += w;
  }
  const coreProtectionPct = focusWeightedDen > 0 ? Math.round(focusWeightedNum / focusWeightedDen) : 0;

  let allWeightedNum = 0;
  let allWeightedDen = 0;
  for (const h of hazardProfile) {
    const w = Math.pow(h.score, 1.25);
    allWeightedNum += w * byHazard[h.id].protectionPct;
    allWeightedDen += w;
  }
  const compositeProtectionPct = allWeightedDen > 0 ? Math.round(allWeightedNum / allWeightedDen) : 0;

  const coveredCoreCount = focusList.filter((h) => byHazard[h.id].protectionPct >= 45).length;
  const coveredHazardCount = Object.values(byHazard).filter((b) => b.protectionPct >= 40).length;

  return {
    byHazard,
    compositeProtectionPct,
    top4ProtectionPct: coreProtectionPct,
    coreProtectionPct,
    coveredCoreCount,
    totalCoreCount: focusList.length,
    coveredHazardCount,
    totalHazards: hazardProfile.length
  };
}

/**
 * 맞춤형 액땜 첩약(혼합백신) 처방 최적화
 * - packSize: 'auto' (기본: 핵심 액운이 충분히 덮이면 2~3첩에서 자동 종료)
 *           | 'extra' (자동 최소 첩수 + 1첩 보강)
 *           | 숫자 (명시적 첩수 지정)
 * - 시간·비용 효율을 함께 반영한 가중 집합 덮개(Set Cover)
 */
export function prescribeVaccine(saju, hazardReport, options = {}) {
  const {
    packSize = 'auto',
    budget = 'any',
    outdoor = 'any',
    avoidNeedles = false,
    pace = 'relaxed'
  } = options;

  const maxCost = COST_RANK[budget] ?? 2;
  const maxLoc = LOC_RANK[outdoor] ?? 2;

  const candidates = REMEDY_CATALOG.filter((r) => {
    if (COST_RANK[r.costLevel] > maxCost) return false;
    if (LOC_RANK[r.locationLevel] > maxLoc) return false;
    if (avoidNeedles && r.involvesNeedles) return false;
    return true;
  });

  const isAuto = packSize === 'auto' || packSize === 'extra';
  const maxSteps = isAuto
    ? Math.min(packSize === 'extra' ? 4 : 3, candidates.length)
    : Math.min(Number(packSize) || 3, candidates.length);
  const hardFallbackCap = Math.min(4, candidates.length);

  const profile = hazardReport.profile;
  const coreHazards = hazardReport.coreHazards || profile.slice(0, 3);
  const coreIdSet = new Set(coreHazards.map((h) => h.id));

  // 내게 걸린 핵심 탈 2~4개에 집중 가중치 부여 (보조 탈은 덤으로 커버)
  const weights = {};
  for (const h of profile) {
    weights[h.id] = Math.pow(h.score, 1.35) * (coreIdSet.has(h.id) ? 3.0 : 0.3);
  }

  const missProb = {};
  for (const h of profile) missProb[h.id] = 1.0;

  const selected = [];
  const usedSlots = new Set();
  const remaining = [...candidates];

  const COST_EFF_PENALTY = { free: 0.0, low: 0.1, any: 0.26 };

  const loopLimit = isAuto ? hardFallbackCap : maxSteps;

  for (let step = 0; step < loopLimit; step++) {
    // 자동 최소 효율 중단 조건: 핵심 탈이 이미 고르게 덮였으면 불필요한 과처방 중단
    if (isAuto && selected.length >= 2) {
      const coreProts = coreHazards.map((h) => Math.min(0.98, 1 - missProb[h.id]));
      const minCoreProt = Math.min(...coreProts);
      const avgCoreProt = coreProts.reduce((a, b) => a + b, 0) / coreProts.length;

      if (packSize === 'auto') {
        if (minCoreProt >= 0.62 && avgCoreProt >= 0.78) break;
        if (selected.length >= 3 && minCoreProt >= 0.45) break;
      } else if (packSize === 'extra') {
        if (selected.length >= 3 && minCoreProt >= 0.72 && avgCoreProt >= 0.85) break;
        if (selected.length >= 4) break;
      }
    }

    let bestIdx = -1;
    let bestScore = -Infinity;

    for (let i = 0; i < remaining.length; i++) {
      const cand = remaining[i];
      let gain = 0;
      let coreGainCount = 0;

      for (const h of profile) {
        const eff = cand.covers[h.id] || 0;
        if (eff <= 0) continue;
        const prevProt = Math.min(0.98, 1 - missProb[h.id]);
        const nextProt = Math.min(0.98, 1 - missProb[h.id] * (1 - eff));
        const delta = nextProt - prevProt;
        // 아직 덜 덮인 핵심 탈을 채우는 행동에 강한 우선순위
        const uncoveredBoost = coreIdSet.has(h.id) && prevProt < 0.5 ? 1.55 : 1.0;
        gain += weights[h.id] * delta * uncoveredBoost;
        if (coreIdSet.has(h.id) && delta >= 0.2) coreGainCount += 1;
      }

      // 복합 커버 보너스 (한 행동으로 핵심 탈 2개 이상 동시에 덮을 때 우대)
      gain *= 1 + Math.max(0, coreGainCount - 1) * 0.12;
      if (!usedSlots.has(cand.timeSlot)) gain *= 1.02;

      // 시간·비용 효율 반영 (같은 액운을 막는다면 짧고 부담 적은 행동 우선)
      const timePenalty = Math.min(0.42, cand.durationMin / 240);
      const costPenalty = COST_EFF_PENALTY[cand.costLevel] ?? 0.1;
      let effScore = gain / (1 + timePenalty + costPenalty);

      // 비슷한 효능일 때 사주에 따라 55종 약재가 골고루 처방되도록 미세 변주
      const seedHash =
        (saju.pillars.day.index * 37 + saju.pillars.month.index * 19 + cand.id.length * 13 + i * 7) % 17;
      effScore *= 0.96 + (seedHash / 17) * 0.08;

      if (
        (cand.id === 'dental_scaling_only' && selected.some((s) => s.id === 'dental_checkup_blood')) ||
        (cand.id === 'dental_checkup_blood' && selected.some((s) => s.id === 'dental_scaling_only'))
      ) {
        effScore *= 0.25;
      }

      if (effScore > bestScore) {
        bestScore = effScore;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) break;
    const picked = remaining.splice(bestIdx, 1)[0];

    const matchedHazards = Object.entries(picked.covers)
      .map(([hId, eff]) => ({
        id: hId,
        shortName: HAZARD_MAP[hId].shortName,
        antigenCode: HAZARD_MAP[hId].antigenCode,
        isCore: coreIdSet.has(hId),
        effPct: Math.round(eff * 100),
        userRisk: profile.find((p) => p.id === hId)?.score || 0
      }))
      .sort((a, b) => (b.isCore ? 1 : 0) - (a.isCore ? 1 : 0) || b.effPct * b.userRisk - a.effPct * a.userRisk);

    selected.push({
      ...picked,
      valence: Object.keys(picked.covers).length,
      matchedHazards
    });
    usedSlots.add(picked.timeSlot);

    for (const [hId, eff] of Object.entries(picked.covers)) {
      if (missProb[hId] !== undefined) missProb[hId] *= 1 - eff;
    }
  }

  const schedule = buildVaccinationSchedule(selected, pace);
  const orderedPrescriptions = schedule.sessions.flatMap((s) => s.items);
  const coverage = computeCoverage(selected, profile, coreHazards);

  const coreNames = coreHazards.map((h) => h.shortName).join(' · ');
  const lotSeed =
    (saju.pillars.year.index * 31 +
      saju.pillars.month.index * 17 +
      saju.pillars.day.index * 13 +
      saju.meta.targetYear) %
      9000 +
    1000;
  const lotNumber = `처방-${saju.meta.targetYear}-${lotSeed}`;

  return {
    formulaName: `${saju.seun.ko}년(${saju.seun.hanja}) 맞춤 액땜 ${orderedPrescriptions.length}첩 처방`,
    formulaSubtitle: `자네에게 걸린 ${coreNames} 기운을 한꺼번에 달래는 첩약일세.`,
    lotNumber,
    validityPeriod: '처방일로부터 1년',
    options: { packSize, budget, outdoor, avoidNeedles, pace: schedule.pace },
    prescriptions: orderedPrescriptions,
    schedule,
    coverage,
    estimatedDurationText: schedule.totalDurationText,
    alternatives: remaining.slice(0, 10).map((r) => ({
      ...r,
      effort: getRemedyEffort(r),
      valence: Object.keys(r.covers).length
    }))
  };
}
