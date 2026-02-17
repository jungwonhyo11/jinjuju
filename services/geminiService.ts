
import { GoogleGenAI } from "@google/genai";
import { BidItem } from "../types";

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const callAiWithRetry = async (
  prompt: string, 
  modelName: string,
  maxRetries = 3, 
  useSearch = false
) => {
  // Use API Key from environment variable
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  let delay = 2000;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      const config: any = { 
        temperature: 0.7,
      };

      if (useSearch) {
        config.tools = [{ googleSearch: {} }];
      }

      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: config
      });

      return {
        text: response.text,
        grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
      };
    } catch (error: any) {
      console.error(`Attempt ${i + 1} failed:`, error);
      const errorStr = String(error).toLowerCase();
      const status = error?.status;
      
      const isQuotaExhausted = 
        status === 429 || 
        errorStr.includes('429') || 
        errorStr.includes('quota') || 
        errorStr.includes('resource_exhausted');

      if (isQuotaExhausted) {
        if (i < maxRetries - 1) {
          await sleep(delay);
          delay *= 2; // Exponential backoff
          continue;
        }
        throw new Error('QUOTA_EXHAUSTED');
      }
      throw error;
    }
  }
};

// [New] 일반 AI 채팅 기능 (챗봇 복구)
export const chatWithAi = async (message: string) => {
  const modelName = 'gemini-3-flash-preview';
  const prompt = `
    당신은 (주)진주정보통신의 수석 AI 입찰 컨설턴트입니다.
    사용자의 질문에 대해 공공조달, 나라장터 입찰, IT/전기/소방 공사 시장 트렌드에 기반하여 전문적이고 친절하게 답변하세요.
    
    질문: ${message}
  `;
  
  try {
    const result = await callAiWithRetry(prompt, modelName, 2, false);
    return result?.text || "죄송합니다. 답변을 생성하지 못했습니다.";
  } catch (error) {
    return "AI 서버 상태가 불안정합니다. 잠시 후 다시 시도해주세요.";
  }
};

// 시장 동향 분석 (검색 필요 -> Pro 모델)
export const getBidInsights = async (bids: BidItem[]) => {
  if (bids.length === 0) return { text: "분석할 데이터가 없습니다.", grounding: [] };
  
  // 데이터 요약 (최신 3건)
  const bidSummary = bids.slice(0, 3).map(b => ({
    title: b.title,
    price: b.basePrice,
    category: b.category,
    region: b.region
  }));

  const prompt = `
    당신은 (주)진주정보통신의 수석 시장 분석가입니다.
    현재 필터링된 입찰 데이터의 주요 키워드는 ${JSON.stringify(bidSummary)} 입니다.
    구글 검색 도구를 사용하여 최근 대한민국 공공조달(나라장터) 시장의 해당 분야(정보통신/전기/소방 등) 트렌드나 이슈를 찾으세요.
    
    위의 내부 데이터와 검색된 외부 트렌드를 결합하여, 우리 회사가 주목해야 할 시장 기회나 전략적 인사이트를 '한 문장'으로 명확하게 요약해 주세요.
    말투는 전문적이고 비즈니스에 적합하게 하세요.
  `;
  
  try {
    // 복잡한 추론과 검색이 필요하므로 Pro 모델 사용
    return await callAiWithRetry(prompt, 'gemini-3-pro-preview', 3, true);
  } catch (error: any) {
    if (error.message === 'QUOTA_EXHAUSTED') return { text: "일일 AI 분석량이 초과되었습니다. 잠시 후 다시 시도해주세요.", grounding: [] };
    return { text: "실시간 시장 데이터를 확인하는 중입니다. 현재 시뮬레이션 데이터를 기반으로 분석합니다.", grounding: [] };
  }
};

// 마케팅 메시지 생성 (창의성/속도 중요 -> Flash 모델)
export const generateMarketingMessage = async (bid: BidItem, targetType: '축하' | '제안') => {
  const modelName = 'gemini-3-flash-preview'; // 속도가 빠른 Flash 모델 사용
  
  const prompt = `
    역할: (주)진주정보통신 영업부 정과장
    상황: '${bid.winner || bid.organization}'가 발주/수주한 '${bid.title}' (예산: ${Math.round(bid.basePrice/100000000)}억) 프로젝트에 대해 비즈니스 연락을 취해야 함.
    목표: ${targetType === '축하' ? '수주를 축하하고 당사의 서브 파트너 참여를 제안' : '발주 기관에 당사의 기술력을 어필하여 입찰 참여 의사를 타진'}.
    
    요구사항:
    1. 매우 정중하고 비즈니스 매너를 갖춘 이메일 형식.
    2. 공고 내용(${bid.category}, ${bid.region})을 언급하며 맞춤화된 느낌을 줄 것.
    3. 글자 수는 500자 내외.
    4. ${targetType === '축하' ? '협력 제안' : '기술 제안'} 내용을 핵심적으로 포함.
    5. **반드시** 글의 마지막에 다음 서명 정보를 포함하여 작성할 것:
       
       (주)진주정보통신 정과장 올림
       연락처: 010-8758-5959
       이메일: seatch@nate.com
  `;

  try {
    const result = await callAiWithRetry(prompt, modelName, 2, false);
    return result?.text || "메시지 생성에 실패했습니다.";
  } catch (error) {
    console.error(error);
    return "AI 서비스 연결 상태가 원활하지 않습니다. 잠시 후 다시 시도해주세요.";
  }
};

// 수주 전략 분석 (고도의 추론 -> Pro 모델)
export const generateBidStrategy = async (bid: BidItem) => {
  const modelName = 'gemini-3-pro-preview';

  const participantsInfo = bid.participants && bid.participants.length > 0 
    ? `경쟁사 정보: ${bid.participants.map(p => `${p.companyName}(투찰률:${p.bidRate}%)`).join(', ')}`
    : "경쟁사 정보: 현재 수집된 경쟁사 데이터 없음.";

  const prompt = `
    당신은 입찰 전문 컨설턴트입니다. 다음 공고에 대한 필승 수주 전략을 수립하세요.
    
    [공고 정보]
    - 공고명: ${bid.title}
    - 발주처: ${bid.organization}
    - 기초금액: ${bid.basePrice.toLocaleString()}원
    - 분야: ${bid.category}
    - 지역: ${bid.region}
    - ${participantsInfo}
    
    [요청사항]
    1. 이 공고의 핵심 리스크 요인을 1가지 분석하세요.
    2. 경쟁사들의 투찰 성향(있다면)을 분석하거나, 일반적인 해당 업종의 낙찰 하한율 트렌드를 기반으로 최적의 투찰률(사정율) 범위를 소수점 4자리까지 제안하세요.
    3. 적격심사 통과를 위해 우리 회사가 강조해야 할 기술적 강점을 2가지 제안하세요.
    
    출력 형식:
    ## 1. 리스크 분석
    (내용)
    ## 2. 적정 투찰률 제안
    (내용)
    ## 3. 기술 강점 포인트
    (내용)
  `;

  try {
    const result = await callAiWithRetry(prompt, modelName, 2, false); // 전략은 내부 데이터 분석 위주이므로 검색 끔(속도 향상)
    return result?.text || "";
  } catch (error) {
    return "전략 분석을 생성할 수 없습니다. 잠시 후 다시 시도해주세요.";
  }
};
