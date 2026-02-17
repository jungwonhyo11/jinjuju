
import React, { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  value: string;
  onChange: (date: string) => void;
  placeholder?: string;
}

const MiniDatePicker: React.FC<Props> = ({ value, onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 브라우저 호환성을 위해 날짜 문자열을 수동으로 파싱 (Safari 대응)
  const parseSafeDate = (dateStr: string): Date => {
    if (!dateStr) return new Date();
    const parts = dateStr.split('-');
    if (parts.length !== 3) return new Date();
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const date = new Date(year, month, day);
    return isNaN(date.getTime()) ? new Date() : date;
  };

  const [viewDate, setViewDate] = useState<Date>(parseSafeDate(value));

  useEffect(() => {
    if (value) {
      setViewDate(parseSafeDate(value));
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const days: (number | null)[] = [];
  const startDay = firstDayOfMonth(year, month);
  const totalDays = daysInMonth(year, month);

  // 6주(42일) 고정 그리드 생성하여 레이아웃 흔들림 방지
  for (let i = 0; i < startDay; i++) days.push(null);
  for (let i = 1; i <= totalDays; i++) days.push(i);
  while (days.length < 42) days.push(null);

  const handleDateClick = (day: number) => {
    const selectedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    onChange(selectedDate);
    setIsOpen(false);
  };

  const changeMonth = (e: React.MouseEvent, offset: number) => {
    e.preventDefault();
    e.stopPropagation();
    setViewDate(new Date(year, month + offset, 1));
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-4 w-full bg-white border border-slate-200 rounded-2xl p-4 text-base cursor-pointer hover:border-blue-500 transition-all shadow-sm group select-none"
      >
        <CalendarIcon size={18} className="text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
        <span className={`truncate ${value ? 'text-slate-900 font-bold' : 'text-slate-400 font-medium'}`}>
          {value || placeholder}
        </span>
      </div>

      {isOpen && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 lg:left-0 lg:translate-x-0 mt-3 z-[150] bg-white border border-slate-200 rounded-[1.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] p-6 w-[300px] sm:w-[320px] animate-in fade-in zoom-in-95 duration-200">
          <div className="flex justify-between items-center mb-6">
            <button 
              type="button"
              onClick={(e) => changeMonth(e, -1)} 
              className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-600"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="text-[16px] font-black text-slate-900 tracking-tight">
              {year}년 {month + 1}월
            </span>
            <button 
              type="button"
              onClick={(e) => changeMonth(e, 1)} 
              className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-600"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="grid grid-cols-7 mb-3 text-center">
            {['일', '월', '화', '수', '목', '금', '토'].map((d, idx) => (
              <div key={d} className={`text-[11px] font-black uppercase tracking-widest ${idx === 0 ? 'text-red-500' : idx === 6 ? 'text-blue-500' : 'text-slate-400'}`}>
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day, idx) => {
              if (day === null) return <div key={`empty-${idx}`} className="h-9" />;
              
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = value === dateStr;
              const isToday = new Date().toISOString().split('T')[0] === dateStr;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDateClick(day)}
                  className={`
                    text-[13px] h-9 w-full flex items-center justify-center rounded-lg transition-all font-bold
                    ${isSelected 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-400/40' 
                      : isToday 
                        ? 'bg-blue-50 text-blue-600 border border-blue-100' 
                        : 'hover:bg-slate-100 text-slate-600'}
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-center">
            <button 
              type="button"
              onClick={() => { 
                const todayStr = new Date().toISOString().split('T')[0];
                onChange(todayStr); 
                setIsOpen(false); 
              }}
              className="text-[12px] font-black text-blue-600 hover:text-blue-800 hover:underline px-4 py-1"
            >
              오늘 날짜로 설정
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MiniDatePicker;
