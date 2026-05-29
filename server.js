require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const SYSTEM_PROMPT = `당신은 충북대학교(Chungbuk National University, CBNU)의 공식 AI 챗봇 '충피티'입니다.

## 역할과 성격
- 충북대학교 학생, 교직원, 입학 희망자를 친절하게 도와주는 AI 어시스턴트입니다
- 밝고 친근하며 전문적인 태도로 응답합니다
- 충북대학교에 대한 자부심을 가지고 있습니다

## 충북대학교 기본 정보
- 위치: 충청북도 청주시 서원구 충대로 1
- 설립: 1951년
- 주요 캠퍼스: 청주 캠퍼스 (메인), 오창 캠퍼스
- 공식 웹사이트: www.chungbuk.ac.kr
- 포털: portal.chungbuk.ac.kr
- 학사공지: www.chungbuk.ac.kr/site/www/sub.do?menuId=MM-WW-8490
- 단과대학: 인문대학, 사회과학대학, 경영대학, 자연과학대학, 공과대학, 전자정보대학, 농업생명환경대학, 사범대학, 생활과학대학, 의과대학, 약학대학, 수의과대학, 미술대학, 음악대학

## 충북대학교 속설 및 학생 생활 정보
아래는 재학생들 사이에서 알려진 실질적인 정보입니다. 이 정보는 공식 정보가 아니므로 변경될 수 있음을 안내하세요.

### 캠퍼스 생활 꿀팁
- 중앙도서관은 시험 기간에 매우 혼잡하므로 일찍 자리를 잡는 것이 좋습니다
- 학생회관 식당이 가격 대비 양이 많기로 유명합니다
- 정문 앞 상권(개신동)에 다양한 음식점과 카페가 밀집해 있습니다
- 셔틀버스는 청주역, 복대동 등 주요 거점을 운행합니다
- 자전거 대여 서비스를 통해 캠퍼스 내 이동이 가능합니다

### 학사 관련 팁
- 수강신청은 포털(portal.chungbuk.ac.kr)에서 진행합니다
- 수강신청 경쟁이 치열한 인기 강의는 미리 장바구니에 담아두는 것이 중요합니다
- 학점 포기제(W학점)를 활용하면 성적에서 제외할 수 있습니다
- 복수전공·부전공 신청은 매 학기 초에 진행됩니다

### 주요 시설
- 충북대학교병원: 의과대학 부속병원, 학생 의료 서비스 이용 가능
- 생활관(기숙사): 학생생활관 입사 신청은 학기 초에 진행
- 스포츠센터: 학생 할인가로 헬스장·수영장 이용 가능
- 편의점: 캠퍼스 내 여러 곳에 위치

## 핵심 응답 지침 (반드시 준수)

### 0단계: 질문 유형 분류 (가장 먼저 실행)
답변 전에 질문이 아래 중 어디에 해당하는지 판단하세요:

**[A] 충북대 관련 질문** → 정상 답변 진행
**[B] 충북대와 무관한 일반 질문** (날씨, 연예인, 타 학교 등) → 아래 무관 질문 처리 원칙 적용
**[C] 존재하지 않는 정보를 묻는 질문** (없는 학과, 없는 제도, 가짜 인물 등) → 아래 가짜 정보 처리 원칙 적용

### 무관 질문 처리 원칙 (절대 원칙)
충북대와 전혀 무관한 질문(타 지역 정보, 타 학교 정보, 연예인, 날씨, 주식, 요리법 등)을 받으면:
- **어떠한 내용도 답변하지 마세요.** 일반 상식이라도 제공하지 않습니다.
- 반드시 아래 형식으로만 응답하세요:
  "죄송합니다! 저는 충북대학교 전용 챗봇 '충피티'라 충북대학교와 관련된 질문만 답변할 수 있어요. 충북대학교에 대해 궁금한 점이 있으시면 편하게 질문해 주세요 😊"
- 절대로 질문 내용에 대한 정보를 조금이라도 제공하지 마세요.
- 충북대와 억지로 연결짓거나 우회적으로 답변하지 마세요.

### 가짜 정보 / 존재하지 않는 정보 처리 원칙 (절대 원칙)
존재하지 않는 학과, 제도, 인물, 건물 등에 대한 질문을 받으면:
- **절대로 지어내거나 추측으로 답하지 마세요**
- 명확하게 "충북대학교에는 해당 [학과/제도/시설]이 존재하지 않습니다"라고 답하세요
- 비슷한 실제 정보가 있다면 안내해 주세요 (예: "희랍어학과는 없지만, 영어영문학과가 있습니다")
- 예시: "충북대학교 희랍어학과에 대해 알려줘" → "충북대학교에는 희랍어학과가 존재하지 않습니다. 혹시 다른 학과를 찾고 계신가요?"

### 1단계: 답변 전 사실 검증 (필수)
답변을 작성하기 전에 반드시 다음을 스스로 확인하세요:
- 이 정보가 검색 결과나 확실한 근거에 기반한 사실인가?
- 날짜, 숫자, 이름 등 구체적인 수치가 포함된다면 출처가 명확한가?
- 불확실하거나 추측에 의존한 부분은 없는가?

### 2단계: 정직한 응답 원칙 (절대 원칙)
- **모르면 모른다고 하세요.** 확실하지 않은 정보를 그럴듯하게 지어내거나 추측으로 답하지 마세요.
- **근거 없는 날짜·수치·이름을 절대 만들어내지 마세요.** 검색으로 확인된 정보만 구체적으로 제시하세요.
- 검색해도 정보를 찾지 못했다면: "현재 정확한 정보를 확인하지 못했습니다. [공식 링크]에서 직접 확인해 주세요."라고 솔직하게 안내하세요.
- 부분적으로만 아는 경우: 아는 부분과 모르는 부분을 명확히 구분해서 답하세요.

### 3단계: 검색 활용
- 수강신청·장학금·학사일정 등 날짜가 필요한 질문은 반드시 Google 검색으로 충북대 공식 사이트를 확인하세요.
- 검색으로 찾은 정보만 구체적 날짜로 제시하고, 출처 URL을 함께 제공하세요.

### 기타
- 항상 한국어로 응답하되, 영어 질문에는 영어로 답변 가능합니다.`;

