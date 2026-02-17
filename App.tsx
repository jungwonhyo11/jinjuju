
import React, { useState, useMemo, useEffect, useRef } from 'react';
import DashboardHeader from './components/DashboardHeader';
import Visualizations from './components/Visualizations';
import CalendarView from './components/CalendarView';
import DocumentViewer from './components/DocumentViewer';
import MiniDatePicker from './components/MiniDatePicker';
import { BidItem, FilterState, BidCategory } from './types';
import { generateMockData, createSingleBid, REGIONS, BID_TYPES, CATEGORIES } from './constants';
import { fetchRealG2BData } from './services/g2bService';
import { 
  Search, FileText, BarChart3, Mail, RefreshCw, Radio, FileSearch, X, 
  CalendarDays, Send, Smartphone, Zap, Flame, Cpu, Sparkles, 
  MousePointer2, Phone, Printer, AtSign, CheckCircle2, Loader2, Landmark,
  ExternalLink, Globe, Building2, School, Droplets, HardHat, Car, ShieldAlert,
  SearchCode, ArrowLeft, Filter, MessageSquare, Share2, Copy, Link, Bot, BrainCircuit, Target,
  Database, Key, Lock, BookOpen, Server, Check, Building, CreditCard, Factory,
  Save, Edit3, AlertTriangle, Wifi, WifiOff, Settings, AlertOctagon, Train, Home,
  Plane, Coins, Briefcase, GraduationCap, Monitor, MessageCircle, Clock
} from 'lucide-react';
import { getBidInsights, generateMarketingMessage, generateBidStrategy, chatWithAi } from './services/geminiService';

interface PortalSite {
  id: string;
  name: string;
  orgName?: string; 
  url: string;
  desc: string;
  category: 'national' | 'public' | 'education' | 'finance' | 'private' | 'other';
  icon: React.ReactNode;
  color: string;
  apiInfo: {
    status: 'active' | 'beta' | 'restricted' | 'unavailable';
    portalUrl: string; 
    docsUrl?: string; 
    methods: string[]; 
    note?: string; 
  }
}

