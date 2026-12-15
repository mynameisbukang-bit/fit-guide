/**
 * ============================================================================
 * Fit Guide 운동 데이터 설정 파일
 * ----------------------------------------------------------------------------
 * 운동 이름, 기구, 대체 운동, 유튜브 링크를 가장 쉽게 수정·관리하는 파일입니다.
 *
 * [수정 방법]
 * 1. 동작 이름 변경: `n` 값을 고치면 화면과 유튜브 검색어가 함께 바뀝니다.
 * 2. 특정 유튜브 영상 고정: 해당 운동 객체에 `ytUrl: 'https://youtu.be/...'`를
 *    추가하면 검색 결과 대신 그 영상이 바로 열립니다.
 * 3. 대체 운동 추가/순서 변경: `alts: ['운동id1', '운동id2', ...]` 배열을 수정하세요.
 *    (각 기본 운동마다 최소 2개 이상 넣어 두는 것을 권장합니다.)
 * ============================================================================
 */

export const EX = {
  // ── 가슴 / 어깨 / 삼두 (상체 밀기) ───────────────────────────────────────────
  chest_press: {
    n: '체스트 프레스 머신',
    eq: '머신',
    cue: '가슴 중앙 높이에 손잡이를 맞추고 어깨가 들리지 않게 밀어요',
    alts: ['db_bench', 'pushup', 'smith_bench'],
  },
  db_bench: {
    n: '덤벨 벤치 프레스',
    eq: '덤벨',
    cue: '팔꿈치를 몸통과 약 45도로 내려 가슴 옆에 오게 해요',
    alts: ['chest_press', 'pushup', 'smith_bench'],
  },
  pushup: {
    n: '푸쉬업',
    eq: '맨몸',
    cue: '머리부터 발끝까지 일자를 유지하며 가슴이 바닥 가까이 갈 때까지 내려가요',
    alts: ['chest_press', 'incline_pushup', 'db_bench'],
  },
  smith_bench: {
    n: '스미스머신 벤치 프레스',
    eq: '스미스',
    cue: '바벨이 명치와 가슴 중앙 사이에 내려오도록 벤치 위치를 맞춰요',
  },
  incline_db: {
    n: '인클라인 덤벨 프레스',
    eq: '덤벨',
    cue: '벤치 각도 30도에서 윗가슴 위로 부드럽게 밀어 올려요',
    alts: ['incline_machine', 'incline_pushup', 'cable_cross'],
  },
  incline_machine: {
    n: '인클라인 체스트 프레스 머신',
    eq: '머신',
    cue: '등받이에 등을 붙이고 윗가슴 수축에 집중해요',
  },
  incline_pushup: {
    n: '인클라인 푸쉬업',
    eq: '맨몸',
    cue: '벤치나 높은 난간에 손을 짚어 초보자도 쉽게 가슴 자극을 느껴요',
  },
  pec_deck: {
    n: '펙덱 플라이',
    eq: '머신',
    cue: '팔꿈치를 살짝 굽힌 채 가슴 중앙에서 손잡이를 모아요',
    alts: ['db_fly', 'cable_cross', 'pushup'],
  },
  db_fly: {
    n: '덤벨 플라이',
    eq: '덤벨',
    cue: '큰 나무를 껴안는 느낌으로 호를 그리며 가슴을 벌려요',
  },
  cable_cross: {
    n: '케이블 크로스오버',
    eq: '케이블',
    cue: '한 발을 앞으로 내딛어 균형을 잡고 가슴 앞에서 모아요',
  },
  shoulder_press: {
    n: '숄더 프레스 머신',
    eq: '머신',
    cue: '귀 높이에서 시작해 머리 위로 뻗되 팔꿈치를 완전히 잠그지 않아요',
    alts: ['db_shoulder', 'pike_pushup', 'arnold_press'],
  },
  db_shoulder: {
    n: '덤벨 숄더 프레스',
    eq: '덤벨',
    cue: '팔꿈치가 손목 바로 아래에 오게 유지하며 위로 밀어요',
  },
  pike_pushup: {
    n: '파이크 푸쉬업',
    eq: '맨몸',
    cue: '엉덩이를 높이 들어 시옷(ㅅ) 자세에서 어깨 힘으로 밀어 올려요',
  },
  arnold_press: {
    n: '아놀드 프레스',
    eq: '덤벨',
    cue: '가벼운 덤벨로 손바닥을 돌리며 어깨 전면과 측면을 고르게 써요',
  },
  lateral: {
    n: '사이드 레터럴 레이즈',
    eq: '덤벨',
    cue: '어깨를 으쓱하지 말고 옆으로 물을 붓듯 어깨 높이까지만 올려요',
    alts: ['cable_lateral', 'machine_lateral', 'band_lateral'],
  },
  cable_lateral: {
    n: '케이블 레터럴 레이즈',
    eq: '케이블',
    cue: '케이블을 등 뒤나 앞으로 지나가게 해 일정한 긴장을 유지해요',
  },
  machine_lateral: {
    n: '레터럴 레이즈 머신',
    eq: '머신',
    cue: '패드에 팔꿈치 바깥쪽을 대고 가볍게 들어 올려요',
  },
  band_lateral: {
    n: '밴드 레터럴 레이즈',
    eq: '밴드',
    cue: '발로 밴드를 밟고 반동 없이 천천히 양옆으로 들어요',
  },
  pushdown: {
    n: '케이블 푸쉬다운',
    eq: '케이블',
    cue: '팔꿈치를 옆구리에 고정하고 아래로 쭉 펴며 삼두를 조여요',
    alts: ['db_kickback', 'bench_dip', 'overhead_ext'],
  },
  db_kickback: {
    n: '덤벨 킥백',
    eq: '덤벨',
    cue: '상체를 숙이고 팔꿈치를 고정한 채 뒤로 팔을 펴요',
  },
  bench_dip: {
    n: '벤치 딥스',
    eq: '맨몸',
    cue: '엉덩이가 벤치 가까이를 스치듯 내려가며 어깨가 말리지 않게 해요',
  },
  overhead_ext: {
    n: '덤벨 오버헤드 익스텐션',
    eq: '덤벨',
    cue: '양손으로 덤벨 한 개를 잡고 머리 뒤로 내렸다 올려요',
  },

  // ── 하체 (허벅지 / 엉덩이 / 종아리) ───────────────────────────────────────────
  leg_press: {
    n: '레그 프레스',
    eq: '머신',
    cue: '허리와 엉덩이가 시트에서 뜨지 않게 유지하며 발바닥 전체로 밀어요',
    alts: ['goblet', 'smith_squat', 'bw_squat'],
  },
  goblet: {
    n: '고블릿 스쿼트',
    eq: '덤벨',
    cue: '가슴 앞에 덤벨을 안고 무릎과 발끝 방향을 맞춰 앉아요',
    alts: ['leg_press', 'bw_squat', 'smith_squat'],
  },
  smith_squat: {
    n: '스미스머신 스쿼트',
    eq: '스미스',
    cue: '발을 바보다 살짝 앞에 두어 무릎 부담을 줄이고 안정적으로 앉아요',
  },
  bw_squat: {
    n: '맨몸 스쿼트',
    eq: '맨몸',
    cue: '의자에 앉듯 엉덩이를 뒤로 빼며 허리를 곧게 세워요',
  },
  leg_ext: {
    n: '레그 익스텐션',
    eq: '머신',
    cue: '무릎 축과 머신 회전축을 맞추고 허벅지 앞쪽 힘으로 펴요',
    alts: ['split_squat', 'step_up', 'lunge'],
  },
  split_squat: {
    n: '스플릿 스쿼트',
    eq: '맨몸',
    cue: '양발을 앞뒤로 벌리고 앞쪽 허벅지로 체중을 받아 수직으로 내려가요',
  },
  step_up: {
    n: '박스 스텝업',
    eq: '맨몸',
    cue: '올려둔 발바닥으로 박스를 눌러 올라서며 뒷발 반동을 줄여요',
  },
  lunge: {
    n: '덤벨 런지',
    eq: '덤벨',
    cue: '앞무릎이 발끝을 심하게 넘지 않게 보폭을 넉넉히 잡아요',
    alts: ['split_squat', 'step_up', 'leg_ext'],
  },
  leg_curl: {
    n: '라잉 레그 컬',
    eq: '머신',
    cue: '엉덩이가 뜨지 않게 배에 힘을 주고 뒤꿈치를 엉덩이 쪽으로 당겨요',
    alts: ['seated_curl', 'db_rdl', 'hip_bridge'],
  },
  seated_curl: {
    n: '시티드 레그 컬',
    eq: '머신',
    cue: '무릎 위 패드를 단단히 고정하고 허벅지 뒤쪽으로 내려당겨요',
  },
  db_rdl: {
    n: '덤벨 루마니안 데드리프트',
    eq: '덤벨',
    cue: '허리를 둥글게 말지 말고 엉덩이를 뒤로 접으며 덤벨을 정강이 따라 내려요',
  },
  hip_bridge: {
    n: '힙 브릿지',
    eq: '맨몸',
    cue: '발뒤꿈치로 바닥을 밀어 엉덩이를 들어 올리고 1초 멈춰요',
    alts: ['db_rdl', 'back_ext', 'abduction'],
  },
  abduction: {
    n: '힙 어브덕션 머신',
    eq: '머신',
    cue: '상체를 세우거나 살짝 숙인 상태에서 엉덩이 옆 근육으로 다리를 벌려요',
    alts: ['band_walk', 'side_leg_raise', 'hip_bridge'],
  },
  band_walk: {
    n: '밴드 사이드 워크',
    eq: '밴드',
    cue: '무릎 위나 발목에 밴드를 걸고 기마자세로 옆걸음질해요',
  },
  side_leg_raise: {
    n: '사이드 라잉 레그 레이즈',
    eq: '맨몸',
    cue: '옆으로 누워 골반이 뒤로 넘어가지 않게 위쪽 다리를 들어요',
  },
  calf: {
    n: '스탠딩 카프 레이즈',
    eq: '머신',
    cue: '발끝을 발판에 걸고 뒤꿈치를 끝까지 내렸다 까치발로 올려요',
    alts: ['db_calf', 'seated_calf', 'leg_press_calf'],
  },
  db_calf: {
    n: '덤벨 카프 레이즈',
    eq: '덤벨',
    cue: '원판이나 계단 모서리에 발앞꿈치를 대고 천천히 오르내려요',
  },
  seated_calf: {
    n: '시티드 카프 레이즈',
    eq: '머신',
    cue: '무릎을 굽힌 상태로 앉아 종아리 깊은 근육까지 자극해요',
  },
  leg_press_calf: {
    n: '레그프레스 카프 레이즈',
    eq: '머신',
    cue: '레그프레스 발판 하단에 발앞꿈치만 걸고 발목 힘으로 밀어요',
  },

  // ── 등 / 후면 어깨 / 이두 (상체 당기기) ───────────────────────────────────────
  lat_pd: {
    n: '랫풀다운',
    eq: '머신',
    cue: '가슴을 살짝 들고 팔꿈치를 옆구리 아래로 내리며 쇄골 쪽으로 당겨요',
    alts: ['assist_pullup', 'band_pulldown', 'db_pullover'],
  },
  assist_pullup: {
    n: '어시스트 풀업 머신',
    eq: '머신',
    cue: '보조 중량을 넉넉히 걸고 날개뼈를 먼저 내리며 턱걸이해요',
  },
  band_pulldown: {
    n: '밴드 랫풀다운',
    eq: '밴드',
    cue: '철봉이나 높은 곳에 밴드를 걸고 무릎 꿇어 등 힘으로 당겨요',
  },
  db_pullover: {
    n: '덤벨 풀오버',
    eq: '덤벨',
    cue: '벤치에 등을 대고 팔을 거의 편 채 덤벨을 머리 뒤에서 끌어와요',
  },
  seated_row: {
    n: '시티드 케이블 로우',
    eq: '케이블',
    cue: '상체를 뒤로 젖히지 말고 배꼽 쪽으로 손잡이를 당겨 등 중앙을 모아요',
    alts: ['db_row', 'machine_row', 'bb_row'],
  },
  db_row: {
    n: '원암 덤벨 로우',
    eq: '덤벨',
    cue: '벤치에 한 손과 무릎을 짚고 덤벨을 엉덩이 주머니 쪽으로 당겨요',
    alts: ['seated_row', 'machine_row', 'bb_row'],
  },
  machine_row: {
    n: '시티드 로우 머신',
    eq: '머신',
    cue: '가슴 패드에 기대 허리 부담 없이 등 근육으로 당겨요',
  },
  bb_row: {
    n: '바벨 로우',
    eq: '바벨',
    cue: '가벼운 바벨로 상체를 45도 숙여 허리를 곧게 유지한 채 당겨요',
  },
  face_pull: {
    n: '케이블 페이스 풀',
    eq: '케이블',
    cue: '로프를 눈·이마 높이로 당기며 팔꿈치를 바깥으로 열어요',
    alts: ['reverse_fly', 'band_apart', 'db_rear'],
  },
  reverse_fly: {
    n: '리버스 펙덱 플라이',
    eq: '머신',
    cue: '머신을 바라보고 앉아 어깨 뒤쪽 힘으로 팔을 뒤로 벌려요',
  },
  band_apart: {
    n: '밴드 풀 어파트',
    eq: '밴드',
    cue: '가슴 높이에서 밴드를 양옆으로 당겨 구부정한 어깨를 펴요',
  },
  db_rear: {
    n: '덤벨 리어 델트 레이즈',
    eq: '덤벨',
    cue: '상체를 숙이고 가벼운 덤벨을 양옆으로 들어 후면 어깨를 써요',
  },
  db_curl: {
    n: '덤벨 컬',
    eq: '덤벨',
    cue: '팔꿈치가 앞으로 흔들리지 않게 고정하고 이두 힘으로 말아 올려요',
    alts: ['bb_curl', 'cable_curl', 'hammer'],
  },
  bb_curl: {
    n: '바벨 컬',
    eq: '바벨',
    cue: '어깨너비로 바벨을 잡고 허리 반동 없이 올려요',
  },
  cable_curl: {
    n: '케이블 컬',
    eq: '케이블',
    cue: '내릴 때도 케이블 저항을 버티며 천천히 내려와요',
  },
  hammer: {
    n: '해머 컬',
    eq: '덤벨',
    cue: '손바닥이 마주 보게 덤벨을 잡고 팔뚝과 이두 바깥쪽을 함께 키워요',
  },
  back_ext: {
    n: '백 익스텐션',
    eq: '머신',
    cue: '허리를 과도하게 꺾지 말고 몸이 일자가 되는 지점까지만 올라와요',
    alts: ['superman', 'hip_bridge', 'bird_dog'],
  },
  superman: {
    n: '슈퍼맨',
    eq: '맨몸',
    cue: '엎드린 상태에서 팔과 다리를 살짝 들어 척추 기립근을 조여요',
  },

  // ── 코어 / 복부 ─────────────────────────────────────────────────────────────
  plank: {
    n: '플랭크',
    eq: '맨몸',
    cue: '배와 엉덩이에 힘을 주어 허리가 아래로 꺼지지 않게 버텨요',
    alts: ['dead_bug', 'bird_dog', 'hollow_hold'],
  },
  dead_bug: {
    n: '데드버그',
    eq: '맨몸',
    r: '좌우 10회',
    cue: '허리가 바닥에서 뜨지 않게 누른 채 반대쪽 팔다리를 번갈아 뻗어요',
    alts: ['plank', 'bird_dog', 'crunch'],
  },
  bird_dog: {
    n: '버드독',
    eq: '맨몸',
    r: '좌우 10회',
    cue: '네발기기 자세에서 골반이 흔들리지 않게 오른팔·왼다리를 뻗어요',
  },
  hollow_hold: {
    n: '할로우 홀드',
    eq: '맨몸',
    r: '30초',
    cue: '허리를 바닥에 붙이고 어깨와 다리를 살짝 띄워 버텨요',
  },
  crunch: {
    n: '크런치',
    eq: '맨몸',
    cue: '목을 당기지 말고 명치를 배꼽 쪽으로 말아 올린다는 느낌으로 올라와요',
    alts: ['leg_raise', 'reverse_crunch', 'dead_bug'],
  },
  leg_raise: {
    n: '라잉 레그 레이즈',
    eq: '맨몸',
    cue: '손을 엉덩이 옆이나 아래에 두고 허리가 뜨기 직전까지만 다리를 내려요',
    alts: ['crunch', 'reverse_crunch', 'dead_bug'],
  },
  reverse_crunch: {
    n: '리버스 크런치',
    eq: '맨몸',
    cue: '무릎을 굽힌 채 골반을 가슴 쪽으로 살짝 말아 아랫배에 힘을 줘요',
  },
  mountain: {
    n: '마운틴 클라이머',
    eq: '맨몸',
    r: '30초',
    cue: '푸쉬업 자세에서 무릎을 가슴 쪽으로 리드미컬하게 당겨요',
    alts: ['bird_dog', 'dead_bug', 'plank'],
  },
};

