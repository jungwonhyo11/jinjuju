
import React, { useState, useMemo, useEffect } from 'react';
import { BidItem, BidCategory } from '../types';
import { 
  ChevronLeft, ChevronRight, Zap, Flame, Cpu, Clock, CheckCircle, 
  Star, TrendingUp, AlertCircle, Calendar as CalendarIcon, Building2, MapPin,
  MessageCircle, Send, Loader2, User, Bot, MoreHorizontal, Bell, ArrowRightCircle
} from 'lucide-react';
import { chatWithAi } from '../services/geminiService';

interface Props {
  data: BidItem[];
  onSelectBid: (bid: BidItem) => void;
}

const CalendarView: React.FC<Props> = ({ data, onSelectBid }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  
  // Quick Chat State
  const [chatInput, setChatInput] = useState('');
  const [chatResponse, setChatResponse] = useState('');
  const [isChatting, setIsChatting] = useState(false);

  useEffect(() => {
    if (data.length > 0) {
      const firstDate = new Date(data[0].openDate);
      if (!isNaN(firstDate.getTime())) {
        setCurrentDate(firstDate);
        setSelectedDate(firstDate);
      }
    }
  }, [data]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  
  const days = useMemo(() => {
    const d = [];
    for (let i = 0; i < firstDayOfMonth; i++) d.push(null);
    for (let i = 1; i <= daysInMonth; i++) d.push(new Date(year, month, i));
    while (d.length < 42) d.push(null);
    return d;
  }, [year, month]);

  const getFmtDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  
  const getEvents = (date: Date) => {
    const dateStr = getFmtDate(date);
    return data.filter(item => item.openDate === dateStr || item.closeDate === dateStr).map(item => ({
      ...item,
      isStart: item.openDate === dateStr,
      isEnd: item.closeDate === dateStr
    }));
  };

  const handleQuickChat = async () => {
    if (!chatInput.trim() || isChatting) return;
    setIsChatting(true);
    try {
      const res = await chatWithAi(chatInput);
      setChatResponse(res);
    } catch (e) {
      setChatResponse("오류가 발생했습니다.");
    } finally {
      setIsChatting(false);
      setChatInput('');
    }
  };

  const getCategoryColor = (cat: BidCategory) => {
    switch (cat) {
      case '정보통신': return 'bg-blue-100 text-blue-700';
      case '전기': return 'bg-amber-100 text-amber-700';
      case '소방': return 'bg-rose-100 text-rose-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getEventBadgeStyle = (isStart: boolean, category: string) => {
    if (isStart) {
      switch(category) {
        case '정보통신': return 'bg-blue-600 text-white';
        case '전기': return 'bg-amber-500 text-white';
        case '소방': return 'bg-rose-500 text-white';
        default: return 'bg-slate-600 text-white';
      }
    } else {
      return 'bg-slate-200 text-slate-500 line-through decoration-slate-400';
    }
  };

  return (
    <div className="flex flex-col xl:flex-row gap-6 font-['Pretendard'] h-full">
      {/* 왼쪽: 메인 캘린더 */}
      <div className="flex-1 bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden flex flex-col">
        {/* 캘린더 헤더 */}
        <div className="p-6 md:p-8 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-white relative z-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 flex items-center gap-3">
              <span className="bg-blue-100 p-2 rounded-xl text-blue-600"><CalendarIcon size={24} /></span>
              {year}년 {month + 1}월
            </h2>
            <p className="text-slate-500 font-medium mt-1 pl-1 text-sm">입찰 공고 게시일 및 마감일 일정 관리</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
            <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-600 transition-all"><ChevronLeft size={20} /></button>
            <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-xs font-black text-slate-700 hover:bg-white hover:shadow-sm rounded-lg transition-all">오늘</button>
            <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-600 transition-all"><ChevronRight size={20} /></button>
          </div>
        </div>

        {/* 요일 헤더 */}
        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/50">
          {['일', '월', '화', '수', '목', '금', '토'].map((day, idx) => (
            <div key={day} className={`py-3 text-center text-[12px] font-black tracking-widest ${idx === 0 ? 'text-rose-500' : idx === 6 ? 'text-blue-500' : 'text-slate-500'}`}>{day}</div>
          ))}
        </div>

        {/* 날짜 그리드 (높이 확보 및 스크롤) */}
        <div className="grid grid-cols-7 auto-rows-[120px] md:auto-rows-[150px] bg-slate-200 gap-[1px] border-b border-slate-200">
          {days.map((date, idx) => {
            if (!date) return <div key={`empty-${idx}`} className="bg-white/50" />;
            const events = getEvents(date);
            const isToday = getFmtDate(new Date()) === getFmtDate(date);
            const isSelected = selectedDate && getFmtDate(selectedDate) === getFmtDate(date);
            
            return (
              <div 
                key={idx} 
                onClick={() => setSelectedDate(date)}
                className={`bg-white p-1.5 relative hover:bg-blue-50/30 transition-all cursor-pointer group flex flex-col gap-1 ${isSelected ? 'bg-blue-50 ring-inset ring-2 ring-blue-500' : ''}`}
              >
                {/* 날짜 숫자 */}
                <div className="flex justify-between items-start">
                  <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${isToday ? 'bg-blue-600 text-white' : isSelected ? 'bg-slate-900 text-white' : 'text-slate-700'}`}>
                    {date.getDate()}
                  </span>
                  {events.length > 0 && <span className="text-[9px] font-black text-slate-400 bg-slate-100 px-1 rounded">{events.length}건</span>}
                </div>

                {/* 이벤트 칩 (가독성 개선) */}
                <div className="flex-1 flex flex-col gap-1 overflow-hidden mt-1">
                  {events.slice(0, 3).map((ev, i) => (
                    <div 
                      key={i} 
                      className={`text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1 truncate font-bold shadow-sm ${getEventBadgeStyle(ev.isStart, ev.category)}`}
                      title={ev.title}
                    >
                       <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${ev.isStart ? 'bg-white' : 'bg-slate-400'}`}></div>
                       <span className="truncate">{ev.category.substring(0,2)} {ev.title}</span>
                    </div>
                  ))}
                  {events.length > 3 && (
                    <div className="mt-auto text-[9px] text-center text-slate-400 font-bold bg-slate-50 rounded py-0.5">
                      + {events.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 오른쪽: 상세 정보 패널 (카드형 디자인) */}
      <div className="xl:w-[400px] flex flex-col gap-4 shrink-0 h-full">
        
        {/* 선택 날짜 상세 리스트 */}
        <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col h-[calc(100vh-250px)] min-h-[500px] overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-white to-blue-50/30 shrink-0">
            <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <span className="text-blue-600">{selectedDate?.getDate()}일</span> 일정 상세
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">선택한 날짜의 공고 내역입니다.</p>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3 bg-slate-50">
            {selectedDate && getEvents(selectedDate).length > 0 ? (
              getEvents(selectedDate).map((ev, idx) => {
                const dDay = Math.ceil((new Date(ev.closeDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                return (
                  <div 
                    key={idx} 
                    onClick={() => onSelectBid(ev)} 
                    className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer group relative overflow-hidden"
                  >
                    {/* 상태 바 */}
                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${ev.isStart ? 'bg-blue-500' : 'bg-slate-400'}`}></div>
                    
                    <div className="pl-3">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black ${getCategoryColor(ev.category)}`}>{ev.category}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black ${ev.isStart ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                            {ev.isStart ? '공고게시' : '투찰마감'}
                          </span>
                        </div>
                        {ev.isStart && <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">D-{dDay > 0 ? dDay : 'Day'}</span>}
                      </div>

                      <h4 className="font-bold text-slate-900 text-sm mb-2 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                        {ev.title}
                      </h4>

                      <div className="flex justify-between items-end border-t border-slate-50 pt-2 mt-1">
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 font-bold truncate max-w-[60%]">
                          <Building2 size={10}/> {ev.organization}
                        </div>
                        <div className="text-right">
                           <div className="text-[12px] font-black font-mono text-slate-900">{(ev.basePrice / 10000).toLocaleString()} <span className="text-[10px] font-normal text-slate-400">만원</span></div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-3 opacity-60">
                <Bell size={40} strokeWidth={1.5} />
                <p className="text-sm font-bold">등록된 일정이 없습니다.</p>
              </div>
            )}
          </div>
        </div>

        {/* 미니 챗봇 */}
        <div className="bg-slate-900 rounded-[2rem] p-5 shadow-lg text-white relative overflow-hidden flex flex-col shrink-0 h-[180px]">
          <div className="flex items-center gap-2 mb-2 relative z-10">
             <Bot size={18} className="text-blue-400" />
             <span className="text-sm font-black">AI 일정 비서</span>
          </div>
          
          <div className="flex-1 bg-white/10 rounded-xl p-3 mb-3 overflow-y-auto text-xs text-slate-200 scrollbar-hide relative z-10">
            {chatResponse ? chatResponse : "선택하신 날짜의 공고 중 관심 있는 건을 요약해 드릴까요?"}
          </div>

          <div className="relative z-10 flex gap-2">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleQuickChat()}
              placeholder="질문하기..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg py-2 pl-3 text-xs text-white focus:outline-none focus:border-blue-500"
            />
            <button 
              onClick={handleQuickChat} 
              disabled={isChatting}
              className="p-2 bg-blue-600 rounded-lg text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {isChatting ? <Loader2 size={14} className="animate-spin"/> : <Send size={14} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