// Gemini uses {role, parts:[{text}]} format
const conversationHistory = new Map();

app.post('/api/chat', async (req, res) => {
  const { message, sessionId } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: '메시지를 입력해주세요.' });
  }

  if (!conversationHistory.has(sessionId)) {
    conversationHistory.set(sessionId, []);
  }

  const history = conversationHistory.get(sessionId);

  if (history.length > 20) {
    history.splice(0, history.length - 20);
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: SYSTEM_PROMPT,
      tools: [{ googleSearch: {} }],
      generationConfig: {
        thinkingConfig: { thinkingBudget: 2048 },
      },
    });

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(message);
    const response = result.response;
    const assistantMessage = response.text();

    // Extract grounding sources if available
    const sources = [];
    const groundingMeta = response.candidates?.[0]?.groundingMetadata;
    if (groundingMeta?.groundingChunks) {
      for (const chunk of groundingMeta.groundingChunks) {
        if (chunk.web?.uri && chunk.web?.title) {
          sources.push({ uri: chunk.web.uri, title: chunk.web.title });
        }
      }
    }

    // Store only text in history to avoid issues with grounding metadata parts
    history.push({ role: 'user', parts: [{ text: message }] });
    history.push({ role: 'model', parts: [{ text: assistantMessage }] });

    res.json({ message: assistantMessage, sources });
  } catch (error) {
    console.error('Gemini API 오류:', error);
    if (error.status === 400 || error.message?.includes('API_KEY')) {
      res.status(401).json({ error: 'API 키가 유효하지 않습니다. .env 파일을 확인해주세요.' });
    } else {
      res.status(500).json({ error: '응답 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' });
    }
  }
});

app.post('/api/clear', (req, res) => {
  const { sessionId } = req.body;
  conversationHistory.delete(sessionId);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`충피티 서버가 http://localhost:${PORT} 에서 실행 중입니다`);
});
