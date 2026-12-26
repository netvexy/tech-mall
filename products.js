/* =====================================================================
   노트북·테크 큐레이션 몰 — 데이터·설정 한 곳 모음
   ---------------------------------------------------------------------
   · 상품 가격·스펙·추천 이유 : TM_PRODUCTS
   · 제휴 링크                    : 각 상품의 affiliateUrl 에 https://... 붙여넣기
                                   (비어 있으면 바로 아래 url 의 '참고 링크'로 연결)
   · 맞춤 추천 프리셋            : TM_PRESETS
   · 사이트 설정(공정위 문구 등) : TM_CONFIG
   수정 후 GitHub에 다시 올리면 1~2분 안에 반영됩니다. (자세한 내용은 README.md)
   ===================================================================== */

window.TM_CONFIG = {
  siteName: '노트북·테크 큐레이션 몰',
  priceBasisDate: '2026-12-25',

  /* 공정위 대가성 문구 (상단 배너 + 하단 고지).
     기본값 true 로 항상 노출됩니다. false 로 바꾸면 두 곳 모두 숨겨집니다. */
  showAffiliateDisclosure: true,

  /* 상단·하단 고지 문구를 바꾸고 싶으면 아래 문자열을 수정하세요. */
  disclosureText: '이 페이지는 제휴 마케팅 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받을 수 있습니다.',

  /* 한 번에 나란히 비교할 수 있는 최대 상품 수 */
  compareMax: 3,

  /* 가격 표기 문구 — 확정가가 아닌 '참고가'임을 알리고, 최신가는 쿠팡에서 확인하도록 안내합니다. */
  priceTagText: '참고가',
  priceCheckText: '쿠팡에서 최신가 확인'
};

/* ---------------------------------------------------------------------
   맞춤 추천 프리셋 (버튼 하나로 조건 세트 적용)
   · cat      : '전체' 또는 카테고리명
   · budget   : 예산 상한(원). 0이면 제한 없음
   · weight   : 노트북 무게 상한(kg). 0이면 제한 없음
   · kind     : 'laptop' 이면 노트북만 (주변기기 제외). '' 이면 제한 없음
   --------------------------------------------------------------------- */
window.TM_PRESETS = [
  {
    id: 'student100',
    label: '100만 원대 대학생',
    desc: '150만 원 이하 노트북 · 과제·인강·휴대용',
    cat: '전체', budget: 1500000, weight: 0, kind: 'laptop'
  },
  {
    id: 'light13',
    label: '가벼운 1.3kg 이하',
    desc: '노트북 무게 1.3kg 이하 · 매일 들고 다닐 때',
    cat: '전체', budget: 0, weight: 1.3, kind: 'laptop'
  },
  {
    id: 'creator',
    label: '게임·영상편집용',
    desc: 'RTX 5060 탑재 고성능 노트북',
    cat: '게임/고성능', budget: 0, weight: 0, kind: ''
  },
  {
    id: 'office',
    label: '사무·인강 가성비',
    desc: '문서·인강용 사무/가성비 노트북',
    cat: '사무/가성비', budget: 0, weight: 0, kind: ''
  },
  {
    id: 'under50',
    label: '50만 원 이하 주변기기',
    desc: '마우스·외장 SSD 액세서리',
    cat: '주변기기', budget: 500000, weight: 0, kind: ''
  }
];

/* ---------------------------------------------------------------------
   상품 8종
   가격·스펙: 2026-12-25(금) 조사 기준 참고가.
   실제 판매가·옵션·재고는 시점·옵션·카드할인에 따라 달라지므로 쿠팡에서 확인하세요.
   확인하지 못한 리뷰·후기는 넣지 않습니다.
   (숫자 price 는 예산 필터·정렬용 기준값이며, 화면에는 '참고가'로 표시됩니다.)

   ▶ 제휴 링크 넣는 법
     affiliateUrl: ''  →  affiliateUrl: 'https://link.coupang.com/a/...'
     · https:// 로 시작하는 본인 제휴 링크만 넣으세요. 비워 두면 참고 링크(url)로 연결됩니다.
     · 허위 제휴 링크·허위 후기는 넣지 마세요.
   --------------------------------------------------------------------- */