// 유산소 기구 목록 (원하는 기구가 없으면 자유롭게 교체 가능)
export const CARDIO = {
  tread: {
    n: '인클라인 트레드밀 걷기',
    eq: '트레드밀',
    d: '경사 8–12% · 시속 5–5.5km (뛰지 않고 빠르게 걷기)',
  },
  bike: {
    n: '실내 사이클',
    eq: '사이클',
    d: 'RPM 70–85 · 대화가 살짝 숨찬 강도',
  },
  elliptical: {
    n: '일립티컬',
    eq: '일립티컬',
    d: '저항 중간 · 무릎·발목 관절 부담 적음',
  },
  stair: {
    n: '스텝밀 (천국의 계단)',
    eq: '스텝밀',
    d: '레벨 4–6 · 난간에 기대지 않고 가볍게 잡기',
  },
  rower: {
    n: '로잉 머신',
    eq: '로잉',
    d: '분당 22–26회 · 다리로 먼저 밀고 등 곧게 당기기',
  },
};

export const CARDIO_ALTS = ['bike', 'elliptical', 'stair', 'rower'];

// 분할 요일별 루틴 구성: [운동 ID, 구분('c': 복합 근력, 'i': 고립/보조, 't': 시간제 코어)]
export const TPL = {
  push: {
    title: '상체 밀기',
    sub: '가슴 · 어깨 · 삼두',
    slots: [
      ['chest_press', 'c'],
      ['incline_db', 'c'],
      ['shoulder_press', 'c'],
      ['pec_deck', 'i'],
      ['lateral', 'i'],
      ['pushdown', 'i'],
    ],
  },
  legs: {
    title: '하체',
    sub: '허벅지 · 엉덩이 · 종아리',
    slots: [
      ['leg_press', 'c'],
      ['leg_ext', 'i'],
      ['leg_curl', 'i'],
      ['abduction', 'i'],
      ['calf', 'i'],
      ['plank', 't'],
    ],
  },
  pull: {
    title: '상체 당기기',
    sub: '등 · 후면 어깨 · 이두',
    slots: [
      ['lat_pd', 'c'],
      ['seated_row', 'c'],
      ['face_pull', 'i'],
      ['db_curl', 'i'],
      ['back_ext', 'i'],
    ],
  },
  full: {
    title: '전신',
    sub: '덤벨 · 맨몸 위주',
    slots: [
      ['goblet', 'c'],
      ['pushup', 'c'],
      ['db_row', 'c'],
      ['lunge', 'c'],
      ['leg_raise', 't'],
    ],
  },
  core: {
    title: '코어 + 유산소',
    sub: '복부 · 체지방 연소',
    slots: [
      ['plank', 't'],
      ['crunch', 'i'],
      ['dead_bug', 't'],
      ['mountain', 't'],
      ['hip_bridge', 'i'],
    ],
    cardioBonus: 10,
  },
};

// 주간 운동 횟수별 분할 배정
export const SPLITS = {
  3: ['push', 'legs', 'pull'],
  4: ['push', 'legs', 'pull', 'full'],
  5: ['push', 'legs', 'pull', 'full', 'core'],
};

// 목표별 세트·횟수·휴식·유산소 기본값
export const GOAL = {
  lose: {
    label: '체지방 감량',
    c: { s: 3, r: '12–15회', rest: 60 },
    i: { s: 3, r: '15회', rest: 45 },
    t: { s: 3, r: '30–45초', rest: 30 },
    cardio: 22,
  },
  muscle: {
    label: '근력 · 근육',
    c: { s: 4, r: '8–10회', rest: 90 },
    i: { s: 3, r: '12회', rest: 60 },
    t: { s: 3, r: '45–60초', rest: 45 },
    cardio: 12,
  },
  keep: {
    label: '건강 유지',
    c: { s: 3, r: '10–12회', rest: 75 },
    i: { s: 3, r: '12–15회', rest: 60 },
    t: { s: 3, r: '40초', rest: 30 },
    cardio: 18,
  },
};