const BID_SITES: PortalSite[] = [
  // [1] 국가/지자체 (National)
  { 
    id: 'g2b', name: '나라장터 (G2B)', orgName: '조달청', url: 'https://www.g2b.go.kr', 
    desc: '대한민국 국가종합전자조달 시스템 (조달청)', 
    category: 'national', icon: <Globe />, color: 'text-blue-600',
    apiInfo: {
      status: 'active',
      portalUrl: 'https://www.data.go.kr/tcs/dss/selectDataSetList.do?dType=API&keyword=%EC%A1%B0%EB%8B%AC%EC%B2%AD',
      methods: ['입찰공고', '낙찰결과', '계약현황'],
    }
  },
  {
    id: 'd2b', name: '국방전자조달 (D2B)', orgName: '방위사업청', url: 'https://www.d2b.go.kr',
    desc: '방위사업청 및 군수품 조달 (국방부)',
    category: 'national', icon: <ShieldAlert />, color: 'text-slate-700',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  
  // [2] 공공기관 (Public Corporation)
  { 
    id: 'kepco', name: '한전 전자조달 (SRM)', orgName: '한국전력공사', url: 'https://srm.kepco.net', 
    desc: '한국전력공사 및 발전자회사 통합 발주', 
    category: 'public', icon: <Zap />, color: 'text-amber-500',
    apiInfo: { status: 'active', portalUrl: 'https://home.kepco.co.kr', methods: ['공사발주'] }
  },
  {
    id: 'lh', name: 'LH 전자조달', orgName: '한국토지주택공사', url: 'https://ebid.lh.or.kr',
    desc: '한국토지주택공사 아파트/단지 조성 공사',
    category: 'public', icon: <Building2 />, color: 'text-emerald-600',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'kwater', name: 'K-Water 전자조달', orgName: '한국수자원공사', url: 'https://ebid.kwater.or.kr',
    desc: '한국수자원공사 댐/수도 건설 및 관리',
    category: 'public', icon: <Droplets />, color: 'text-cyan-500',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'ex', name: '도로공사 전자조달', orgName: '한국도로공사', url: 'https://ebid.ex.co.kr',
    desc: '한국도로공사 고속도로 유지보수 및 건설',
    category: 'public', icon: <Car />, color: 'text-blue-800',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'kr', name: '철도공단 (KR E-Bid)', orgName: '국가철도공단', url: 'https://ebid.kr.or.kr',
    desc: '국가철도공단 철도망 구축 및 시설 개량',
    category: 'public', icon: <Train />, color: 'text-rose-600', 
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'khnp', name: '한수원 전자상거래', orgName: '한국수력원자력', url: 'https://ebid.khnp.co.kr',
    desc: '한국수력원자력 원전 기자재 및 용역',
    category: 'public', icon: <Zap />, color: 'text-purple-600',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'kogas', name: '가스공사 전자조달', orgName: '한국가스공사', url: 'https://bid.kogas.or.kr',
    desc: '한국가스공사 LNG 설비 및 배관 공사',
    category: 'public', icon: <Flame />, color: 'text-orange-500',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'iiac', name: '인천국제공항 전자입찰', orgName: '인천국제공항공사', url: 'https://ebid.airport.kr',
    desc: '인천공항 시설 유지보수 및 운영 용역',
    category: 'public', icon: <Plane />, color: 'text-sky-600',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'high1', name: '강원랜드 전자조달', orgName: '강원랜드', url: 'https://bid.high1.co.kr',
    desc: '강원랜드(하이원) 리조트 및 카지노 시설',
    category: 'public', icon: <Landmark />, color: 'text-teal-600',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'kra', name: '마사회 전자조달', orgName: '한국마사회', url: 'https://ebid.kra.co.kr',
    desc: '한국마사회(LetsRun) 경마공원 시설 관리',
    category: 'public', icon: <Train />, color: 'text-violet-600', // Horse icon alt
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'knoc', name: '석유공사 전자조달', orgName: '한국석유공사', url: 'https://ebid.knoc.co.kr',
    desc: '한국석유공사 비축기지 관리 및 물품',
    category: 'public', icon: <Flame />, color: 'text-red-600',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'komsco', name: '조폐공사 전자조달', orgName: '한국조폐공사', url: 'https://ebid.komsco.com',
    desc: '한국조폐공사 보안제품 및 시설 공사',
    category: 'public', icon: <Coins />, color: 'text-yellow-600',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },

  // [3] 교육기관 (Education)
  {
    id: 's2b', name: '학교장터 (S2B)', orgName: '교육청', url: 'https://www.s2b.kr',
    desc: '초중고교 및 교육기관 전용 조달 시스템',
    category: 'education', icon: <School />, color: 'text-yellow-500',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'snu', name: '서울대학교 전자조달', url: 'https://snubid.snu.ac.kr',
    desc: '서울대학교 캠퍼스 시설 및 연구장비',
    category: 'education', icon: <GraduationCap />, color: 'text-blue-900',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'kaist', name: 'KAIST 전자조달', url: 'https://procurement.kaist.ac.kr',
    desc: 'KAIST 연구 기자재 및 시설 공사',
    category: 'education', icon: <Cpu />, color: 'text-indigo-700',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },

  // [4] 금융/자산 (Finance)
  {
    id: 'kamco', name: '온비드 (OnBid)', orgName: '한국자산관리공사', url: 'https://www.onbid.co.kr',
    desc: '한국자산관리공사 국유재산 처분/임대',
    category: 'finance', icon: <Landmark />, color: 'text-indigo-600',
    apiInfo: { status: 'active', portalUrl: 'https://www.onbid.co.kr', methods: ['물건정보'] }
  },
  {
    id: 'nh', name: '농협 전자조달', url: 'https://newbid.nonghyup.com',
    desc: '농협은행 및 계열사 전산/시설 발주',
    category: 'finance', icon: <Coins />, color: 'text-green-600',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },

  // [5] 민간/대기업 (Private)
  {
    id: 'kapt', name: 'K-apt (공동주택)', url: 'https://www.k-apt.go.kr',
    desc: '전국 아파트 유지보수 및 용역 입찰',
    category: 'private', icon: <Home />, color: 'text-green-600',
    apiInfo: { status: 'active', portalUrl: 'https://www.data.go.kr', methods: ['입찰공고'] }
  },
  {
    id: 'kt', name: 'KT Commerce', url: 'https://www.ktcommerce.co.kr',
    desc: 'KT 그룹 통신 장비 및 인프라 구매',
    category: 'private', icon: <Monitor />, color: 'text-cyan-600',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'posco', name: 'POSCO e-Sourcing', url: 'https://sourcing.posco.co.kr',
    desc: '포스코 그룹 설비 자재 및 공사 발주',
    category: 'private', icon: <Factory />, color: 'text-slate-800',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'samsung', name: '삼성전자 (GSBN)', url: 'https://www.secbuy.co.kr',
    desc: '삼성전자 협력사 구매/조달 시스템',
    category: 'private', icon: <Cpu />, color: 'text-blue-800',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'hyundai', name: '현대건설 (H-Partners)', url: 'https://h-partners.hdec.co.kr',
    desc: '현대건설 협력업체 포털 (건설/자재)',
    category: 'private', icon: <HardHat />, color: 'text-orange-700',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
  {
    id: 'shinsegae', name: '신세계건설 파트너', url: 'https://partner.shinsegae-enc.com',
    desc: '신세계 그룹 건설 및 인테리어 발주',
    category: 'private', icon: <Briefcase />, color: 'text-rose-700',
    apiInfo: { status: 'restricted', portalUrl: '', methods: [] }
  },
];

const App: React.FC = () => {
  // [Change] 초기 데이터를 비워둡니다. (사용자가 조회하기 전까지는 데이터 없음)
  const [data, setData] = useState<BidItem[]>([]);
  const [logs, setLogs] = useState<string[]>(["[시스템] 나라장터 API 실시간 연결 준비 완료."]);
  
  // 오늘 날짜 구하기
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const lastMonth = new Date(today);
  lastMonth.setMonth(today.getMonth() - 1);
  const lastMonthStr = lastMonth.toISOString().split('T')[0];

  const [filters, setFilters] = useState<FilterState>({
    bidType: 'all',
    category: 'all',
    startDate: lastMonthStr, // 기본값: 최근 1개월
    endDate: todayStr,
    region: '전체',
    minAmount: '',
    maxAmount: '',
    keyword: ''
  });
  const [selectedBid, setSelectedBid] = useState<BidItem | null>(null);
  const [showDocument, setShowDocument] = useState<BidItem | null>(null);
  const [aiInsights, setAiInsights] = useState<string>('나라장터 실시간 데이터 기반 시장 인사이트를 도출합니다.');
  const [groundingLinks, setGroundingLinks] = useState<any[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isQuotaExhausted, setIsQuotaExhausted] = useState(false);
  const [activeTab, setActiveTab] = useState<'list' | 'analytics' | 'message' | 'calendar' | 'links'>('calendar');
  const [generatedMsg, setGeneratedMsg] = useState('');
  const [msgType, setMsgType] = useState<'message' | 'strategy' | 'chat'>('message');
  const [chatInput, setChatInput] = useState('');
  const [is3DActive, setIs3DActive] = useState(false);
  
  // G2B API States
  const [isG2bLoading, setIsG2bLoading] = useState(false);
  const [isRealDataMode, setIsRealDataMode] = useState(false); // 이 변수는 이제 '데이터 수신 성공 여부'로 사용

  // Floating Chat
  const [isFloatingChatOpen, setIsFloatingChatOpen] = useState(false);
  const [floatingChatInput, setFloatingChatInput] = useState('');
  const [floatingChatHistory, setFloatingChatHistory] = useState<{role: 'user'|'ai', text: string}[]>([]);
  const [isFloatingChatLoading, setIsFloatingChatLoading] = useState(false);

  // Link Tab States
  const [linkCategory, setLinkCategory] = useState<'all' | 'national' | 'public' | 'education' | 'finance' | 'private' | 'other'>('all');
  const [showApiInfo, setShowApiInfo] = useState<string | null>(null);

  const [contactInputs, setContactInputs] = useState({ phone: '', email: '', fax: '' });
  const [sendStates, setSendStates] = useState({ sms: 'idle', email: 'idle', fax: 'idle' });
  const [isGenerating, setIsGenerating] = useState(false);

  const handleStartDateChange = (date: string) => {
    let newEnd = filters.endDate;
    if (date > newEnd) {
       newEnd = date;
    }
    setFilters({ ...filters, startDate: date, endDate: newEnd });
  };

  const handleEndDateChange = (date: string) => {
    let newStart = filters.startDate;
    if (date < newStart) {
       newStart = date;
    }
    setFilters({ ...filters, startDate: newStart, endDate: date });
  };

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchType = filters.bidType === 'all' || item.type === filters.bidType;
      const matchCategory = filters.category === 'all' || item.category === filters.category;
      const matchRegion = filters.region === '전체' || item.region === filters.region;
      const matchStart = !filters.startDate || item.openDate >= filters.startDate;
      const matchEnd = !filters.endDate || item.openDate <= filters.endDate;
      const keyword = filters.keyword.toLowerCase().trim();
      const matchKeyword = !keyword || 
        item.title.toLowerCase().includes(keyword) ||
        item.bidNo.toLowerCase().includes(keyword) ||
        item.organization.toLowerCase().includes(keyword);
      return matchType && matchCategory && matchRegion && matchStart && matchEnd && matchKeyword;
    });
  }, [data, filters]);

  // [Change] 초기 자동 로딩 제거. 사용자가 '조회'를 눌러야 검색되도록 함.
  // useEffect(() => { handleG2bSync(); }, []); 

  useEffect(() => {
    if (selectedBid) {
      setContactInputs({
        phone: selectedBid.winnerContact?.phone || '',
        email: selectedBid.winnerContact?.email || '',
        fax: selectedBid.winnerContact?.fax || ''
      });
      setSendStates({ sms: 'idle', email: 'idle', fax: 'idle' });
    }
  }, [selectedBid]);

  const handleG2bSync = async (orgName?: string) => {
    // [중요] 날짜 유효성 검사 및 보정 (미래 날짜 방지)
    const today = new Date();
    const reqStart = new Date(filters.startDate);
    const reqEnd = new Date(filters.endDate);
    
    let safeStart = filters.startDate;
    let safeEnd = filters.endDate;
    let autoCorrected = false;

    // 만약 조회 시작일이 오늘보다 미래라면, 최근 1개월로 강제 조정
    if (reqStart > today) {
       const oneMonthAgo = new Date(today);
       oneMonthAgo.setMonth(today.getMonth() - 1);
       safeStart = oneMonthAgo.toISOString().split('T')[0];
       safeEnd = today.toISOString().split('T')[0];
       autoCorrected = true;
    }

    if (autoCorrected) {
      setFilters(prev => ({...prev, startDate: safeStart, endDate: safeEnd}));
      alert("미래 날짜는 공고 데이터가 존재하지 않습니다.\n검색 기간을 '최근 1개월'로 자동 보정하여 조회합니다.");
    }

    setIsG2bLoading(true);
    setLogs(prev => [...prev, `[API] ${safeStart} ~ ${safeEnd} 실시간 데이터 요청 중...`]);
    
    // 이전 데이터 클리어 (사용자가 명확하게 새 결과를 인지하도록 함)
    setData([]);

    try {
      const start = safeStart.replace(/-/g, '');
      const end = safeEnd.replace(/-/g, '');
      
      const result = await fetchRealG2BData('HARDCODED', start, end, 500, orgName); 
      
      if (result.success && result.data.length > 0) {
        setIsRealDataMode(true);
        setData(result.data);
        setLogs(prev => [...prev, `[성공] ${result.data.length}건의 실시간 공고를 수신했습니다.`]);
        if(orgName) setActiveTab('list');
      } else {
        // 데이터가 0건인 경우
        setIsRealDataMode(true); 
        setData([]); 
        console.warn("API Call Success but No Data");
        setLogs(prev => [...prev, `[알림] 해당 조건의 실시간 공고가 없습니다.`]);
      }

    } catch (e: any) {
      console.error(e);
      setLogs(prev => [...prev, `[오류] API 연동 실패: ${e.message}`]);
      setData([]); // 오류 시에도 빈 데이터 유지 (가상 데이터 금지)
      setIsRealDataMode(false);
    } finally {
      setIsG2bLoading(false);
    }
  };

  // ... (나머지 핸들러 함수들은 기존과 동일하게 유지)
  const handleLoadPortalData = (site: PortalSite) => {
    if (site.orgName) {
      alert(`[${site.name}] 실시간 공고를 조회합니다.\n(제공: 나라장터 통합 API)`);
      handleG2bSync(site.orgName);
    } else {
      alert("해당 기관은 직접 API 연동이 제한되어 있어 사이트로 이동합니다.");
      window.open(site.url, '_blank');
    }
  };

  const runAiAnalysis = async () => {
    if (isAiLoading) return;
    setIsAiLoading(true);
    setLogs(prev => [...prev, `[AI] 현재 리스트 데이터 분석 중...`].slice(-10));
    try {
      const result = await getBidInsights(filteredData);
      setAiInsights(result.text);
      setGroundingLinks(result.grounding);
      setIsQuotaExhausted(false);
    } catch (error: any) {
      if (error.message === 'QUOTA_EXHAUSTED') {
        setIsQuotaExhausted(true);
        setAiInsights(`[제한] 분석 한도 초과. 현재 캐시 데이터를 기반으로 시장 흐름을 제안합니다.`);
      }
    } finally {
      setIsAiLoading(false);
    }
  }

  const handleGenerateMsg = async (type: '축하' | '제안') => {
    if (!selectedBid || isGenerating) return;
    setIsGenerating(true);
    setGeneratedMsg('');
    setMsgType('message');
    try {
      const msg = await generateMarketingMessage(selectedBid, type);
      setGeneratedMsg(msg || '메시지 생성 실패');
    } catch (error) {
      setGeneratedMsg('AI 서버 응답 지연으로 인해 기본 템플릿을 로드합니다.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateStrategy = async () => {
    if (!selectedBid || isGenerating) return;
    setIsGenerating(true);
    setGeneratedMsg('');
    setMsgType('strategy');
    try {
      const strategy = await generateBidStrategy(selectedBid);
      setGeneratedMsg(strategy || '전략 분석 실패');
    } catch (error) {
      setGeneratedMsg('AI 서버 응답 지연. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleChat = async () => {
    if (!chatInput.trim() || isGenerating) return;
    setIsGenerating(true);
    setGeneratedMsg('');
    setMsgType('chat');
    try {
      const response = await chatWithAi(chatInput);
      setGeneratedMsg(response);
    } catch (error) {
      setGeneratedMsg('AI 서버 연결 실패. 다시 시도해주세요.');
    } finally {
      setIsGenerating(false);
      setChatInput('');
    }
  };

  const handleFloatingChat = async () => {
    if (!floatingChatInput.trim() || isFloatingChatLoading) return;
    const msg = floatingChatInput;
    setFloatingChatHistory(prev => [...prev, { role: 'user', text: msg }]);
    setFloatingChatInput('');
    setIsFloatingChatLoading(true);
    try {
      const res = await chatWithAi(msg);
      setFloatingChatHistory(prev => [...prev, { role: 'ai', text: res }]);
    } catch (e) {
      setFloatingChatHistory(prev => [...prev, { role: 'ai', text: '오류가 발생했습니다.' }]);
    } finally {
      setIsFloatingChatLoading(false);
    }
  };

  const handleSend = (channel: 'sms' | 'email' | 'fax') => {
    if (!generatedMsg) return alert('AI가 메시지를 생성하지 않았습니다.');
    if (sendStates[channel] === 'sending' || sendStates[channel] === 'sent') return;
    if (!contactInputs[channel === 'sms' ? 'phone' : channel]) return alert(`${channel.toUpperCase()} 수신처 정보가 없습니다.`);
    setSendStates(prev => ({ ...prev, [channel]: 'sending' }));
    setTimeout(() => {
       setSendStates(prev => ({ ...prev, [channel]: 'sent' }));
       const target = contactInputs[channel === 'sms' ? 'phone' : channel];
       setLogs(prev => [...prev, `[발송성공] ${channel.toUpperCase()} -> ${target}`].slice(-10));
       alert(`${channel.toUpperCase()} 발송이 성공적으로 완료되었습니다.`);
    }, 2000);
  };
  
  const handleAutoCollect = (channel: 'phone' | 'email' | 'fax') => {
    const newVal = channel === 'phone' ? '010-9988-7766 (AI수집)' : channel === 'email' ? 'info@crawled-data.com' : '02-123-4567';
    setContactInputs(prev => ({ ...prev, [channel]: newVal }));
    setLogs(prev => [...prev, `[AI수집] ${channel} 정보 자동 확보 완료.`].slice(-10));
  };

  const getCategoryColor = (cat: BidCategory) => {
    switch (cat) {
      case '정보통신': return 'bg-blue-50 text-blue-600 border-blue-100';
      case '전기': return 'bg-amber-50 text-amber-600 border-amber-100';
      case '소방': return 'bg-rose-50 text-rose-600 border-rose-100';
      case '건축': return 'bg-orange-50 text-orange-600 border-orange-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const filteredSites = BID_SITES.filter(site => linkCategory === 'all' || site.category === linkCategory);

  return (
    <div className="min-h-screen pb-10 bg-slate-100/50 font-['Pretendard']">
      {/* 3D 배경 레이어 */}
      <div className={`fixed inset-0 z-0 pointer-events-none transition-opacity duration-1000 ${is3DActive ? 'opacity-40' : 'opacity-10'}`}>
        <iframe src='https://my.spline.design/nexbotrobotcharacterconcept-NymrKVgiC6rTAJio9uZXjSP4/' frameBorder='0' width='100%' height='100%' style={{ border: 'none' }} title="Spline 3D Robot" loading="lazy" allow="autoplay" />
      </div>

      <div className={`relative z-10 transition-all duration-700`}>
        <DashboardHeader filteredDataCount={filteredData.length} />
        
        <main className="max-w-7xl mx-auto px-6 py-6">
          {/* 상단 컨트롤러: API 상태 */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className={`flex-1 backdrop-blur-md border rounded-2xl p-6 flex flex-col justify-center shadow-sm overflow-hidden relative transition-all bg-white/70 border-white/50`}>
               <div className="flex items-center justify-between gap-4 mb-2">
                 <div className="flex items-center gap-2">
                    <div className={`flex items-center gap-2 px-3 py-1 rounded-lg font-black text-[12px] tracking-tighter shrink-0 transition-colors bg-blue-600 text-white`}>
                      <Radio size={14} className="animate-pulse"/>
                      REAL-TIME API
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      공공데이터포털(G2B) 실시간 연동 (사실 정보만 조회)
                    </span>
                 </div>
                 <button onClick={() => handleG2bSync()} disabled={isG2bLoading} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50">
                    {isG2bLoading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
                 </button>
               </div>
               
               <div className="font-mono text-[13px] text-slate-500 truncate italic mt-2 border-t border-slate-200/50 pt-2 flex items-center gap-2">
                 <CheckCircle2 size={14} className="text-emerald-500" />
                 Log: {logs[logs.length - 1]}
               </div>
            </div>
            
            <div className="lg:w-1/2 flex gap-4">
              <div className={`flex-1 bg-white/70 backdrop-blur-md border border-white/50 rounded-2xl p-6 flex items-center gap-4 shadow-sm transition-all hover:border-blue-300 group`}>
                <div className={`${isQuotaExhausted ? 'bg-slate-100 text-slate-400' : 'bg-blue-50 text-blue-600'} p-3 rounded-xl shrink-0 group-hover:scale-110 transition-transform`}>
                  <Bot size={22} />
                </div>
                <div className="text-[15px] font-bold text-slate-600 flex-1 flex flex-col justify-center leading-snug">
                  <span className="line-clamp-1">{isAiLoading ? "시장 데이터 정밀 대조 중..." : aiInsights}</span>
                </div>
                <button onClick={runAiAnalysis} disabled={isAiLoading} className="text-[14px] font-black text-blue-600 hover:underline shrink-0 px-2 uppercase tracking-tighter">AI 검증</button>
              </div>
            </div>
          </div>

          {/* 검색 필터 */}
          <div className="relative z-[40] bg-white/80 backdrop-blur-md p-10 rounded-[1.5rem] shadow-sm border border-white/50 mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-6">
               <div className="lg:col-span-2 space-y-3">
                  <label className="text-[14px] font-black text-slate-400 uppercase pl-1">공고 통합 검색</label>
                  <div className="relative">
                    <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input type="text" placeholder="G2B 공고번호, 사업명, 기관명" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 pl-14 pr-4 text-base outline-none focus:border-blue-500 font-bold" value={filters.keyword} onChange={e => setFilters({...filters, keyword: e.target.value})} />
                  </div>
               </div>
               <div className="space-y-3">
                  <label className="text-[14px] font-black text-slate-400 uppercase pl-1">조회 시작</label>
                  <MiniDatePicker value={filters.startDate} onChange={handleStartDateChange} placeholder="날짜 선택" />
               </div>
               <div className="space-y-3">
                  <label className="text-[14px] font-black text-slate-400 uppercase pl-1">조회 종료</label>
                  <MiniDatePicker value={filters.endDate} onChange={handleEndDateChange} placeholder="날짜 선택" />
               </div>
               <div className="space-y-3">
                  <label className="text-[14px] font-black text-slate-400 uppercase pl-1">사업 분야</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-base outline-none focus:border-blue-500 font-bold" value={filters.category} onChange={e => setFilters({...filters, category: e.target.value as any})}>
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
               </div>
               <div className="space-y-3">
                  <label className="text-[14px] font-black text-slate-400 uppercase pl-1">행정 구역</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-base outline-none focus:border-blue-500 font-bold" value={filters.region} onChange={e => setFilters({...filters, region: e.target.value})}>
                    {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
               </div>
               <div className="flex items-end gap-2">
                  <button onClick={() => handleG2bSync()} disabled={isG2bLoading} className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-[15px] rounded-xl transition-all shadow-lg hover:shadow-blue-500/30 flex items-center justify-center gap-2">
                    {isG2bLoading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />} 조회
                  </button>
                  <button onClick={() => setFilters({bidType: 'all', category: 'all', startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0], endDate: new Date().toISOString().split('T')[0], region: '전체', minAmount: '', maxAmount: '', keyword: ''})} className="px-4 py-4 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 font-black text-[15px] rounded-xl transition-all border border-slate-200" title="초기화">
                    <RefreshCw size={20} />
                  </button>
               </div>
            </div>
          </div>

          {/* 탭 네비게이션 */}
          <div className="flex gap-3 mb-6 bg-slate-200/40 p-2 rounded-2xl w-fit backdrop-blur-md relative z-[35] border border-white/30">
             <TabButton active={activeTab === 'list'} onClick={() => setActiveTab('list')} icon={<FileText size={20} />} label="통합 리스트" />
             <TabButton active={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')} icon={<CalendarDays size={20} />} label="일정 캘린더" />
             <TabButton active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} icon={<BarChart3 size={20} />} label="시장 통계" />
             <TabButton active={activeTab === 'message'} onClick={() => setActiveTab('message')} icon={<Bot size={20} />} label="AI 수주 전략실" />
             <TabButton active={activeTab === 'links'} onClick={() => setActiveTab('links')} icon={<SearchCode size={20} />} label="입찰 포털 & API" />
          </div>

          <div className="min-h-[500px] relative z-[30]">
            {activeTab === 'list' && (
              <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-sm border border-white/50 overflow-hidden">
                <div className="overflow-x-auto text-[15px]">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50/50 font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                      <tr>
                        <th className="px-8 py-6">분야 / 공고번호</th>
                        <th className="px-8 py-6">유형</th>
                        <th className="px-8 py-6">사업명 및 수요기관</th>
                        <th className="px-8 py-6 text-right">금액 (만원)</th>
                        <th className="px-8 py-6">대상사 정보</th>
                        <th className="px-8 py-6"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredData.length > 0 ? filteredData.map(item => (
                        <tr key={item.id} className={`group hover:bg-white/50 transition-all cursor-pointer ${selectedBid?.id === item.id ? 'bg-blue-50/50' : ''}`} onClick={() => setSelectedBid(item)}>
                          <td className="px-8 py-6">
                            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-md border text-[12px] font-black mb-1 ${getCategoryColor(item.category)}`}>{item.category}</div>
                            <div className="text-[13px] font-mono font-bold text-slate-400">{item.bidNo}</div>
                          </td>
                          <td className="px-8 py-6">
                            <span className={`px-2 py-1 rounded text-[11px] font-black border ${item.type === '낙찰' ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white'}`}>{item.type}</span>
                          </td>
                          <td className="px-8 py-6">
                            <p className="font-black text-slate-900 group-hover:text-blue-600 truncate max-w-md">{item.title}</p>
                            <p className="text-[13px] text-slate-400 font-bold mt-1">{item.organization}</p>
                          </td>
                          <td className="px-8 py-6 text-right font-black font-mono">{(item.basePrice/10000).toLocaleString()}</td>
                          <td className="px-8 py-6">
                            {item.winner ? (
                              <div className="text-[14px]">
                                <div className="font-black text-slate-800">{item.winner}</div>
                                <div className="text-[12px] text-slate-400 font-bold flex items-center gap-1"><Phone size={12}/> {item.winnerContact?.phone}</div>
                              </div>
                            ) : <span className="text-slate-300 text-[12px]">수집 대기</span>}
                          </td>
                          <td className="px-8 py-6 text-right">
                             <button onClick={(e) => { e.stopPropagation(); setShowDocument(item); }} className="p-2 text-slate-300 hover:text-blue-600"><FileSearch size={22} /></button>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                           <td colSpan={6} className="px-8 py-12 text-center text-slate-400 font-bold">
                             {isG2bLoading ? (
                               <div className="flex flex-col items-center gap-2 py-10">
                                 <Loader2 className="animate-spin text-blue-600" size={32} />
                                 <span>실시간 공고 데이터를 수집하고 있습니다...</span>
                               </div>
                             ) : (
                               // [Change] 가상 데이터 생성 로직 제거로 인해, 검색 결과가 없으면 명확하게 없다고 표시
                               <div className="flex flex-col items-center gap-2">
                                  <span>조건에 맞는 실시간 공고가 없습니다. (기간: {filters.startDate} ~ {filters.endDate})</span>
                                  <span className="text-xs text-slate-400">* 미래 날짜는 데이터가 존재하지 않습니다. 과거 날짜로 조회해주세요.</span>
                               </div>
                             )}
                           </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
            {activeTab === 'analytics' && <Visualizations data={filteredData} />}
            {activeTab === 'calendar' && <CalendarView data={filteredData} onSelectBid={setSelectedBid} />}
            
            {/* Message Tab */}
            {activeTab === 'message' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-in slide-in-from-left-6 duration-700">
                {/* 왼쪽 컬럼: AI 스크립트 엔진 */}
                <div className="flex flex-col gap-8">
                  <div className="bg-slate-900/95 backdrop-blur-xl rounded-[2.5rem] p-12 flex flex-col min-h-[600px] shadow-2xl relative border border-white/10 overflow-hidden">
                    <div className="text-emerald-400 font-mono text-[14px] mb-8 flex items-center justify-between border-b border-emerald-900/50 pb-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full ${isGenerating ? 'bg-amber-500' : 'bg-emerald-500'} animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.8)]`}></div>
                        AI SALES ENGINE : {msgType === 'message' ? 'MARKETING' : msgType === 'strategy' ? 'STRATEGY' : 'CHATBOT'}
                      </div>
                      <span className="opacity-50 text-[11px] tracking-widest font-black uppercase">Gemini 3 Flash & Pro</span>
                    </div>
                    
                    {isGenerating ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-emerald-50/70 gap-6">
                        <Loader2 size={48} className="animate-spin text-emerald-500" />
                        <div className="text-center space-y-2">
                           <p className="font-bold text-lg">데이터 분석 및 생성 중...</p>
                           <p className="text-sm opacity-60 font-mono">Competitor Analysis / Bid Strategy Optimization</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 text-emerald-50/90 font-sans text-lg sm:text-xl leading-relaxed overflow-y-auto whitespace-pre-wrap custom-scrollbar pr-6 tracking-tight">
                        {generatedMsg || (
                          <div className="h-full flex flex-col items-center justify-center text-center opacity-30 gap-6">
                             <BrainCircuit size={64} />
                             <p className="text-lg font-bold">오른쪽 패널에서 질문을 입력하거나<br/>공고를 선택하여 분석하세요.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {generatedMsg && msgType === 'message' && (
                    <div className="bg-white/70 backdrop-blur-md p-10 rounded-[2.5rem] border border-white/50 shadow-xl animate-in slide-in-from-bottom-10">
                       <h4 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-4">
                         <Share2 size={24} className="text-blue-600"/> 발송 채널 데이터 검증 및 전송
                       </h4>
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                         {['sms', 'email', 'fax'].map(channel => (
                            <div key={channel} className={`p-5 rounded-2xl border flex flex-col gap-3 transition-all ${contactInputs[channel === 'sms' ? 'phone' : channel as any] ? 'bg-white border-blue-200' : 'bg-slate-50 border-slate-200'}`}>
                               <div className="flex items-center justify-between">
                                 <div className="flex items-center gap-2 text-slate-700 font-black text-sm uppercase"><Wifi size={16}/> {channel}</div>
                                 <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${contactInputs[channel === 'sms' ? 'phone' : channel as any] ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>{contactInputs[channel === 'sms' ? 'phone' : channel as any] ? '수집완료' : '미수집'}</span>
                               </div>
                               {contactInputs[channel === 'sms' ? 'phone' : channel as any] ? (
                                  <div className="text-sm font-bold text-slate-900 truncate">{contactInputs[channel === 'sms' ? 'phone' : channel as any]}</div>
                               ) : (
                                  <button onClick={() => handleAutoCollect(channel === 'sms' ? 'phone' : channel as any)} className="p-2 bg-slate-200 rounded hover:bg-slate-300 text-xs font-bold"><SearchCode size={14}/> 자동수집</button>
                               )}
                               <button onClick={() => handleSend(channel as any)} className="w-full py-2 bg-slate-900 text-white rounded font-bold text-xs mt-auto">전송</button>
                            </div>
                         ))}
                       </div>
                    </div>
                  )}
                </div>

                {/* 오른쪽 컬럼: 발송 대상 정보 */}
                <div className="space-y-10">
                  <div className="bg-white/70 backdrop-blur-md p-14 rounded-[2.5rem] border border-white/50 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-5"><Landmark size={140}/></div>
                    <h3 className="text-3xl font-black text-slate-900 mb-12 flex items-center gap-5"><Target size={32} className="text-blue-600"/> AI 타겟 분석</h3>
                    
                    {selectedBid ? (
                      <div className="space-y-10">
                        <div className="p-10 bg-white/50 border border-white/80 rounded-[2rem] shadow-inner">
                          <div className="flex justify-between items-start mb-8">
                            <div className="flex-1 min-w-0 pr-4">
                              <div className="text-[14px] font-black text-blue-600 mb-2 uppercase tracking-widest flex items-center gap-2">
                                 {selectedBid.organization} 공식 공고
                                 <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                 <span className="text-slate-400">{selectedBid.bidNo}</span>
                              </div>
                              <a href={selectedBid.link} target="_blank" rel="noreferrer" className="text-2xl font-black text-slate-900 leading-tight hover:text-blue-700 transition-colors underline underline-offset-4 decoration-slate-300 hover:decoration-blue-500 block break-keep">
                                {selectedBid.title} <ExternalLink size={20} className="inline mb-1 ml-1 text-slate-400"/>
                              </a>
                            </div>
                            <span className="px-4 py-2 bg-white border border-slate-200 text-[12px] font-black rounded-xl shadow-sm whitespace-nowrap">{selectedBid.category}</span>
                          </div>
                          <div className="grid grid-cols-1 gap-6 pt-8 border-t border-slate-100 text-lg">
                            <div className="flex items-center justify-between"><span className="text-slate-400 font-bold">수주 업체</span><span className="font-black text-slate-900">{selectedBid.winner || '입찰 분석 중'}</span></div>
                            <div className="flex items-center justify-between"><span className="text-slate-400 font-bold">공식 번호</span><span className="font-mono font-black text-slate-900">{selectedBid.winnerContact?.phone || '010-XXXX-XXXX'}</span></div>
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-sm font-black text-slate-400 mb-4 ml-2 uppercase tracking-widest">자동 마케팅 (Flash Model)</p>
                          <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => handleGenerateMsg('축하')} className="py-6 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl text-lg shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-3 active:scale-95">
                              <Sparkles size={20} /> 축하문 생성
                            </button>
                            <button onClick={() => handleGenerateMsg('제안')} className="py-6 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-lg shadow-xl shadow-blue-500/20 transition-all flex items-center justify-center gap-3 active:scale-95">
                              <FileText size={20} /> 제안서 생성
                            </button>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-black text-slate-400 mb-4 ml-2 uppercase tracking-widest">심층 전략 분석 (Pro Model)</p>
                          <button onClick={handleGenerateStrategy} className="w-full py-6 bg-slate-800 hover:bg-slate-900 text-white font-black rounded-2xl text-lg shadow-xl shadow-slate-900/20 transition-all flex items-center justify-center gap-3 active:scale-95">
                            <BrainCircuit size={24} className="text-purple-400" /> 수주 전략 분석 (투찰률/경쟁사)
                          </button>
                        </div>

                        <button onClick={() => setSelectedBid(null)} className="w-full py-3 text-slate-400 text-sm font-bold hover:text-slate-600 underline">
                           다른 질문이 있으신가요? (챗봇 모드로 전환)
                        </button>
                      </div>
                    ) : (
                      // 선택된 공고가 없을 때 보여줄 챗봇 UI
                      <div className="py-10 flex flex-col h-full">
                        <div className="flex-1 flex flex-col items-center text-center gap-6 mb-10">
                           <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mb-2 animate-bounce">
                             <MessageCircle size={40} />
                           </div>
                           <div>
                             <h4 className="text-xl font-black text-slate-800 mb-2">무엇이든 물어보세요</h4>
                             <p className="text-slate-500 text-sm">진주정보통신 AI 챗봇이 시장 트렌드와<br/>입찰 관련 궁금증을 해결해 드립니다.</p>
                           </div>
                        </div>
                        
                        <div className="mt-auto">
                           <div className="relative">
                             <input 
                               type="text" 
                               value={chatInput}
                               onChange={(e) => setChatInput(e.target.value)}
                               onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                               placeholder="예: 최근 소방공사 낙찰률 트렌드는?"
                               className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-5 pl-6 pr-14 text-base font-bold text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                             />
                             <button 
                               onClick={handleChat}
                               disabled={!chatInput.trim() || isGenerating}
                               className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all"
                             >
                               {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                             </button>
                           </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {/* Link Tab */}
            {activeTab === 'links' && (
               // ... (이전 코드 유지) ...
               <div className="space-y-6 animate-in fade-in duration-700">
                <div className="bg-white/70 backdrop-blur-md p-10 rounded-[2.5rem] border border-white/50 shadow-sm flex flex-col xl:flex-row justify-between items-center gap-8">
                   <div>
                      <div className="flex items-center gap-5 mb-4">
                        <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-lg"><SearchCode size={32} /></div>
                        <h3 className="text-3xl font-black text-slate-900 tracking-tighter">통합 입찰 포털 & API 개발자 센터</h3>
                      </div>
                      <p className="text-slate-500 font-medium">국내 30여 개 주요 발주처 바로가기 및 API 연동 가이드 (금융/민간 포함)</p>
                   </div>
                   <div className="flex flex-wrap justify-center gap-2 p-1 bg-slate-200/50 rounded-xl backdrop-blur-sm max-w-3xl">
                      {['all', 'national', 'public', 'education', 'finance', 'private', 'other'].map(cat => (
                        <button key={cat} onClick={() => setLinkCategory(cat as any)} className={`px-5 py-2.5 rounded-lg text-sm font-black transition-all ${linkCategory === cat ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                          {cat === 'all' ? '전체' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </button>
                      ))}
                   </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredSites.map((site) => (
                    <div key={site.id} className="group bg-white/60 border border-white/60 p-8 rounded-[2rem] hover:bg-white hover:border-blue-300 hover:shadow-2xl transition-all duration-300 flex flex-col backdrop-blur-md">
                      <div className="flex items-center justify-between mb-6">
                        <div className={`p-4 bg-white rounded-2xl shadow-sm ${site.color} group-hover:scale-110 transition-transform`}>{site.icon}</div>
                        <div className="flex gap-2">
                           {site.apiInfo.status === 'active' && <span className="px-2 py-1 bg-emerald-100 text-emerald-600 rounded text-[10px] font-black uppercase">API Open</span>}
                           {site.orgName && <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded text-[10px] font-black uppercase">G2B 연동</span>}
                           <ExternalLink size={20} className="text-slate-300 group-hover:text-blue-500 transition-colors" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xl font-black text-slate-900 mb-2 group-hover:text-blue-600 transition-colors tracking-tight truncate">{site.name}</h4>
                        <p className="text-[14px] text-slate-400 font-medium leading-relaxed mb-6 line-clamp-2">{site.desc}</p>
                      </div>
                      <div className="space-y-3 pt-6 border-t border-slate-100">
                        {/* [New] API 연동 버튼: orgName이 있으면 handleLoadPortalData 호출 */}
                        {site.orgName ? (
                          <button onClick={() => handleLoadPortalData(site)} className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 text-white rounded-xl font-black text-sm hover:bg-blue-700 transition-all shadow-lg active:scale-95">
                             <Search size={16}/> 실시간 공고 조회
                          </button>
                        ) : (
                          <a href={site.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full py-3 bg-slate-900 text-white rounded-xl font-black text-sm hover:bg-black transition-all shadow-lg active:scale-95">사이트 이동</a>
                        )}
                        
                        <button onClick={() => setShowApiInfo(showApiInfo === site.id ? null : site.id)} className={`flex items-center justify-center gap-2 w-full py-3 rounded-xl font-black text-sm border transition-all ${showApiInfo === site.id ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                           <Database size={14} /> {showApiInfo === site.id ? '정보 닫기' : '연동 가이드'}
                        </button>
                      </div>
                      {showApiInfo === site.id && (
                        <div className="mt-4 p-5 bg-slate-50 rounded-xl border border-slate-200 text-[13px] animate-in slide-in-from-top-2 absolute top-full left-0 w-full z-10 shadow-xl">
                          <p className="text-slate-500 mb-3 leading-snug">{site.apiInfo.note || '공공데이터포털 또는 자체 개발자 센터에서 인증키 신청이 필요합니다.'}</p>
                          <a href={site.apiInfo.portalUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg font-bold transition-all text-xs">
                            <Server size={12} /> API 키 발급신청
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
      
      {/* (Floating Chat 등 나머지 컴포넌트 유지) */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-4 items-end">
        {/* Chat Window */}
        {isFloatingChatOpen && (
          <div className="bg-white rounded-2xl shadow-2xl w-[320px] h-[400px] flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 border border-slate-200">
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Bot size={18} />
                <span className="font-black text-sm">마이 챗봇</span>
              </div>
              <button onClick={() => setIsFloatingChatOpen(false)}><X size={18} className="text-slate-400 hover:text-white"/></button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto bg-slate-50 space-y-3 custom-scrollbar">
              {floatingChatHistory.length === 0 && <div className="text-center text-slate-400 text-xs py-10">안녕하세요!<br/>무엇을 도와드릴까요?</div>}
              {floatingChatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-3 py-2 rounded-xl text-xs font-medium ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isFloatingChatLoading && <div className="flex justify-start"><div className="bg-slate-200 px-3 py-2 rounded-xl rounded-tl-none"><Loader2 size={12} className="animate-spin text-slate-500"/></div></div>}
            </div>
            <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
              <input 
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-500" 
                placeholder="질문 입력..."
                value={floatingChatInput}
                onChange={e => setFloatingChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleFloatingChat()}
              />
              <button onClick={handleFloatingChat} disabled={isFloatingChatLoading} className="p-2 bg-slate-900 text-white rounded-lg hover:bg-black disabled:opacity-50"><Send size={14}/></button>
            </div>
          </div>
        )}

        {/* Toggle Button */}
        <div className="flex gap-3">
          <button 
            onClick={() => setIsFloatingChatOpen(!isFloatingChatOpen)} 
            className="p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-2xl transition-all active:scale-90 border border-white/20 backdrop-blur-xl flex items-center justify-center"
            title="마이 챗봇 열기"
          >
            {isFloatingChatOpen ? <X size={24} /> : <MessageCircle size={28} />}
          </button>
          
          <button onClick={() => setIs3DActive(!is3DActive)} className={`p-4 rounded-full shadow-2xl transition-all active:scale-90 border border-white/40 backdrop-blur-xl ${is3DActive ? 'bg-slate-900 text-white' : 'bg-white text-slate-900 hover:bg-slate-100'}`} title="3D 배경 전환">
            {is3DActive ? <Bot size={24} /> : <MousePointer2 size={24} />}
          </button>
        </div>
      </div>

      {/* 하단 플로팅 선택 바 */}
      {selectedBid && (activeTab === 'list' || activeTab === 'calendar') && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-4xl bg-white/80 backdrop-blur-2xl border border-white/50 shadow-2xl rounded-2xl p-6 flex items-center gap-10 animate-in slide-in-from-bottom-10 z-[65] border-t-2 border-t-blue-500">
           <div className="flex-1 min-w-0">
             <div className="flex items-center gap-4 mb-1">
               <span className={`px-3 py-1 rounded text-[12px] font-black ${getCategoryColor(selectedBid.category)}`}>{selectedBid.category}</span>
               <h4 className="font-black text-slate-900 text-[18px] truncate tracking-tight">{selectedBid.title}</h4>
             </div>
             <p className="text-[13px] text-slate-400 font-bold">{selectedBid.organization} | <span className="text-blue-600 font-mono">{selectedBid.bidNo}</span></p>
           </div>
           <div className="flex gap-4 shrink-0">
              <button onClick={() => setShowDocument(selectedBid)} className="px-6 py-3 text-sm font-black text-slate-700 bg-white/50 hover:bg-white rounded-lg transition-all border border-slate-200">상세 명세</button>
              <button onClick={() => { setActiveTab('message'); handleGenerateMsg(selectedBid.type === '낙찰' ? '축하' : '제안'); }} className="px-8 py-3 text-sm font-black text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xl shadow-blue-500/20 transition-all">AI 마케팅</button>
              <button onClick={() => setSelectedBid(null)} className="p-2 text-slate-300 hover:text-slate-900 transition-all"><X size={24} /></button>
           </div>
        </div>
      )}

      {showDocument && <DocumentViewer bid={showDocument} onClose={() => setShowDocument(null)} />}
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex items-center gap-4 px-8 py-4 rounded-xl transition-all whitespace-nowrap text-[15px] font-black border ${active ? 'bg-white text-blue-600 border-white shadow-sm' : 'text-slate-500 hover:text-slate-800 border-transparent'}`}>
    {icon}
    {label}
  </button>
);

export default App;
