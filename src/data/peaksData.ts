export interface CampPoint {
  id: string;
  name: string;
  elevation: number;
  coords: [number, number]; // [lng, lat]
  type: 'BC' | 'ABC' | 'C1' | 'C2' | 'C3' | 'C4' | 'HAZARD' | 'SUMMIT';
  description?: string;
}

export interface ClimbingRoute {
  id: string;
  name: string;
  difficulty: string;
  color: string;
  description: string;
  coordinates: [number, number][]; // [lng, lat] path from BC to Summit
  camps: CampPoint[];
}

export interface Peak {
  rank: number;
  id: string;
  nameKo: string;
  nameEn: string;
  localName: string;
  localMeaning: string;
  elevation: number;
  prominence: number;
  range: 'Himalaya' | 'Karakoram';
  subRange: string;
  countries: string[];
  coords: [number, number]; // [lng, lat]
  cameraView: {
    center: [number, number];
    zoom: number;
    pitch: number;
    bearing: number;
  };
  firstAscent: {
    date: string;
    climbers: string[];
    expedition: string;
  };
  firstWinterAscent: {
    date: string;
    climbers: string[];
  };
  koreanAscent: string;
  fatalityRate: number; // approx %
  difficultyRating: number; // 1 to 5
  summary: string;
  keyHazard: string;
  routes: ClimbingRoute[];
}

