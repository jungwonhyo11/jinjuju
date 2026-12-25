
import { BidItem } from "../types";

// G2B API 인증키 — 환경변수 G2B_API_KEY(.env.local)에서 읽음. 키를 코드에 하드코딩하지 마세요.
const SERVICE_KEY_DECODED = process.env.G2B_API_KEY || "";

// API 엔드포인트
const BASE_URL_BID = "https://apis.data.go.kr/1230000/BidPublicInfoService02";
const BASE_URL_AWARD = "https://apis.data.go.kr/1230000/ScsbidInfoService";

// [Helper] 날짜 포맷터
const fmtDate = (str: string) => {
  if (!str) return new Date().toISOString().split('T')[0];
  if (str.includes('-')) return str.substring(0, 10);
  if (str.length >= 8) return `${str.substring(0, 4)}-${str.substring(4, 6)}-${str.substring(6, 8)}`;
  return new Date().toISOString().split('T')[0];
};

// [Core Update] 지역 파싱 로직 강화
const parseRegion = (orgName: string, title: string = ''): string => {
  const fullText = `${orgName} ${title}`; 
  const target = fullText.trim();

  if (target.match(/서울|강남|서초|송파|종로|마포|영등포|강서|관악|동작|은평|서대문|서울시|서울특별시/)) return '서울';
  if (target.match(/부산|해운대|동래|부산시|부산광역시/)) return '부산';
  if (target.match(/대구|수성|달서|대구시|대구광역시/)) return '대구';
  if (target.match(/인천|부평|연수|인천시|인천광역시/)) return '인천';
  if (target.match(/광주|광주시|광주광역시/)) return '광주';
  if (target.match(/대전|유성|대전시|대전광역시/)) return '대전';
  if (target.match(/울산|울산시|울산광역시/)) return '울산';
  if (target.match(/세종|세종시|세종특별자치시/)) return '세종';
  
  if (target.match(/경기|수원|성남|고양|용인|부천|안산|안양|남양주|화성|평택|의정부|시흥|파주|김포|광명|군포|이천|오산|하남|양주|구리|안성|포천/)) return '경기';
  if (target.match(/강원|춘천|원주|강릉|동해|태백|속초|삼척|홍천|횡성|영월|평창|정선|철원|화천|양구|인제|고성|양양/)) return '강원';
  if (target.match(/충북|충청북도|청주|충주|제천|보은|옥천|영동|증평|진천|괴산|음성|단양/)) return '충북';
  if (target.match(/충남|충청남도|천안|공주|보령|아산|서산|논산|계룡|당진|금산|부여|서천|청양|홍성|예산|태안/)) return '충남';
  if (target.match(/전북|전라북도|전주|군산|익산|정읍|남원|김제|완주|진안|무주|장수|임실|순창|고창|부안/)) return '전북';
  if (target.match(/전남|전라남도|목포|여수|순천|나주|광양|담양|곡성|구례|고흥|보성|화순|장흥|강진|해남|영암|무안|함평|영광|장성|완도|진도|신안/)) return '전남';
  if (target.match(/경북|경상북도|포항|경주|김천|안동|구미|영주|영천|상주|문경|경산|군위|의성|청송|영양|영덕|청도|고령|성주|칠곡|예천|봉화|울진|울릉/)) return '경북';
  if (target.match(/경남|경상남도|창원|진주|통영|사천|김해|밀양|거제|양산|의령|함안|창녕|고성|남해|하동|산청|함양|거창|합천/)) return '경남';
  if (target.match(/제주|서귀포/)) return '제주';
  
  return '기타';
};

const parseCategory = (title: string, kind: string): any => {
  const t = title + kind;
  if (t.includes('정보통신') || t.includes('통신') || t.includes('전산') || t.includes('소프트웨어') || t.includes('SW') || t.includes('시스템') || t.includes('네트워크') || t.includes('CCTV') || t.includes('방송')) return '정보통신';
  if (t.includes('전기')) return '전기';
  if (t.includes('소방')) return '소방';
  if (t.includes('건축') || t.includes('토목') || t.includes('건설') || t.includes('시설') || t.includes('공사') || t.includes('리모델링')) return '건축';
  return '기타';
};

const parseBidItem = (item: Element): BidItem => {
  const bidNo = item.querySelector('bidNtceNo')?.textContent || '';
  const bidSeq = item.querySelector('bidNtceOrd')?.textContent || '00';
  const title = item.querySelector('bidNtceNm')?.textContent || '';
  const categoryRaw = item.querySelector('ntceKindNm')?.textContent || ''; 
  const openDateRaw = item.querySelector('bidNtceDt')?.textContent || ''; 
  const closeDateRaw = item.querySelector('bidClseDt')?.textContent || ''; 
  const orgName = item.querySelector('dminsttNm')?.textContent || '수요기관'; 

  return {
    id: `BID-${bidNo}-${bidSeq}`,
    bidNo: `${bidNo}-${bidSeq}`,
    type: '입찰',
    category: parseCategory(title, categoryRaw),
    openDate: fmtDate(openDateRaw),
    closeDate: fmtDate(closeDateRaw),
    title: title,
    organization: orgName,
    region: parseRegion(orgName, title), 
    basePrice: parseInt(item.querySelector('presnatnPrc')?.textContent || '0', 10),
    link: item.querySelector('bidNtceDtlUrl')?.textContent || 'https://www.g2b.go.kr',
    participants: [],
    projectScope: '나라장터 실시간 입찰 공고입니다.',
    specDetails: ['공고문 참조', '내역서 참조'],
    equipmentList: []
  };
};

