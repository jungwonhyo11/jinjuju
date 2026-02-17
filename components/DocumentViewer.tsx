
import React, { useState } from 'react';
import { BidItem } from '../types';
import { 
  X, Download, Printer, FileText, Settings, ShieldCheck, 
  Cpu, Calendar, Phone, Mail, TrendingUp, Users, AlertCircle,
  Share2, Bookmark, Cloud, ChevronRight, PlayCircle, ThumbsUp, MessageSquare
} from 'lucide-react';

interface Props {
  bid: BidItem;
  onClose: () => void;
}

const DocumentViewer: React.FC<Props> = ({ bid, onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'analysis'>('overview');
  const [isBackupLoading, setIsBackupLoading] = useState(false);

  const estimatedPrice = Math.round(bid.basePrice * 0.9);

  // 시뮬레이션: Firebase 백업
  const handleBackup = () => {
    setIsBackupLoading(true);
    setTimeout(() => {
      setIsBackupLoading(false);
      alert(`[JINJU Cloud] 프로젝트(ID: JINJU)에 '${bid.title}' 공고 데이터가 안전하게 백업되었습니다.`);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-0 md:p-6 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-7xl h-full md:h-[95vh] md:rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden relative">
        
        {/* Modern Header with Gradient/Image Background */}
        <div className="relative h-48 md:h-64 shrink-0 overflow-hidden bg-slate-900">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900 to-slate-900 opacity-90 z-10"></div>
          {/* Abstract 3D shape or pattern */}
          <div className="absolute -right-20 -top-40 w-96 h-96 bg-blue-500 rounded-full blur-[100px] opacity-40 z-0"></div>
          <div className="absolute left-10 bottom-10 w-64 h-64 bg-emerald-500 rounded-full blur-[80px] opacity-20 z-0"></div>
          
          <div className="absolute inset-0 z-20 p-8 md:p-12 flex flex-col justify-end">
            <div className="flex justify-between items-end">
              <div className="space-y-4 max-w-4xl">
                <div className="flex items-center gap-3">
                   <span className="px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white text-xs font-black uppercase tracking-widest">{bid.category}</span>
                   <span className="px-3 py-1 bg-blue-500/80 backdrop-blur-md rounded-full text-white text-xs font-black uppercase tracking-widest">D-{Math.floor((new Date(bid.closeDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) + 1}</span>
                </div>
                <h1 className="text-2xl md:text-4xl font-black text-white leading-tight drop-shadow-lg line-clamp-2">
                  {bid.title}
                </h1>
                <div className="flex items-center gap-6 text-slate-300 text-sm font-medium">
                  <span className="flex items-center gap-2"><Calendar size={16}/> {bid.openDate} 게시</span>
                  <span className="flex items-center gap-2"><Users size={16}/> {bid.organization}</span>
                  <span className="flex items-center gap-2"><TrendingUp size={16}/> 조회수 1,240</span>
                </div>
              </div>

              <div className="hidden md:flex gap-3">
                 <button onClick={handleBackup} className="flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 rounded-xl text-white font-bold transition-all active:scale-95">
                    {isBackupLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Cloud size={18} />}
                    <span>JINJU Cloud 백업</span>
                 </button>
                 <button onClick={onClose} className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 rounded-xl text-white transition-all">
                    <X size={24} />
                 </button>
              </div>
            </div>
          </div>
          
          {/* Mobile Close Button */}
          <button onClick={onClose} className="md:hidden absolute top-4 right-4 p-2 bg-black/30 rounded-full text-white z-50">
            <X size={24} />
          </button>
        </div>

        {/* Content Layout */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Navigation */}
          <div className="w-64 bg-slate-50 border-r border-slate-200 hidden md:flex flex-col p-6 gap-2 shrink-0">
             <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 pl-2">Report Sections</div>
             <NavButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={<FileText size={18}/>} label="핵심 요약 리포트" />
             <NavButton active={activeTab === 'specs'} onClick={() => setActiveTab('specs')} icon={<Settings size={18}/>} label="기술 규격 및 시방" />
             <NavButton active={activeTab === 'analysis'} onClick={() => setActiveTab('analysis')} icon={<TrendingUp size={18}/>} label="AI 경쟁 분석" />
             
             <div className="mt-auto">
               <div className="bg-blue-600 rounded-2xl p-5 text-white shadow-lg shadow-blue-600/30">
                 <p className="text-sm font-bold mb-2 opacity-90">전문가 컨설팅 필요?</p>
                 <p className="text-xs opacity-70 mb-4 leading-relaxed">진주정보통신의 입찰 전문가가 1:1로 분석해 드립니다.</p>
                 <button className="w-full py-2 bg-white text-blue-600 rounded-lg text-xs font-black hover:bg-blue-50 transition-colors">상담 신청하기</button>
               </div>
             </div>
          </div>

          {/* Main Scroll Area */}
          <div className="flex-1 overflow-y-auto custom-scrollbar bg-white p-6 md:p-10">
             <div className="max-w-4xl mx-auto space-y-12">
               
               {activeTab === 'overview' && (
                 <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500">
                    {/* YouTube Style Summary Card */}
                    <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 group cursor-pointer hover:shadow-2xl transition-all">
                       <div className="h-48 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                          {/* Simulated Thumbnail */}
                          <div className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-300"></div>
                          <div className="relative z-10 flex flex-col items-center gap-3">
                             <PlayCircle size={64} className="text-white drop-shadow-xl group-hover:scale-110 transition-transform duration-300" fill="rgba(0,0,0,0.3)"/>
                             <span className="text-white font-black text-lg drop-shadow-md">3분 AI 브리핑 재생</span>
                          </div>
                          <div className="absolute bottom-4 right-4 bg-black/70 text-white text-xs font-bold px-2 py-1 rounded">03:24</div>
                       </div>
                       <div className="p-6">
                          <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">[핵심요약] {bid.title} - 낙찰 확률 높이는 3가지 포인트</h3>
                          <p className="text-slate-500 text-sm leading-relaxed mb-4">
                            이번 공고는 {bid.region} 지역 제한 경쟁으로, {bid.category} 면허 보유가 필수입니다. 
                            특히 {bid.basePrice > 1000000000 ? '10억 이상 대형 사업으로 실적 평가가 중요하며' : '중소규모 사업으로 가격 경쟁력이 핵심이며'}, 
                            주요 과업인 '{bid.projectScope}'에 대한 기술 제안서 작성이 승패를 좌우할 것입니다.
                          </p>
                          <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                             <span className="flex items-center gap-1"><ThumbsUp size={14}/> 42</span>
                             <span className="flex items-center gap-1"><MessageSquare size={14}/> 5</span>
                             <span>방금 전 업데이트</span>
                          </div>
                       </div>
                    </div>

                    {/* Key Metrics Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                       <MetricBox label="기초금액" value={`${(bid.basePrice / 100000000).toFixed(2)}억`} desc="VAT 포함" />
                       <MetricBox label="추정가격" value={`${(estimatedPrice / 100000000).toFixed(2)}억`} desc="VAT 별도" />
                       <MetricBox label="공사기간" value="120일" desc="착공일 기준" />
                       <MetricBox label="지역제한" value={bid.region} desc="본점 소재지" highlight />
                    </div>

                    {/* Rich Text Content */}
                    <div className="prose prose-slate max-w-none">
                       <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                         <span className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center text-sm">1</span>
                         상세 공고 내용
                       </h3>
                       <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-slate-700 leading-8">
                         <p className="mb-6"><strong className="text-slate-900">1. 입찰 개요:</strong> 본 건은 <span className="text-blue-600 font-bold">{bid.organization}</span>에서 발주하는 시설 공사로, 총 예산 <span className="text-slate-900 font-bold font-mono">{bid.basePrice.toLocaleString()}원</span> 규모의 사업입니다.</p>
                         <p className="mb-6"><strong className="text-slate-900">2. 참가 자격:</strong> 「{bid.category}공사업법」에 의한 면허를 소지하고, 주된 영업소의 소재지가 <span className="bg-yellow-100 px-1 font-bold">{bid.region}</span> 내에 있는 업체여야 합니다.</p>
                         <p><strong className="text-slate-900">3. 낙찰자 결정:</strong> 적격심사 낙찰하한율(87.745%) 이상 최저가 투찰자 순으로 심사하여 결정합니다.</p>
                       </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                       <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all shadow-sm">
                         <Printer size={18}/> 인쇄
                       </button>
                       <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">
                         <Download size={18}/> 공고문 다운로드
                       </button>
                    </div>
                 </div>
               )}

               {activeTab === 'specs' && (
                 <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-3xl font-black text-slate-900">기술 규격 및 과업 지시서</h2>
                    <p className="text-slate-500 text-lg">발주처에서 요구하는 핵심 기술 사항과 필수 자재 리스트입니다.</p>
                    
                    <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
                       <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                         <Cpu size={20} className="text-purple-600"/>
                         주요 과업 범위
                       </h3>
                       <ul className="space-y-4">
                         {bid.specDetails?.map((spec, i) => (
                           <li key={i} className="flex items-start gap-4 p-4 bg-slate-50 rounded-xl hover:bg-purple-50 transition-colors">
                             <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">{i+1}</span>
                             <span className="text-slate-700 font-medium">{spec}</span>
                           </li>
                         ))}
                       </ul>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="bg-slate-900 text-white p-8 rounded-3xl relative overflow-hidden">
                          <div className="absolute -right-10 -bottom-10 opacity-10"><Settings size={200}/></div>
                          <h3 className="text-lg font-bold mb-6 relative z-10">필수 투입 장비</h3>
                          <div className="flex flex-wrap gap-2 relative z-10">
                             {bid.equipmentList?.map((eq, i) => (
                               <span key={i} className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-sm font-bold">{eq}</span>
                             ))}
                             {(!bid.equipmentList || bid.equipmentList.length === 0) && <span className="text-slate-400">별도 지정 장비 없음</span>}
                          </div>
                       </div>
                       
                       <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-8 rounded-3xl relative overflow-hidden flex flex-col justify-center items-center text-center">
                          <h3 className="text-xl font-bold mb-2">시방서 원본 보기</h3>
                          <p className="text-blue-100 text-sm mb-6">PDF 뷰어로 상세 도면을 확인하세요</p>
                          <button className="px-6 py-3 bg-white text-blue-600 font-black rounded-xl hover:scale-105 transition-transform shadow-xl">
                             문서 열기
                          </button>
                       </div>
                    </div>
                 </div>
               )}

               {activeTab === 'analysis' && (
                 <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-8">
                       <h2 className="text-2xl font-black text-emerald-800 mb-4 flex items-center gap-3">
                         <TrendingUp size={28}/> AI 낙찰 분석
                       </h2>
                       <p className="text-emerald-700 font-medium leading-relaxed">
                         최근 {bid.region} 지역 {bid.category} 공사의 평균 낙찰 하한율은 <span className="font-black text-emerald-900">87.745%</span> 입니다.
                         경쟁사들의 투찰 성향을 분석한 결과, 이번 건은 <span className="font-black text-emerald-900">87.752% ~ 87.768%</span> 구간에서 낙찰될 확률이 높습니다.
                       </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
                       <h3 className="text-lg font-bold text-slate-900 mb-6">예상 경쟁사</h3>
                       <div className="space-y-4">
                          {[1, 2, 3].map((_, i) => (
                             <div key={i} className="flex items-center justify-between p-4 border border-slate-100 rounded-2xl">
                                <div className="flex items-center gap-4">
                                   <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-black text-slate-400">{String.fromCharCode(65+i)}</div>
                                   <div>
                                      <p className="font-bold text-slate-900">경쟁사 {String.fromCharCode(65+i)}</p>
                                      <p className="text-xs text-slate-400">최근 3개월 수주 2건</p>
                                   </div>
                                </div>
                                <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold">강력 경쟁</span>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>
               )}
               
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick} 
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${active ? 'bg-white shadow-sm text-blue-600 ring-1 ring-slate-200' : 'text-slate-500 hover:bg-white/50 hover:text-slate-700'}`}
  >
    {icon}
    {label}
    {active && <ChevronRight size={16} className="ml-auto opacity-50"/>}
  </button>
);

const MetricBox: React.FC<{ label: string; value: string; desc: string; highlight?: boolean }> = ({ label, value, desc, highlight }) => (
  <div className={`p-5 rounded-2xl border ${highlight ? 'bg-blue-50 border-blue-100' : 'bg-slate-50 border-slate-100'}`}>
    <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">{label}</p>
    <p className={`text-xl font-black mb-1 ${highlight ? 'text-blue-600' : 'text-slate-900'}`}>{value}</p>
    <p className="text-[10px] text-slate-400 font-medium">{desc}</p>
  </div>
);

export default DocumentViewer;