export const PEAKS_DATA: Peak[] = [
  {
    rank: 1,
    id: 'everest',
    nameKo: '에베레스트',
    nameEn: 'Mount Everest',
    localName: '초모랑마 (Chomolungma) / 사가르마타 (Sagarmatha)',
    localMeaning: '대지의 여신 / 하늘의 이마',
    elevation: 8848.86,
    prominence: 8848.86,
    range: 'Himalaya',
    subRange: '마할랑구르 히말 (Mahalangur Himal)',
    countries: ['네팔', '중국(티베트)'],
    coords: [86.9250, 27.9881],
    cameraView: {
      center: [86.9200, 27.9820],
      zoom: 12.8,
      pitch: 72,
      bearing: 35,
    },
    firstAscent: {
      date: '1953년 5월 29일',
      climbers: ['에드먼드 힐러리 (뉴질랜드)', '텐징 노르가이 (네팔)'],
      expedition: '영국 원정대 (존 헌트 대장)',
    },
    firstWinterAscent: {
      date: '1980년 2월 17일',
      climbers: ['크시슈토프 비엘리츠키', '레셰크 치히 (폴란드)'],
    },
    koreanAscent: '1977년 9월 15일 고상돈 초등 (한국 최초 8000m 등정)',
    fatalityRate: 3.1,
    difficultyRating: 3,
    summary:
      '지구상에서 가장 높은 해발 8,848.86m의 세계 최고봉입니다. 남동릉(네팔)과 북동릉(티베트)이 대표적인 루트이며, 8,000m 이상의 데스존(Death Zone)에서는 산소 농도가 해수면의 1/3에 불과합니다.',
    keyHazard: '쿰부 아이스폴 (Khumbu Icefall) — 거대한 빙하 크레바스와 세락(빙탑) 붕괴 위험 구간',
    routes: [
      {
        id: 'everest-south-col',
        name: '남동릉 노멀 루트 (South Col Route)',
        difficulty: 'PD+ / WI3 (고소 위험 극상)',
        color: '#f59e0b',
        description: '네팔 쿰부 빙하에서 출발해 웨스턴 쿰과 로체 페이스, 사우스콜을 거쳐 정상에 오르는 가장 역사적이고 대중적인 루트입니다.',
        coordinates: [
          [86.8586, 28.0026],
          [86.8745, 27.9912],
          [86.8855, 27.9865],
          [86.9065, 27.9802],
          [86.9195, 27.9735],
          [86.9305, 27.9742],
          [86.9275, 27.9825],
          [86.9250, 27.9881],
        ],
        camps: [
          { id: 'ev-bc', name: '남측 베이스캠프 (BC)', elevation: 5364, coords: [86.8586, 28.0026], type: 'BC', description: '쿰부 빙하 하단부의 거대한 텐트 시티' },
          { id: 'ev-hazard', name: '쿰부 아이스폴', elevation: 5700, coords: [86.8745, 27.9912], type: 'HAZARD', description: '사다리와 로프로 건너는 이동성 빙하 지대' },
          { id: 'ev-c1', name: '캠프 1 (웨스턴 쿰 입구)', elevation: 6065, coords: [86.8855, 27.9865], type: 'C1', description: '거대한 눈 계곡 웨스턴 쿰 시작점' },
          { id: 'ev-c2', name: '캠프 2 (전진 베이스캠프)', elevation: 6400, coords: [86.9065, 27.9802], type: 'C2', description: '로체 남벽 아래 위치한 핵심 전진 캠프' },
          { id: 'ev-c3', name: '캠프 3 (로체 페이스)', elevation: 7200, coords: [86.9195, 27.9735], type: 'C3', description: '경사 45~50도의 청빙 벽에 매달린 캠프' },
          { id: 'ev-c4', name: '캠프 4 (사우스콜 - 데스존)', elevation: 7950, coords: [86.9305, 27.9742], type: 'C4', description: '에베레스트와 로체 사이의 강풍 안부, 정상 공격 거점' },
          { id: 'ev-sum', name: '에베레스트 정상', elevation: 8848.86, coords: [86.9250, 27.9881], type: 'SUMMIT', description: '힐러리 스텝을 넘어 도달하는 지구의 정점' },
        ],
      },
      {
        id: 'everest-north-col',
        name: '북동릉 루트 (North Ridge Route)',
        difficulty: 'AD / 바위 스텝 등반',
        color: '#38bdf8',
        description: '티베트 롱북 빙하에서 노스콜과 퍼스트·세컨드·서드 스텝 암벽 구간을 통과하는 루트입니다.',
        coordinates: [
          [86.8520, 28.1400],
          [86.9020, 28.0550],
          [86.9150, 28.0180],
          [86.9175, 28.0040],
          [86.9210, 27.9945],
          [86.9250, 27.9881],
        ],
        camps: [
          { id: 'ev-abc', name: '전진 베이스캠프 (ABC)', elevation: 6400, coords: [86.9020, 28.0550], type: 'ABC', description: '동부 롱북 빙하 상단' },
          { id: 'ev-nc', name: '노스콜 (C1)', elevation: 7020, coords: [86.9150, 28.0180], type: 'C1', description: '창체와 에베레스트 사이의 설벽 안부' },
          { id: 'ev-nc3', name: '북동릉 캠프 3', elevation: 8300, coords: [86.9210, 27.9945], type: 'C3', description: '세컨드 스텝 직전의 고소 캠프' },
        ],
      },
    ],
  },
  {
    rank: 2,
    id: 'k2',
    nameKo: 'K2',
    nameEn: 'K2 (Mount Godwin-Austen)',
    localName: '초고리 (Chhogori)',
    localMeaning: '거대한 산 (King of Mountains)',
    elevation: 8611,
    prominence: 4020,
    range: 'Karakoram',
    subRange: '발토로 무즈타그 (Baltoro Muztagh)',
    countries: ['파키스탄', '중국(신장)'],
    coords: [76.5133, 35.8800],
    cameraView: {
      center: [76.5133, 35.8750],
      zoom: 12.9,
      pitch: 74,
      bearing: -25,
    },
    firstAscent: {
      date: '1954년 7월 31일',
      climbers: ['아킬레 콤파뇨니', '리노 라체델리 (이탈리아)'],
      expedition: '이탈리아 원정대 (아르디토 데시오 대장)',
    },
    firstWinterAscent: {
      date: '2021년 1월 16일',
      climbers: ['니르말 푸르자 외 9인의 네팔 셰르파 팀'],
    },
    koreanAscent: '1986년 8월 3일 장봉완, 김창선, 장병호 초등',
    fatalityRate: 18.5,
    difficultyRating: 5,
    summary:
      '완벽한 피라미드 형태의 가파른 암빙벽과 변덕스러운 제트기류로 인해 "야만적인 산(Savage Mountain)"이라 불립니다. 14좌 중 기술적 등반 난이도가 가장 높은 산으로 꼽힙니다.',
    keyHazard: '보틀넥 (The Bottleneck, 8,200m) — 거대한 세락(얼음 절벽) 바로 아래를 지나는 60도 이상의 급경사 쿨와르',
    routes: [
      {
        id: 'k2-abruzzi',
        name: '아브루치 능선 (Abruzzi Spur)',
        difficulty: 'AD+ ~ D / 5.7 암벽 및 65° 빙벽',
        color: '#ef4444',
        description: 'K2의 남동릉을 따라 오르는 표준 루트이지만, 하우스 침니와 블랙 피라미드, 보틀넥 등 극한의 기술 구간이 연속됩니다.',
        coordinates: [
          [76.5160, 35.8280],
          [76.5260, 35.8520],
          [76.5300, 35.8620],
          [76.5260, 35.8690],
          [76.5205, 35.8735],
          [76.5170, 35.8768],
          [76.5133, 35.8800],
        ],
        camps: [
          { id: 'k2-bc', name: 'K2 베이스캠프', elevation: 5150, coords: [76.5160, 35.8280], type: 'BC', description: '고드윈 오스틴 빙하 위 캠프' },
          { id: 'k2-abc', name: '전진 베이스캠프 (ABC)', elevation: 5400, coords: [76.5260, 35.8520], type: 'ABC', description: '아브루치 능선 하단 출발점' },
          { id: 'k2-c1', name: '캠프 1', elevation: 6050, coords: [76.5300, 35.8620], type: 'C1', description: '가파른 설사면 위 좁은 공간' },
          { id: 'k2-c2', name: '캠프 2 (하우스 침니 상단)', elevation: 6700, coords: [76.5260, 35.8690], type: 'C2', description: '수직 암벽 틈새 하우스 침니 직후' },
          { id: 'k2-c3', name: '캠프 3 (블랙 피라미드 상단)', elevation: 7350, coords: [76.5205, 35.8735], type: 'C3', description: '검은 암벽 지대를 통과한 후 설원' },
          { id: 'k2-c4', name: '캠프 4 (숄더)', elevation: 7900, coords: [76.5170, 35.8768], type: 'C4', description: '보틀넥 진입 직전 넓은 설릉' },
          { id: 'k2-sum', name: 'K2 정상', elevation: 8611, coords: [76.5133, 35.8800], type: 'SUMMIT', description: '카라코람의 제왕 정점' },
        ],
      },
    ],
  },
  {
    rank: 3,
    id: 'kangchenjunga',
    nameKo: '칸첸중가',
    nameEn: 'Kangchenjunga',
    localName: '캉첸중가 (Kangchenjunga)',
    localMeaning: '다섯 개의 눈의 보물창고',
    elevation: 8586,
    prominence: 3922,
    range: 'Himalaya',
    subRange: '칸첸중가 히말',
    countries: ['네팔', '인도(시킴)'],
    coords: [88.1475, 27.7025],
    cameraView: {
      center: [88.1420, 27.6960],
      zoom: 12.7,
      pitch: 70,
      bearing: 20,
    },
    firstAscent: {
      date: '1955년 5월 25일',
      climbers: ['조 브라운', '조지 밴드 (영국)'],
      expedition: '영국 원정대 (찰스 에반스 대장)',
    },
    firstWinterAscent: {
      date: '1986년 1월 11일',
      climbers: ['크시슈토프 비엘리츠키', '예지 쿠쿠츠카 (폴란드)'],
    },
    koreanAscent: '1988년 5월 3일 박영석, 이정현 등 한국 원정대',
    fatalityRate: 15.0,
    difficultyRating: 5,
    summary:
      '세계 3위봉으로 주봉 외에 서봉(얄룽캉), 중앙봉, 남봉 등 4개의 8,000m급 봉우리가 거대한 성채를 이룹니다. 초등대는 시킴 주민들의 신앙을 존중해 정상 몇 미터 아래에서 멈춘 전통이 유명합니다.',
    keyHazard: '그레이트 셸프 (Great Shelf) — 거대한 현수 빙하 아래를 가로지르는 눈사태 다발 구간 및 긴 정상부 횡단',
    routes: [
      {
        id: 'kang-sw',
        name: '남서벽 루트 (Yalung Face Route)',
        difficulty: 'AD+ / 장거리 고소 횡단',
        color: '#f97316',
        description: '얄룽 빙하에서 출발해 험프(Hump)와 그레이트 셸프를 지나 정상 아래 쿨와르를 오르는 루트입니다.',
        coordinates: [
          [88.1150, 27.6520],
          [88.1280, 27.6680],
          [88.1360, 27.6790],
          [88.1440, 27.6880],
          [88.1465, 27.6950],
          [88.1475, 27.7025],
        ],
        camps: [
          { id: 'ka-bc', name: '얄룽 베이스캠프', elevation: 5400, coords: [88.1150, 27.6520], type: 'BC' },
          { id: 'ka-c1', name: '캠프 1', elevation: 6200, coords: [88.1280, 27.6680], type: 'C1' },
          { id: 'ka-c2', name: '캠프 2', elevation: 6800, coords: [88.1360, 27.6790], type: 'C2' },
          { id: 'ka-c3', name: '캠프 3 (그레이트 셸프)', elevation: 7300, coords: [88.1440, 27.6880], type: 'C3' },
          { id: 'ka-c4', name: '캠프 4', elevation: 7800, coords: [88.1465, 27.6950], type: 'C4' },
          { id: 'ka-sum', name: '칸첸중가 정상', elevation: 8586, coords: [88.1475, 27.7025], type: 'SUMMIT' },
        ],
      },
    ],
  },
  {
    rank: 4,
    id: 'lhotse',
    nameKo: '로체',
    nameEn: 'Lhotse',
    localName: '로체 (Lhotse)',
    localMeaning: '남쪽의 봉우리',
    elevation: 8516,
    prominence: 610,
    range: 'Himalaya',
    subRange: '마할랑구르 히말',
    countries: ['네팔', '중국(티베트)'],
    coords: [86.9331, 27.9617],
    cameraView: {
      center: [86.9280, 27.9630],
      zoom: 13.0,
      pitch: 72,
      bearing: 65,
    },
    firstAscent: {
      date: '1956년 5월 18일',
      climbers: ['에른스트 라이스', '프리츠 루흐징거 (스위스)'],
      expedition: '스위스 에베레스트-로체 원정대',
    },
    firstWinterAscent: {
      date: '1988년 12월 31일',
      climbers: ['크시슈토프 비엘리츠키 (폴란드, 단독)'],
    },
    koreanAscent: '1988년 10월 5일 허영호 등정',
    fatalityRate: 2.8,
    difficultyRating: 4,
    summary:
      '에베레스트와 사우스콜(7,950m)로 연결된 거대한 형제봉입니다. 서벽 노멀 루트는 에베레스트와 캠프 3까지 길을 공유하지만, 높이 3,300m에 달하는 수직의 "로체 남벽"은 인류 등반사 최대의 난벽으로 유명합니다.',
    keyHazard: '로체 쿨와르 (Lhotse Couloir) — 정상 직전 좁고 가파른 얼음 협곡과 낙석 위험',
    routes: [
      {
        id: 'lhotse-west',
        name: '서벽 노멀 루트 (West Face Couloir)',
        difficulty: 'AD+ / 50° 빙설 쿨와르',
        color: '#38bdf8',
        description: '에베레스트 BC에서 출발해 캠프 3 상단에서 우측 로체 쿨와르로 분기하여 정상에 오릅니다.',
        coordinates: [
          [86.8586, 28.0026],
          [86.8855, 27.9865],
          [86.9065, 27.9802],
          [86.9195, 27.9735],
          [86.9260, 27.9665],
          [86.9331, 27.9617],
        ],
        camps: [
          { id: 'lh-bc', name: '에베레스트/로체 BC', elevation: 5364, coords: [86.8586, 28.0026], type: 'BC' },
          { id: 'lh-c2', name: '캠프 2 (웨스턴 쿰)', elevation: 6400, coords: [86.9065, 27.9802], type: 'C2' },
          { id: 'lh-c3', name: '캠프 3 (로체 페이스)', elevation: 7200, coords: [86.9195, 27.9735], type: 'C3' },
          { id: 'lh-c4', name: '로체 캠프 4', elevation: 7850, coords: [86.9260, 27.9665], type: 'C4', description: '로체 쿨와르 입구 아래 캠프' },
          { id: 'lh-sum', name: '로체 정상', elevation: 8516, coords: [86.9331, 27.9617], type: 'SUMMIT' },
        ],
      },
    ],
  },
  {
    rank: 5,
    id: 'makalu',
    nameKo: '마칼루',
    nameEn: 'Makalu',
    localName: '마하칼라 (Maha Kala)',
    localMeaning: '거대한 검은 신 (시바 신의 이명)',
    elevation: 8485,
    prominence: 2378,
    range: 'Himalaya',
    subRange: '마할랑구르 히말',
    countries: ['네팔', '중국(티베트)'],
    coords: [87.0889, 27.8897],
    cameraView: {
      center: [87.0850, 27.8880],
      zoom: 12.8,
      pitch: 71,
      bearing: -40,
    },
    firstAscent: {
      date: '1955년 5월 15일',
      climbers: ['리오넬 테레이', '장 쿠지 (프랑스)'],
      expedition: '프랑스 원정대 (장 프랑코 대장)',
    },
    firstWinterAscent: {
      date: '2009년 2월 9일',
      climbers: ['시모네 모로 (이탈리아)', '데니스 우룹코 (카자흐스탄)'],
    },
    koreanAscent: '1982년 5월 20일 허영호 초등',
    fatalityRate: 8.9,
    difficultyRating: 4,
    summary:
      '에베레스트에서 남동쪽으로 19km 떨어진 독립된 사각 피라미드 형태의 거봉입니다. 사방이 날카로운 암릉과 빙벽으로 둘러싸여 있으며 강풍에 노출된 정상 능선이 까다롭습니다.',
    keyHazard: '프렌치 쿨와르 (French Couloir) 및 칼날 같은 정상 설릉',
    routes: [
      {
        id: 'makalu-nw',
        name: '북서릉 루트 (Northwest Ridge)',
        difficulty: 'AD+ / 마칼루 라(Makalu La) 경유',
        color: '#a855f7',
        description: '마칼루 라(7,400m) 안부에 오른 뒤 북서릉과 프렌치 쿨와르를 통해 정상에 도달하는 노멀 루트입니다.',
        coordinates: [
          [87.0550, 27.8550],
          [87.0650, 27.8780],
          [87.0740, 27.8960],
          [87.0810, 27.8950],
          [87.0889, 27.8897],
        ],
        camps: [
          { id: 'mk-abc', name: '전진 베이스캠프 (ABC)', elevation: 5700, coords: [87.0550, 27.8550], type: 'ABC' },
          { id: 'mk-c1', name: '캠프 1', elevation: 6300, coords: [87.0650, 27.8780], type: 'C1' },
          { id: 'mk-c2', name: '캠프 2 (마칼루 라)', elevation: 7400, coords: [87.0740, 27.8960], type: 'C2', description: '강풍이 몰아치는 고개 안부' },
          { id: 'mk-c3', name: '캠프 3', elevation: 7750, coords: [87.0810, 27.8950], type: 'C3' },
          { id: 'mk-sum', name: '마칼루 정상', elevation: 8485, coords: [87.0889, 27.8897], type: 'SUMMIT' },
        ],
      },
    ],
  },
  {
    rank: 6,
    id: 'cho-oyu',
    nameKo: '초오유',
    nameEn: 'Cho Oyu',
    localName: '초오유 (Qowowuyag)',
    localMeaning: '터키석(청록색)의 여신',
    elevation: 8188,
    prominence: 2340,
    range: 'Himalaya',
    subRange: '마할랑구르 히말',
    countries: ['네팔', '중국(티베트)'],
    coords: [86.6608, 28.0942],
    cameraView: {
      center: [86.6550, 28.0960],
      zoom: 12.7,
      pitch: 68,
      bearing: 115,
    },
    firstAscent: {
      date: '1954년 10월 19일',
      climbers: ['헤르베르트 티히', '요제프 요흘러 (오스트리아)', '파상 다와 라마 (네팔)'],
      expedition: '오스트리아 소규모 원정대',
    },
    firstWinterAscent: {
      date: '1985년 2월 12일',
      climbers: ['마치에이 베르베카', '마치에이 파블리코프스키 (폴란드)'],
    },
    koreanAscent: '1989년 9월 22일 엄홍길 등정',
    fatalityRate: 1.4,
    difficultyRating: 2,
    summary:
      '에베레스트 서쪽 20km 지점에 솟은 세계 6위봉으로, 완만한 북서 사면 덕분에 8,000m 14좌 중 가장 등반 성공률이 높고 사망률이 낮아 8,000m 입문봉으로 인기가 높습니다.',
    keyHazard: '옐로우 밴드 (Yellow Band, 7,500m) 짧은 수직 암벽 구간과 정상 고원의 화이트아웃 길 잃음',
    routes: [
      {
        id: 'cho-nw',
        name: '북서 사면 노멀 루트 (Northwest Ridge/Slope)',
        difficulty: 'PD / 완만한 설사면 및 짧은 암벽 밴드',
        color: '#10b981',
        description: '티베트 측 갸브라 빙하 ABC에서 출발하여 완만한 설사면을 따라 오르는 정석 루트입니다.',
        coordinates: [
          [86.6050, 28.1280],
          [86.6280, 28.1120],
          [86.6420, 28.1040],
          [86.6510, 28.0990],
          [86.6608, 28.0942],
        ],
        camps: [
          { id: 'co-abc', name: '전진 베이스캠프 (ABC)', elevation: 5700, coords: [86.6050, 28.1280], type: 'ABC' },
          { id: 'co-c1', name: '캠프 1', elevation: 6400, coords: [86.6280, 28.1120], type: 'C1' },
          { id: 'co-c2', name: '캠프 2', elevation: 7100, coords: [86.6420, 28.1040], type: 'C2' },
          { id: 'co-c3', name: '캠프 3', elevation: 7500, coords: [86.6510, 28.0990], type: 'C3' },
          { id: 'co-sum', name: '초오유 정상', elevation: 8188, coords: [86.6608, 28.0942], type: 'SUMMIT' },
        ],
      },
    ],
  },
  {
    rank: 7,
    id: 'dhaulagiri',
    nameKo: '다울라기리 1봉',
    nameEn: 'Dhaulagiri I',
    localName: '다울라기리 (धौलागिरी)',
    localMeaning: '하얗고 눈부신 아름다운 산',
    elevation: 8167,
    prominence: 3357,
    range: 'Himalaya',
    subRange: '다울라기리 히말',
    countries: ['네팔'],
    coords: [83.4931, 28.6967],
    cameraView: {
      center: [83.4931, 28.6980],
      zoom: 12.6,
      pitch: 70,
      bearing: -140,
    },
    firstAscent: {
      date: '1960년 5월 13일',
      climbers: ['쿠르트 디엠베르거', '페터 디너', '에른스트 포러', '알빈 셸베르트', '니마 도르제', '나왕 도르제'],
      expedition: '스위스-오스트리아 합동 원정대 (필라투스 경비행기 최초 활용)',
    },
    firstWinterAscent: {
      date: '1985년 1월 21일',
      climbers: ['안제이 초크', '예지 쿠쿠츠카 (폴란드)'],
    },
    koreanAscent: '1988년 10월 11일 이기섭, 노익상 초등',
    fatalityRate: 13.5,
    difficultyRating: 4,
    summary:
      '칼리간다키 협곡 위로 7,000m 가까이 치솟은 압도적인 산세를 자랑합니다. 한 영토(네팔) 안에 완전히 속한 가장 높은 산이며, 갑작스러운 폭풍설과 눈사태로 악명이 높습니다.',
    keyHazard: '아이거(Eiger) 빙벽 구간 및 북동릉의 매서운 돌풍',
    routes: [
      {
        id: 'dhaulagiri-ne',
        name: '북동릉 루트 (Northeast Ridge)',
        difficulty: 'AD+ / 장대한 설릉 등반',
        color: '#38bdf8',
        description: '프렌치 패스와 다울라기리 베이스캠프를 거쳐 북동릉을 따라 정상으로 향하는 루트입니다.',
        coordinates: [
          [83.5280, 28.7380],
          [83.5320, 28.7160],
          [83.5180, 28.7080],
          [83.5050, 28.7020],
          [83.4931, 28.6967],
        ],
        camps: [
          { id: 'dh-bc', name: '다울라기리 BC', elevation: 4750, coords: [83.5280, 28.7380], type: 'BC' },
          { id: 'dh-c1', name: '캠프 1 (북동 콜)', elevation: 5900, coords: [83.5320, 28.7160], type: 'C1' },
          { id: 'dh-c2', name: '캠프 2', elevation: 6700, coords: [83.5180, 28.7080], type: 'C2' },
          { id: 'dh-c3', name: '캠프 3', elevation: 7400, coords: [83.5050, 28.7020], type: 'C3' },
          { id: 'dh-sum', name: '다울라기리 정상', elevation: 8167, coords: [83.4931, 28.6967], type: 'SUMMIT' },
        ],
      },
    ],
  },
  {
    rank: 8,
    id: 'manaslu',
    nameKo: '마나슬루',
    nameEn: 'Manaslu',
    localName: '마나슬루 (मनास्लु / Kutang)',
    localMeaning: '영혼의 산 (Mountain of the Spirit)',
    elevation: 8163,
    prominence: 3092,
    range: 'Himalaya',
    subRange: '만시리 히말 (Mansiri Himal)',
    countries: ['네팔'],
    coords: [84.5597, 28.5500],
    cameraView: {
      center: [84.5620, 28.5520],
      zoom: 12.8,
      pitch: 70,
      bearing: -120,
    },
    firstAscent: {
      date: '1956년 5월 9일',
      climbers: ['이마니시 도시오 (일본)', '걀첸 노르부 (네팔)'],
      expedition: '일본 산악회 원정대 (마키 유코 대장)',
    },
    firstWinterAscent: {
      date: '1984년 1월 12일',
      climbers: ['마치에이 베르베카', '리샤르트 가예프스키 (폴란드)'],
    },
    koreanAscent: '1980년 4월 28일 서동환 초등 (1970년대에 큰 조난 비극을 겪었던 산)',
    fatalityRate: 9.8,
    difficultyRating: 3,
    summary:
      '영혼의 산이라는 이름처럼 날카로운 쌍봉 형태가 돋보입니다. 한국 산악계에는 1971~1972년 김정섭·김호섭 형제 등 16명이 눈사태로 희생된 아픈 역사가 서려 있는 산이기도 합니다.',
    keyHazard: '캠프 1~2 및 캠프 3~4 사이의 대규모 눈사태 사면과 칼날 같은 진정상(True Summit) 설릉',
    routes: [
      {
        id: 'manaslu-ne',
        name: '북동면 노멀 루트 (Northeast Face)',
        difficulty: 'PD+ ~ AD / 빙하 크레바스 및 눈사태 구간',
        color: '#f59e0b',
        description: '사마가온 마을 위 베이스캠프에서 출발해 북동 빙하 사면을 지그재그로 오르는 루트입니다.',
        coordinates: [
          [84.6020, 28.5840],
          [84.5850, 28.5740],
          [84.5730, 28.5670],
          [84.5650, 28.5620],
          [84.5580, 28.5560],
          [84.5597, 28.5500],
        ],
        camps: [
          { id: 'mn-bc', name: '마나슬루 BC', elevation: 4800, coords: [84.6020, 28.5840], type: 'BC' },
          { id: 'mn-c1', name: '캠프 1', elevation: 5700, coords: [84.5850, 28.5740], type: 'C1' },
          { id: 'mn-c2', name: '캠프 2', elevation: 6400, coords: [84.5730, 28.5670], type: 'C2' },
          { id: 'mn-c3', name: '캠프 3', elevation: 6800, coords: [84.5650, 28.5620], type: 'C3' },
          { id: 'mn-c4', name: '캠프 4', elevation: 7450, coords: [84.5580, 28.5560], type: 'C4' },
          { id: 'mn-sum', name: '마나슬루 정상', elevation: 8163, coords: [84.5597, 28.5500], type: 'SUMMIT' },
        ],
      },
    ],
  },
  {
    rank: 9,
    id: 'nanga-parbat',
    nameKo: '낭가파르바트',
    nameEn: 'Nanga Parbat',
    localName: '낭가 파르바트 / 디아미르 (Diamir)',
    localMeaning: '벌거벗은 산 / 산들의 왕',
    elevation: 8125,
    prominence: 4608,
    range: 'Himalaya',
    subRange: '낭가파르바트 산군 (서부 히말라야 끝단)',
    countries: ['파키스탄'],
    coords: [74.5892, 35.2375],
    cameraView: {
      center: [74.5850, 35.2400],
      zoom: 12.5,
      pitch: 73,
      bearing: 110,
    },
    firstAscent: {
      date: '1953년 7월 3일',
      climbers: ['헤르만 불 (오스트리아, 무산소 단독 등정)'],
      expedition: '독일-오스트리아 합동 원정대',
    },
    firstWinterAscent: {
      date: '2016년 2월 26일',
      climbers: ['시모네 모로', '알리 사드파라', '알렉스 치콘'],
    },
    koreanAscent: '1991년 7월 10일 오인환 등정',
    fatalityRate: 16.2,
    difficultyRating: 5,
    summary:
      '히말라야 산맥의 서쪽 끝자락에 홀로 우뚝 솟은 거봉입니다. 남쪽의 루팔 벽(Rupal Face)은 표고차가 무려 4,600m에 달해 지구상에서 가장 거대한 수직 암빙벽으로 꼽힙니다.',
    keyHazard: '킨스호퍼 벽 (Kinshofer Wall) 수직 암빙벽과 루팔 벽의 극한 고도차',
    routes: [
      {
        id: 'nanga-kinshofer',
        name: '디아미르 벽 킨스호퍼 루트 (Kinshofer Route)',
        difficulty: 'D / 킨스호퍼 수직 암벽 등반',
        color: '#ef4444',
        description: '서쪽 디아미르 계곡에서 출발해 킨스호퍼 암벽과 바진 분지를 거쳐 정상에 오르는 표준 루트입니다.',
        coordinates: [
          [74.5250, 35.2580],
          [74.5480, 35.2520],
          [74.5620, 35.2490],
          [74.5750, 35.2460],
          [74.5830, 35.2430],
          [74.5892, 35.2375],
        ],
        camps: [
          { id: 'np-bc', name: '디아미르 베이스캠프', elevation: 4200, coords: [74.5250, 35.2580], type: 'BC' },
          { id: 'np-c1', name: '캠프 1', elevation: 4900, coords: [74.5480, 35.2520], type: 'C1' },
          { id: 'np-c2', name: '캠프 2 (킨스호퍼 벽 상단)', elevation: 6100, coords: [74.5620, 35.2490], type: 'C2' },
          { id: 'np-c3', name: '캠프 3', elevation: 6750, coords: [74.5750, 35.2460], type: 'C3' },
          { id: 'np-c4', name: '캠프 4 (바진 분지)', elevation: 7200, coords: [74.5830, 35.2430], type: 'C4' },
          { id: 'np-sum', name: '낭가파르바트 정상', elevation: 8125, coords: [74.5892, 35.2375], type: 'SUMMIT' },
        ],
      },
    ],
  },
  {
    rank: 10,
    id: 'annapurna',
    nameKo: '안나푸르나 1봉',
    nameEn: 'Annapurna I',
    localName: '안나푸르나 (अन्नपूर्णा)',
    localMeaning: '풍요의 여신 (곡식을 베푸는 어머니)',
    elevation: 8091,
    prominence: 2984,
    range: 'Himalaya',
    subRange: '안나푸르나 히말',
    countries: ['네팔'],
    coords: [83.8203, 28.5961],
    cameraView: {
      center: [83.8203, 28.6000],
      zoom: 12.7,
      pitch: 71,
      bearing: 165,
    },
    firstAscent: {
      date: '1950년 6월 3일 (인류 최초의 8,000m급 초등)',
      climbers: ['모리스 에르조그', '루이 라슈날 (프랑스)'],
      expedition: '프랑스 히말라야 원정대',
    },
    firstWinterAscent: {
      date: '1987년 2월 3일',
      climbers: ['예지 쿠쿠츠카', '아르투르 하이제르 (폴란드)'],
    },
    koreanAscent: '1989년 5월 6일 정승권 등정 (남벽은 1994년 박영석 초등, 2011년 박영석 대장 실종지)',
    fatalityRate: 23.0,
    difficultyRating: 5,
    summary:
      '1950년 모리스 에르조그가 인류 역사상 최초로 등정한 8,000m 봉우리입니다. 그러나 끊임없이 무너져 내리는 세락과 눈사태로 인해 14좌 중 역대 사망률이 가장 높은(약 23~27%) 가장 치명적인 산입니다.',
    keyHazard: '북면 캠프 2~3 구간의 거대한 낫 모양 빙벽(Sickle)에서 쏟아지는 눈사태와 세락 붕괴',
    routes: [
      {
        id: 'annapurna-north',
        name: '북면 프렌치 루트 (North Face French Route)',
        difficulty: 'D / 극심한 눈사태 위험 사면',
        color: '#ef4444',
        description: '1950년 초등대가 개척한 북면 빙하 루트로, 세락 지대를 뚫고 오르는 고위험 코스입니다.',
        coordinates: [
          [83.7880, 28.6450],
          [83.7980, 28.6280],
          [83.8060, 28.6160],
          [83.8140, 28.6060],
          [83.8203, 28.5961],
        ],
        camps: [
          { id: 'an-bc', name: '북면 베이스캠프', elevation: 4190, coords: [83.7880, 28.6450], type: 'BC' },
          { id: 'an-c1', name: '캠프 1', elevation: 5200, coords: [83.7980, 28.6280], type: 'C1' },
          { id: 'an-c2', name: '캠프 2', elevation: 5700, coords: [83.8060, 28.6160], type: 'C2' },
          { id: 'an-c3', name: '캠프 3 (시클 빙벽 위)', elevation: 6500, coords: [83.8140, 28.6060], type: 'C3' },
          { id: 'an-sum', name: '안나푸르나 1봉 정상', elevation: 8091, coords: [83.8203, 28.5961], type: 'SUMMIT' },
        ],
      },
    ],
  },
  {
    rank: 11,
    id: 'gasherbrum-1',
    nameKo: '가셔브룸 1봉',
    nameEn: 'Gasherbrum I (Hidden Peak)',
    localName: '가셔브룸 1봉 / 히든 피크 (K5)',
    localMeaning: '빛나는 벽 (Shining Wall) / 숨겨진 봉우리',
    elevation: 8080,
    prominence: 2155,
    range: 'Karakoram',
    subRange: '발토로 무즈타그',
    countries: ['파키스탄', '중국(신장)'],
    coords: [76.6964, 35.7244],
    cameraView: {
      center: [76.6920, 35.7280],
      zoom: 12.8,
      pitch: 70,
      bearing: 145,
    },
    firstAscent: {
      date: '1958년 7월 5일',
      climbers: ['피트 쇼닝', '앤드류 카우프만 (미국)'],
      expedition: '미국 원정대 (니콜라스 클린치 대장)',
    },
    firstWinterAscent: {
      date: '2012년 3월 9일',
      climbers: ['아담 비엘레츠키', '야누시 골라프 (폴란드)'],
    },
    koreanAscent: '1990년 7월 15일 한왕용 등정',
    fatalityRate: 9.2,
    difficultyRating: 4,
    summary:
      '발토로 빙하 깊숙한 끝자락에 숨어 있어 "히든 피크(Hidden Peak)"라는 별칭으로 불립니다. 1975년 라인홀트 메스너와 페터 하벨러가 8,000m 봉우리 사상 최초의 순수 알파인 스타일 등정에 성공한 산입니다.',
    keyHazard: '재패니즈 쿨와르 (Japanese Couloir) — 눈사태와 낙석이 잦은 50도 급경사 협곡',
    routes: [
      {
        id: 'g1-japanese',
        name: '북서벽 재패니즈 쿨와르 (Japanese Couloir Route)',
        difficulty: 'AD+ / 가파른 빙설 쿨와르',
        color: '#f97316',
        description: '가셔브룸 공동 BC에서 아브루치 빙하를 건너 가셔브룸 라와 재패니즈 쿨와르를 오르는 루트입니다.',
        coordinates: [
          [76.6150, 35.7350],
          [76.6520, 35.7420],
          [76.6780, 35.7360],
          [76.6880, 35.7300],
          [76.6964, 35.7244],
        ],
        camps: [
          { id: 'g1-bc', name: '가셔브룸 통합 BC', elevation: 5100, coords: [76.6150, 35.7350], type: 'BC' },
          { id: 'g1-c1', name: '캠프 1', elevation: 5950, coords: [76.6520, 35.7420], type: 'C1' },
          { id: 'g1-c2', name: '캠프 2 (가셔브룸 라)', elevation: 6450, coords: [76.6780, 35.7360], type: 'C2' },
          { id: 'g1-c3', name: '캠프 3 (쿨와르 상단)', elevation: 7100, coords: [76.6880, 35.7300], type: 'C3' },
          { id: 'g1-sum', name: '가셔브룸 1봉 정상', elevation: 8080, coords: [76.6964, 35.7244], type: 'SUMMIT' },
        ],
      },
    ],
  },
  {
    rank: 12,
    id: 'broad-peak',
    nameKo: '브로드피크',
    nameEn: 'Broad Peak',
    localName: '브로드 피크 (K3)',
    localMeaning: '넓은 봉우리 (1.5km 길이의 정상 능선)',
    elevation: 8051,
    prominence: 1701,
    range: 'Karakoram',
    subRange: '발토로 무즈타그',
    countries: ['파키스탄', '중국(신장)'],
    coords: [76.5683, 35.8108],
    cameraView: {
      center: [76.5620, 35.8108],
      zoom: 12.8,
      pitch: 70,
      bearing: 75,
    },
    firstAscent: {
      date: '1957년 6월 9일',
      climbers: ['헤르만 불', '쿠르트 디엠베르거', '마르쿠스 슈무크', '프리츠 빈터슈텔러 (오스트리아)'],
      expedition: '오스트리아 소규모 무산소 원정대',
    },
    firstWinterAscent: {
      date: '2013년 3월 5일',
      climbers: ['마치에이 베르베카', '아담 비엘레츠키', '토마시 코발스키', '아르투르 마웨크 (폴란드)'],
    },
    koreanAscent: '1986년 7월 30일 허영호 등정',
    fatalityRate: 6.1,
    difficultyRating: 3,
    summary:
      'K2 바로 맞은편(약 8km 거리)에 마주 서 있는 거대한 산으로, 정상 능선의 길이가 1.5km에 달해 브로드피크(넓은 봉우리)라 불립니다. 전위봉(8,028m)에서 진정상까지 이어지는 긴 칼날 능선이 승부처입니다.',
    keyHazard: '전위봉(Rocky Summit, 8,028m)에서 진정상(8,051m)까지 왕복 2시간 이상 걸리는 8,000m 칼날 설릉',
    routes: [
      {
        id: 'broad-west',
        name: '서릉 노멀 루트 (West Spur)',
        difficulty: 'PD+ ~ AD / 긴 고소 능선 왕복',
        color: '#10b981',
        description: '고드윈 오스틴 빙하에서 가파른 서벽 사면을 직등해 7,800m 안부를 거쳐 정상 능선을 따라 걷는 루트입니다.',
        coordinates: [
          [76.5260, 35.8050],
          [76.5440, 35.8070],
          [76.5520, 35.8090],
          [76.5580, 35.8120],
          [76.5650, 35.8140],
          [76.5683, 35.8108],
        ],
        camps: [
          { id: 'bp-bc', name: '브로드피크 BC', elevation: 4900, coords: [76.5260, 35.8050], type: 'BC' },
          { id: 'bp-c1', name: '캠프 1', elevation: 5700, coords: [76.5440, 35.8070], type: 'C1' },
          { id: 'bp-c2', name: '캠프 2', elevation: 6200, coords: [76.5520, 35.8090], type: 'C2' },
          { id: 'bp-c3', name: '캠프 3', elevation: 7050, coords: [76.5580, 35.8120], type: 'C3' },
          { id: 'bp-pre', name: '전위봉 (Rocky Summit)', elevation: 8028, coords: [76.5650, 35.8140], type: 'HAZARD', description: '많은 등반가가 지쳐 진정상으로 착각하는 지점' },
          { id: 'bp-sum', name: '브로드피크 진정상', elevation: 8051, coords: [76.5683, 35.8108], type: 'SUMMIT' },
        ],
      },
    ],
  },
  {
    rank: 13,
    id: 'gasherbrum-2',
    nameKo: '가셔브룸 2봉',
    nameEn: 'Gasherbrum II',
    localName: '가셔브룸 2봉 (K4)',
    localMeaning: '빛나는 벽 2봉',
    elevation: 8035,
    prominence: 1524,
    range: 'Karakoram',
    subRange: '발토로 무즈타그',
    countries: ['파키스탄', '중국(신장)'],
    coords: [76.6533, 35.7583],
    cameraView: {
      center: [76.6480, 35.7550],
      zoom: 12.9,
      pitch: 70,
      bearing: 40,
    },
    firstAscent: {
      date: '1956년 7월 7일',
      climbers: ['프리츠 모라베크', '요제프 라르히', '한스 빌렌파르트 (오스트리아)'],
      expedition: '오스트리아 원정대',
    },
    firstWinterAscent: {
      date: '2011년 2월 2일 (카라코람 8,000m 최초의 동계 등정)',
      climbers: ['시모네 모로', '데니스 우룹코', '코리 리처즈'],
    },
    koreanAscent: '1991년 7월 19일 김창선 등정',
    fatalityRate: 2.3,
    difficultyRating: 2,
    summary:
      '카라코람 산맥의 8,000m 봉우리 중에서는 가장 안전하고 접근성이 좋은 산으로 꼽히며, 상단부의 삼각 피라미드(Summit Pyramid)가 매우 균형 잡힌 미봉입니다.',
    keyHazard: '바나나 리지 (Banana Ridge, C1~C2) 칼날 능선과 정상 피라미드 하단 설사면',
    routes: [
      {
        id: 'g2-sw',
        name: '남서릉 루트 (Southwest Ridge)',
        difficulty: 'PD+ / 정석적인 설릉과 피라미드 트래버스',
        color: '#a855f7',
        description: '가셔브룸 통합 BC에서 바나나 리지를 타고 올라 정상 피라미드를 우회 등정하는 루트입니다.',
        coordinates: [
          [76.6150, 35.7350],
          [76.6320, 35.7440],
          [76.6410, 35.7490],
          [76.6470, 35.7530],
          [76.6510, 35.7560],
          [76.6533, 35.7583],
        ],
        camps: [
          { id: 'g2-bc', name: '가셔브룸 통합 BC', elevation: 5100, coords: [76.6150, 35.7350], type: 'BC' },
          { id: 'g2-c1', name: '캠프 1', elevation: 5900, coords: [76.6320, 35.7440], type: 'C1' },
          { id: 'g2-c2', name: '캠프 2 (바나나 리지 상단)', elevation: 6500, coords: [76.6410, 35.7490], type: 'C2' },
          { id: 'g2-c3', name: '캠프 3', elevation: 7000, coords: [76.6470, 35.7530], type: 'C3' },
          { id: 'g2-c4', name: '캠프 4', elevation: 7400, coords: [76.6510, 35.7560], type: 'C4' },
          { id: 'g2-sum', name: '가셔브룸 2봉 정상', elevation: 8035, coords: [76.6533, 35.7583], type: 'SUMMIT' },
        ],
      },
    ],
  },
  {
    rank: 14,
    id: 'shishapangma',
    nameKo: '시샤팡마',
    nameEn: 'Shishapangma (Gosainthan)',
    localName: '시샤팡마 (Xixabangma)',
    localMeaning: '초원 위의 능선 / 가혹한 기후의 봉우리',
    elevation: 8027,
    prominence: 2897,
    range: 'Himalaya',
    subRange: '랑탕/주갈 히말 (티베트 고원)',
    countries: ['중국(티베트)'],
    coords: [85.7797, 28.3522],
    cameraView: {
      center: [85.7760, 28.3560],
      zoom: 12.8,
      pitch: 70,
      bearing: 160,
    },
    firstAscent: {
      date: '1964년 5월 2일 (14좌 중 가장 마지막으로 초등된 봉우리)',
      climbers: ['쉬징(Xu Jing) 대장 외 9인의 중국 원정대'],
      expedition: '중국 국가 원정대',
    },
    firstWinterAscent: {
      date: '2005년 1월 14일',
      climbers: ['피오트르 모라프스키 (폴란드)', '시모네 모로 (이탈리아)'],
    },
    koreanAscent: '1991년 10월 7일 박영석, 오희준 등(남서벽 신루트는 박영석 대장 개척)',
    fatalityRate: 8.3,
    difficultyRating: 3,
    summary:
      '8,000m 14좌 중 가장 낮은 제14위봉이자 유일하게 산 전체가 중국(티베트) 영토 내에 위치해 외국인 접근이 오랫동안 통제되었던 산입니다. 중앙봉(8,008m)에서 주봉(8,027m)으로 이어지는 얇은 칼날 설릉이 최대 난관입니다.',
    keyHazard: '중앙봉(Central Peak, 8,008m)과 주봉(Main Peak, 8,027m) 사이의 아찔한 처마 눈(Cornice) 능선',
    routes: [
      {
        id: 'shisha-north',
        name: '북릉 노멀 루트 (Northern Route)',
        difficulty: 'PD+ / 중앙봉-주봉 칼날 능선 횡단',
        color: '#38bdf8',
        description: '야크가 오를 수 있는 5,800m ABC에서 출발해 북릉 설사면을 따라 오르는 루트입니다.',
        coordinates: [
          [85.7620, 28.4150],
          [85.7680, 28.3920],
          [85.7720, 28.3760],
          [85.7745, 28.3620],
          [85.7797, 28.3522],
        ],
        camps: [
          { id: 'sh-abc', name: '전진 베이스캠프 (ABC)', elevation: 5800, coords: [85.7620, 28.4150], type: 'ABC' },
          { id: 'sh-c1', name: '캠프 1', elevation: 6400, coords: [85.7680, 28.3920], type: 'C1' },
          { id: 'sh-c2', name: '캠프 2', elevation: 7050, coords: [85.7720, 28.3760], type: 'C2' },
          { id: 'sh-c3', name: '캠프 3 (중앙봉 아래)', elevation: 7400, coords: [85.7745, 28.3620], type: 'C3' },
          { id: 'sh-sum', name: '시샤팡마 주봉 정상', elevation: 8027, coords: [85.7797, 28.3522], type: 'SUMMIT' },
        ],
      },
    ],
  },
];
