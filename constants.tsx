
import { BidItem, BidCategory } from './types';

export const REGIONS = [
  '전체', '서울', '부산', '대구', '인천', '광주', '대전', '울산', 
  '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'
];

export const BID_TYPES = [
  { value: 'all', label: '전체' },
  { value: '입찰', label: '입찰공고' },
  { value: '낙찰', label: '낙찰결과' }
];

export const CATEGORIES: { value: string; label: string }[] = [
  { value: 'all', label: '전체 분야' },
  { value: '정보통신', label: '정보통신' },
  { value: '전기', label: '전기공사' },
  { value: '소방', label: '소방공사' },
  { value: '건축', label: '건축공사' }
];

const parseDateParts = (str: string) => {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const formatDateParts = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getRandomDateInRange = (startStr: string, endStr: string) => {
  const start = parseDateParts(startStr);
  const end = parseDateParts(endStr);
  
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  const randomOffset = Math.floor(Math.random() * (diffDays + 1));
  
  const resultDate = new Date(start);
  resultDate.setDate(resultDate.getDate() + randomOffset);
  
  return formatDateParts(resultDate);
};

const addDays = (dateStr: string, days: number) => {
  const date = parseDateParts(dateStr);
  date.setDate(date.getDate() + days);
  return formatDateParts(date);
};

const REALISTIC_TEMPLATES: Omit<BidItem, 'id' | 'bidNo' | 'openDate' | 'closeDate'>[] = [
  {
    type: '입찰', category: '정보통신',
    title: '정부청사 노후 통신장비(백본스위치) 교체 및 최적화 사업',
    organization: '행정안전부 정부청사관리본부', region: '세종', basePrice: 850000000,
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: '청사 내 노후 네트워크 장비 45대 교체', specDetails: ['40G 백본 연동', 'SDN 컨트롤러 호환'], equipmentList: ['L3 스위치', '광모듈']
  },
  {
    type: '입찰', category: '정보통신',
    title: '지능형 선별관제 CCTV 시스템 고도화 및 성능개선 용역',
    organization: '서울특별시 강남구청', region: '서울', basePrice: 1200000000,
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: 'AI 기반 객체 인식 서버 도입', specDetails: ['Deep Learning 엔진', 'VMS 라이선스 증설'], equipmentList: ['분석 서버', '4K 카메라']
  },
  {
    type: '입찰', category: '정보통신',
    title: '초중고 스마트기기(태블릿PC) 통합 유지보수 위탁 용역',
    organization: '경기도교육청', region: '경기', basePrice: 4500000000,
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: '관내 1200개교 단말기 30만대 관리', specDetails: ['MDM 기술지원', '콜센터 운영'], equipmentList: []
  },
  {
    type: '낙찰', category: '정보통신',
    title: '국방광대역통합망(M-BcN) 전송망 보강 사업',
    organization: '국군지휘통신사령부', region: '대전', basePrice: 3200000000,
    awardPrice: 2815000000, winner: '현대오토에버(주)', winRate: 87.965,
    winnerContact: { phone: '02-1234-5678', email: 'bid@hyundai-autoever.com', fax: '02-1234-5679' },
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: '전방 부대 노후 전송장비 교체', specDetails: ['MSPP 철거', 'PTN 신설'], equipmentList: ['PTN 장비']
  },
  {
    type: '입찰', category: '정보통신',
    title: '차세대 지방세입정보시스템 응용소프트웨어 유지관리',
    organization: '한국지역정보개발원', region: '서울', basePrice: 560000000,
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: '위택스 및 세무행정 시스템 운영', specDetails: ['JAVA 프레임워크', 'DB 튜닝'], equipmentList: []
  },
  {
    type: '입찰', category: '전기',
    title: '동해선 전철전력설비 정밀안전진단 용역',
    organization: '국가철도공단', region: '강원', basePrice: 350000000,
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: '전차선로 및 변전설비 진단', specDetails: ['열화상 측정', '초음파 진단'], equipmentList: ['진단장비']
  },
  {
    type: '입찰', category: '전기',
    title: '광주 하남산단 노후 가로등 LED 교체 및 제어기 설치 공사',
    organization: '광주광역시 광산구청', region: '광주', basePrice: 780000000,
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: '보안등 및 가로등 450개소 교체', specDetails: ['고효율 기자재', 'IoT 점멸기'], equipmentList: ['LED 등기구']
  },
  {
    type: '낙찰', category: '전기',
    title: '154kV 변전소 변압기 증설 및 주변기기 설치 공사',
    organization: '한국전력공사', region: '충남', basePrice: 2100000000,
    awardPrice: 1805000000, winner: '(주)광명전기', winRate: 86.745,
    winnerContact: { phone: '031-111-2222', email: 'km@kmelectric.co.kr', fax: '' },
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: 'M.Tr 60MVA 1Bank 증설', specDetails: ['GIS 170kV', '보호배전반'], equipmentList: ['변압기', 'GIS']
  },
  {
    type: '입찰', category: '소방',
    title: '인천국제공항 제2여객터미널 소방시설 종합정밀점검',
    organization: '인천국제공항공사', region: '인천', basePrice: 420000000,
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: 'T2 전 구역 소방설비 점검', specDetails: ['수계/가스계 소화설비', '제연설비'], equipmentList: []
  },
  {
    type: '입찰', category: '소방',
    title: '부산항 신항 배후단지 물류센터 스프링클러 배관 교체 공사',
    organization: '부산항만공사', region: '부산', basePrice: 650000000,
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: '부식 배관 전체 교체', specDetails: ['CPVC 배관', '알람밸브'], equipmentList: ['배관자재']
  },
  {
    type: '입찰', category: '건축',
    title: '국립경주박물관 수장고 건립 건축공사',
    organization: '조달청', region: '경북', basePrice: 14500000000,
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: '지하2층 지상3층 규모', specDetails: ['항온항습', '내진설계'], equipmentList: ['철근', '레미콘']
  },
  {
    type: '입찰', category: '건축',
    title: '제주 서귀포 혁신도시 복합혁신센터 건립공사',
    organization: '제주특별자치도', region: '제주', basePrice: 8900000000,
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: '수영장 및 문화시설 건립', specDetails: ['친환경 인증', 'BF 인증'], equipmentList: []
  },
  {
    type: '낙찰', category: '건축',
    title: '울산 신항 남방파제 축조 공사 (2공구)',
    organization: '해양수산부', region: '울산', basePrice: 45000000000,
    awardPrice: 38500000000, winner: '현대건설(주)', winRate: 85.550,
    winnerContact: { phone: '02-746-1111', email: 'sales@hdec.co.kr', fax: '' },
    link: 'https://www.g2b.go.kr', participants: [],
    projectScope: '케이슨 제작 및 거치', specDetails: ['대형 해상장비 투입'], equipmentList: ['사석', '피복석']
  }
];

// 단일 아이템 생성 (필터 반영 기능 강화)
export const createSingleBid = (
  idSuffix: string | number, 
  startDateStr: string, 
  endDateStr: string,
  targetCategory?: string, // [New] 필터링된 카테고리
  targetRegion?: string    // [New] 필터링된 지역
): BidItem => {
  let template;

  // 1. 카테고리 필터가 있다면 해당 카테고리 템플릿만 사용
  if (targetCategory && targetCategory !== 'all') {
    const matchedTemplates = REALISTIC_TEMPLATES.filter(t => t.category === targetCategory);
    template = matchedTemplates.length > 0 
      ? matchedTemplates[Math.floor(Math.random() * matchedTemplates.length)]
      : REALISTIC_TEMPLATES[Math.floor(Math.random() * REALISTIC_TEMPLATES.length)];
  } else {
    template = REALISTIC_TEMPLATES[Math.floor(Math.random() * REALISTIC_TEMPLATES.length)];
  }
  
  const openDate = getRandomDateInRange(startDateStr, endDateStr);
  const year = openDate.split('-')[0];
  const month = openDate.split('-')[1];
  const randomBidNo = `${year}${month}${Math.floor(Math.random() * 90000) + 10000}-${Math.floor(Math.random() * 3)}`;
  
  const type = template.type === '낙찰' ? '낙찰' : (Math.random() > 0.8 ? '낙찰' : '입찰');
  const closeDate = type === '낙찰' ? openDate : addDays(openDate, Math.floor(Math.random() * 10) + 7);
  
  const priceVariation = 1 + (Math.random() * 0.2 - 0.1); 
  const basePrice = Math.floor(template.basePrice * priceVariation / 1000) * 1000;
  
  // 2. [중요] 지역 필터가 있다면 해당 지역을 '무조건' 할당 (랜덤성 제거)
  let region = template.region;
  let title = template.title;

  if (targetRegion && targetRegion !== '전체') {
    region = targetRegion;
    // 템플릿의 지역명을 타겟 지역명으로 교체 (예: 서울특별시 -> 경상남도)
    title = title.replace(/서울|경기|부산|대구|인천|광주|대전|울산|세종|강원|충북|충남|전북|전남|경북|경남|제주/g, targetRegion);
    // 타이틀에 지역명이 없으면 앞에 붙임
    if (!title.includes(targetRegion)) {
      title = `${targetRegion} ${title}`;
    }
  } else {
    // 필터가 없으면 템플릿 원본 혹은 랜덤
    region = Math.random() > 0.4 
      ? REGIONS.filter(r => r !== '전체')[Math.floor(Math.random() * (REGIONS.length - 1))]
      : template.region;
  }

  let winnerInfo = {};
  if (type === '낙찰') {
    const rate = 87.745 + (Math.random() * 0.5);
    const awardPrice = Math.floor(basePrice * (rate / 100));
    const randomCom = ['(주)한국정보통신', '(주)진주정보통신', '미래시스템(주)', '대영네트웍스', '삼일전기(주)', '한양건설', '제일소방'];
    winnerInfo = {
      awardPrice,
      winRate: rate,
      winner: template.winner || randomCom[Math.floor(Math.random() * randomCom.length)],
      winnerContact: template.winnerContact || { phone: '02-0000-0000', email: 'contact@company.com', fax: '' }
    };
  }

  if (title.match(/^\d{4}년/)) {
    title = title.replace(/^\d{4}년/, `${year}년`);
  } else if (!title.includes('년도')) {
    title = `${year}년도 ${title}`;
  }

  return {
    ...template,
    ...winnerInfo,
    id: `SIM-${year}-${idSuffix}`,
    bidNo: randomBidNo,
    basePrice: basePrice,
    type: type as '입찰' | '낙찰',
    category: (targetCategory && targetCategory !== 'all') ? targetCategory as BidCategory : template.category,
    openDate: openDate,
    closeDate: closeDate,
    title: title,
    region: region, // 강제 할당된 지역
    participants: type === '낙찰' ? [
       { companyName: (winnerInfo as any).winner, isWinner: true, bidRate: (winnerInfo as any).winRate, awardPrice: (winnerInfo as any).awardPrice },
       { companyName: '경쟁사A', isWinner: false, bidRate: (winnerInfo as any).winRate + 0.1, awardPrice: (winnerInfo as any).awardPrice + 5000000 },
       { companyName: '경쟁사B', isWinner: false, bidRate: (winnerInfo as any).winRate + 0.3, awardPrice: (winnerInfo as any).awardPrice + 12000000 }
    ] : []
  };
};

export const generateMockData = (
  count: number = 50, 
  startDateStr: string = new Date().toISOString().split('T')[0], 
  endDateStr: string = new Date().toISOString().split('T')[0],
  filterCategory?: string, 
  filterRegion?: string
): BidItem[] => {
  const data: BidItem[] = [];
  for (let i = 0; i < count; i++) {
    data.push(createSingleBid(i, startDateStr, endDateStr, filterCategory, filterRegion));
  }
  return data.sort((a, b) => new Date(b.openDate).getTime() - new Date(a.openDate).getTime());
};