const parseAwardItem = (item: Element): BidItem => {
  const bidNo = item.querySelector('bidNtceNo')?.textContent || '';
  const bidSeq = item.querySelector('bidNtceOrd')?.textContent || '00';
  const title = item.querySelector('bidNtceNm')?.textContent || '';
  const openDateRaw = item.querySelector('opengOpdt')?.textContent || ''; 
  const orgName = item.querySelector('dminsttNm')?.textContent || '발주기관';

  const winnerName = item.querySelector('succsfbidNm')?.textContent || '정보 없음';
  const awardAmt = parseInt(item.querySelector('succsfbidAmt')?.textContent || '0', 10);
  const rate = parseFloat(item.querySelector('succsfbidRate')?.textContent || '0');

  return {
    id: `AWARD-${bidNo}-${bidSeq}`,
    bidNo: `${bidNo}-${bidSeq}`,
    type: '낙찰',
    category: parseCategory(title, ''),
    openDate: fmtDate(openDateRaw),
    closeDate: fmtDate(openDateRaw), 
    title: title,
    organization: orgName,
    region: parseRegion(orgName, title), 
    basePrice: 0, 
    awardPrice: awardAmt,
    winner: winnerName,
    winRate: rate,
    winnerContact: { phone: '', email: '', fax: '' },
    link: 'https://www.g2b.go.kr',
    participants: [
      { companyName: winnerName, isWinner: true, bidRate: rate, awardPrice: awardAmt }
    ]
  };
};

const fetchWithProxyFallback = async (url: string) => {
  const timestamp = new Date().getTime();
  const proxies = [
    (target: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(target)}`,
    (target: string) => `https://corsproxy.io/?url=${encodeURIComponent(target)}`,
  ];

  let lastError;

  for (const createProxyUrl of proxies) {
    try {
      const targetUrl = `${url}&_ts=${timestamp}`;
      const proxyUrl = createProxyUrl(targetUrl);
      console.log(`[Proxy] Trying: ${proxyUrl.substring(0, 50)}...`);
      
      const response = await fetch(proxyUrl);
      if (!response.ok) throw new Error(`Proxy status ${response.status}`);
      
      const text = await response.text();
      if (!text || text.trim().length === 0) throw new Error('Empty response');
      if (text.includes('<!DOCTYPE html>') || text.includes('<html')) throw new Error('Invalid HTML response');
      
      return text; // Success
    } catch (error) {
      console.warn(`Proxy failed, trying next...`, error);
      lastError = error;
    }
  }
  throw lastError || new Error("All proxies failed");
};

// [Update] 기관명(orgName) 파라미터 추가
const fetchG2BRaw = async (startDate: string, endDate: string, numOfRows: number, orgName?: string) => {
  if (!SERVICE_KEY_DECODED) {
    throw new Error("G2B_API_KEY 환경변수가 비어 있습니다. .env.local에 공공데이터포털 일반 인증키(Decoding) 값을 설정하세요.");
  }
  const encodedKey = encodeURIComponent(SERVICE_KEY_DECODED);
  
  // 기관명 필터링 파라미터 추가 (instNm)
  let queryParams = `?serviceKey=${encodedKey}&numOfRows=${numOfRows}&pageNo=1&inqryDiv=1&inqryBgnDt=${startDate}0000&inqryEndDt=${endDate}2359&type=xml`;
  
  if (orgName) {
    queryParams += `&instNm=${encodeURIComponent(orgName)}`;
  }

  const bidUrl = `${BASE_URL_BID}/getBidPblancListInfoCnstwk${queryParams}`;
  const awardUrl = `${BASE_URL_AWARD}/getScsbidListInfoCnstwk${queryParams}`;

  const [bidRes, awardRes] = await Promise.allSettled([
    fetchWithProxyFallback(bidUrl),
    fetchWithProxyFallback(awardUrl)
  ]);

  const items: BidItem[] = [];
  const parser = new DOMParser();

  if (bidRes.status === 'fulfilled' && bidRes.value) {
    const xml = parser.parseFromString(bidRes.value, "text/xml");
    if (xml.querySelector('resultCode')?.textContent === '00') {
      xml.querySelectorAll('item').forEach(el => items.push(parseBidItem(el)));
    }
  }
  if (awardRes.status === 'fulfilled' && awardRes.value) {
    const xml = parser.parseFromString(awardRes.value, "text/xml");
    if (xml.querySelector('resultCode')?.textContent === '00') {
      xml.querySelectorAll('item').forEach(el => items.push(parseAwardItem(el)));
    }
  }
  return items;
};

export const fetchRealG2BData = async (
  _ignoredKey: string, 
  startDate: string, // YYYYMMDD
  endDate: string,   // YYYYMMDD
  numOfRows = 500,   // [Update] Maximize row count to ensure region filtering works well
  orgName?: string
): Promise<{ success: boolean; data: BidItem[]; message?: string }> => {
  
  try {
    console.log(`[G2B] 요청: ${startDate}~${endDate} ${orgName ? `(기관: ${orgName})` : ''}`);
    let items = await fetchG2BRaw(startDate, endDate, numOfRows, orgName);

    // [중요] Time-Shift 및 Mock 데이터 로직 제거함.
    // 오직 실제 데이터가 있을 때만 반환하고, 없으면 빈 배열 반환.
    
    if (items.length === 0) {
      return { success: true, data: [], message: "조회된 데이터가 없습니다." };
    }

    items.sort((a, b) => new Date(b.openDate).getTime() - new Date(a.openDate).getTime());

    return { success: true, data: items };

  } catch (error: any) {
    console.error("G2B API Error:", error);
    return { success: false, data: [], message: error.message };
  }
};