window.TM_PRODUCTS = [
  {
    id: 'gram16',
    name: 'LG 그램 16 AI (2025)',
    short: '그램 16',
    model: '16Z90T-GA5DK · 16GB / 512GB / Win11',
    cat: '휴대용/대학생',
    kind: 'laptop',
    icon: 'laptop',
    tone: 'blue',
    price: 2019000,
    weightKg: 1.199,
    priceNote: '참고가 (실시간 판매가·옵션·재고는 쿠팡에서 확인)',
    src: 'TekCheck·다나와',
    chip: '인텔 코어 Ultra 5 225H',
    gpu: 'Arc 130T 내장',
    ram: '16GB LPDDR5X',
    ssd: '512GB NVMe',
    display: '16인치 2560×1600 IPS · 350nit',
    weight: '1.199kg',
    battery: '77Wh · Windows 11 Home',
    extra: '',
    reason: '1.2kg에 16인치 2560×1600 화면 — 매일 들고 다니는 대학생에게 가장 무난한 선택',
    tags: 'lg 그램 대학생 휴대용 인강 문서',
    url: 'https://tekcheck.net/products/lg-2025-ai-16-ultra5-16z90t-ga5dk-512gb-16gb-win11-home',
    affiliateUrl: 'https://link.coupang.com/a/jML97razQa'
  },
  {
    id: 'air13',
    name: '애플 맥북 에어 13 M4 (2025)',
    short: '맥북 에어 13',
    model: 'MW0W3KH/A 실버 · 16GB / 256GB',
    cat: '휴대용/대학생',
    kind: 'laptop',
    icon: 'air',
    tone: 'silver',
    price: 1340000,
    weightKg: 1.24,
    priceNote: '참고가 (실시간 판매가·옵션·재고는 쿠팡에서 확인)',
    src: '로우차트·다나와·에누리',
    chip: 'Apple M4 10코어',
    gpu: '8코어 GPU · 뉴럴엔진 38TOPS',
    ram: '16GB 통합메모리',
    ssd: '256GB SSD',
    display: '13.6인치 2560×1664 · 500nit',
    weight: '1.24kg',
    battery: '최대 18시간 · macOS',
    extra: '',
    reason: '최대 18시간 배터리에 1.24kg — 충전기 없이 하루 종일 쓰는 맥 입문기',
    tags: '애플 맥북 에어 대학생 휴대용',
    url: 'https://prod.danawa.com/info/?pcode=77378090',
    affiliateUrl: 'https://link.coupang.com/a/jMMcAirIIe'
  },
  {
    id: 'book5',
    name: '삼성 갤럭시북5 15.6',
    short: '갤럭시북5',
    model: 'NT750XHW-A51A · Ultra 5 / 16GB / 512GB',
    cat: '사무/가성비',
    kind: 'laptop',
    icon: 'office',
    tone: 'navy',
    price: 1648990,
    weightKg: 1.55,
    priceNote: '참고가 (실시간 판매가·옵션·재고는 쿠팡에서 확인)',
    src: '다나와·에누리',
    chip: '인텔 코어 Ultra 5 225U',
    gpu: 'Intel Graphics 내장 · NPU 12TOPS',
    ram: '16GB LPDDR5X',
    ssd: '512GB NVMe (슬롯 2개)',
    display: '15.6인치 FHD IPS · 안티글레어',
    weight: '1.55kg',
    battery: '61.2Wh · 최대 19시간 · FreeDOS',
    extra: '숫자 키패드 · 지문인식 · FHD 카메라',
    reason: '숫자 키패드와 19시간 배터리 — 문서·인강·재택 사무용 표준',
    tags: '삼성 갤럭시북 사무 인강 가성비',
    url: 'https://prod.danawa.com/info/?pcode=102128069',
    affiliateUrl: 'https://link.coupang.com/a/jMMd6ufUSi'
  },
  {
    id: 'vivobook15',
    name: 'ASUS 비보북 15 (2025)',
    short: '비보북 15',
    model: 'X1504VA-BQ4270W · 16GB / 512GB / Win11',
    cat: '사무/가성비',
    kind: 'laptop',
    icon: 'office',
    tone: 'teal',
    price: 1069000,
    weightKg: 1.7,
    priceNote: '참고가 (실시간 판매가·옵션·재고는 쿠팡에서 확인)',
    src: '다나와·쿠알·로우차트',
    chip: '인텔 코어 5 120U',
    gpu: 'Intel Graphics 내장',
    ram: '16GB DDR5',
    ssd: '512GB NVMe',
    display: '15.6인치 FHD 60Hz · 250nit',
    weight: '1.70kg',
    battery: '42Wh · Windows 11 Home',
    extra: '',
    reason: 'Windows 11 포함 100만원대 — 문서·과제·인강만 한다면 이 가격이면 충분',
    tags: '에이수스 비보북 asus 사무 가성비 윈도우',
    url: 'https://prod.danawa.com/info/?pcode=101953292',
    affiliateUrl: 'https://link.coupang.com/a/jMMfFEQdPw'
  },
  {
    id: 'zephyrusg14',
    name: 'ASUS ROG 제피러스 G14 (2025)',
    short: '제피러스 G14',
    model: 'GA403WM-QS017W · 32GB / 2TB / Win11',
    cat: '게임/고성능',
    kind: 'laptop',
    icon: 'gaming',
    tone: 'red',
    price: 4550000,
    weightKg: 1.5,
    priceNote: '참고가 (실시간 판매가·옵션·재고는 쿠팡에서 확인)',
    src: '에누리·다나와',
    chip: 'AMD 라이젠 AI 9 HX 370',
    gpu: 'RTX 5060 8GB · TGP 90W',
    ram: '32GB LPDDR5X',
    ssd: '2TB NVMe',
    display: '14인치 OLED 2880×1800 120Hz · 500nit',
    weight: '1.50kg',
    battery: '73Wh · Windows 11 Home',
    extra: '',
    reason: '1.5kg·14인치 OLED 120Hz에 RTX 5060 — 휴대용 게이밍과 영상 편집을 같이 할 때',
    tags: '에이수스 rog 제피러스 asus 게임 게이밍 고성능 rt x5060 노트북',
    url: 'https://price.enuri.com/catalog/135839041',
    affiliateUrl: 'https://link.coupang.com/a/jMMhmcCs2K'
  },
  {
    id: 'legionpro5',
    name: '레노버 리전 프로 5 16IRX10 (2025)',
    short: '리전 프로 5',
    model: 'i9-14900HX · RTX 5060 · 32GB / 2TB / Win11',
    cat: '게임/고성능',
    kind: 'laptop',
    icon: 'gaming',
    tone: 'amber',
    price: 4144200,
    weightKg: 2.4,
    priceNote: '참고가 (실시간 판매가·옵션·재고는 쿠팡에서 확인)',
    src: '에누리',
    chip: '인텔 코어 i9-14900HX (24코어)',
    gpu: 'RTX 5060 8GB · TGP 115W',
    ram: '32GB DDR5 (2슬롯 · 최대 64GB)',
    ssd: '2TB NVMe (슬롯 2개)',
    display: '16인치 WQXGA 2560×1600 240Hz · 500nit',
    weight: '2.40kg',
    battery: '80Wh · Windows 11',
    extra: '',
    reason: '16인치 240Hz에 RTX 5060(115W), 램·SSD 슬롯 여유 — 성능 위주 게이밍·작업 겸용',
    tags: '레노버 리전 게이밍 고성능 게임 rtx 5060',
    url: 'https://price.enuri.com/catalog/137324151',
    affiliateUrl: 'https://link.coupang.com/a/jMMjaeIWCi'
  },
  {
    id: 'mxmaster3s',
    name: '로지텍 MX Master 3S',
    short: 'MX Master 3S',
    model: '정품 (그래파이트) · 무선 마우스',
    cat: '주변기기',
    kind: 'accessory',
    icon: 'mouse',
    tone: 'slate',
    price: 128150,
    weightKg: 0.141,
    priceNote: '참고가 (실시간 판매가·옵션·재고는 쿠팡에서 확인)',
    src: '다나와·에누리',
    chip: '',
    gpu: '',
    ram: '',
    ssd: '',
    display: '',
    weight: '141g',
    battery: '내장 배터리 · USB-C 충전 · Logi Bolt/Bluetooth',
    extra: '무한휠 · 저소음 클릭 · 멀티페어링 · 8,000DPI 다크필드 센서',
    reason: '무한휠·저소음 클릭·멀티페어링 — 노트북 하나로 여러 기기를 오가는 작업용 마우스',
    tags: '로지텍 마우스 무선 주변기기 액세서리',
    url: 'https://prod.danawa.com/info/?pcode=17171645',
    affiliateUrl: 'https://link.coupang.com/a/jMMkMOf216'
  },
  {
    id: 't7shield',
    name: '삼성 포터블 SSD T7 Shield 1TB',
    short: 'T7 Shield 1TB',
    model: 'MU-PE1T0 1TB · 휴대용 외장 SSD',
    cat: '주변기기',
    kind: 'accessory',
    icon: 'ssd',
    tone: 'olive',
    price: 373500,
    weightKg: 0.098,
    priceNote: '참고가 (실시간 판매가·옵션·재고는 쿠팡에서 확인)',
    src: '에누리·다나와',
    chip: '',
    gpu: '',
    ram: '',
    ssd: '1TB · 읽기 1,050MB/s · 쓰기 1,000MB/s',
    display: '',
    weight: '98g',
    battery: 'USB 3.2 Gen2 (10Gbps) · 88×59×13mm',
    extra: 'IP65 방진·방수 · 충격보호 · AES 보안 · 3년 보증',
    reason: '읽기 1,050MB/s·IP65 방수방진 — 노트북 저장공간이 부족할 때 들고 다니는 1TB',
    tags: '삼성 외장 ssd 저장장치 주변기기 액세서리',
    url: 'https://prod.danawa.com/info/?pcode=17054618',
    affiliateUrl: 'https://link.coupang.com/a/jMMm2h7hPE'
  }
];
