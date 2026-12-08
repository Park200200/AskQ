// @refresh reset
import { useCallback, useEffect, useState } from 'react';
import type {
  AskQSession,
  ContentVisibility,
  FaqItem,
  InstructorProfile,
  MediaType,
  PaceVotes,
  Poll,
  PollType,
  PresentationMaterial,
  PresenterFocus,
  Question,
  QuestionStatus,
  SectionNote,
  Topic,
} from '../types/askq';

const STORAGE_KEY = 'askq_state_v4';
const CHANNEL_NAME = 'askq_sync_channel_v4';
const MY_UPVOTES_KEY = 'askq_my_upvotes_v1';
const MY_POLL_VOTES_KEY = 'askq_my_poll_votes_v1';
const MY_QUESTIONS_KEY = 'askq_my_questions_v1';

export interface AskQStoreState {
  activeCode: string;
  activeTopicId: string;
  instructorProfile?: InstructorProfile;
  topics: Topic[];
  sectionNotes: SectionNote[];
  faqs: FaqItem[];
  materials?: PresentationMaterial[];
  sessions: AskQSession[];
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DEFAULT_MATERIALS: PresentationMaterial[] = [
  {
    id: 'mat-1',
    topicId: 'topic-edu',
    title: '경주 최부자 육훈(六訓) 핵심 도표',
    type: 'image',
    caption: '12대 300년 부와 명예를 지킨 최부자집의 6가지 가훈 요약',
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
    url: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="960" height="540" rx="24" fill="url(#bg)"/>
      <text x="480" y="74" text-anchor="middle" fill="#a5b4fc" font-family="sans-serif" font-size="20" font-weight="700">GYEONGJU CHOI CLAN</text>
      <text x="480" y="122" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="38" font-weight="800">경주 최부자집 육훈 (六訓)</text>
      <g font-family="sans-serif" fill="#f8fafc">
        <rect x="60" y="165" width="265" height="145" rx="16" fill="#312e81" stroke="#6366f1"/>
        <text x="84" y="205" fill="#93c5fd" font-size="16" font-weight="700">01. 권력 경계</text>
        <text x="84" y="242" font-size="21" font-weight="700">과거를 보되</text>
        <text x="84" y="274" font-size="21" font-weight="700">진사 이상 벼슬 말라</text>

        <rect x="348" y="165" width="265" height="145" rx="16" fill="#312e81" stroke="#6366f1"/>
        <text x="372" y="205" fill="#93c5fd" font-size="16" font-weight="700">02. 규모 절제</text>
        <text x="372" y="242" font-size="21" font-weight="700">만석 이상 재산은</text>
        <text x="372" y="274" font-size="21" font-weight="700">사회에 환원하라</text>

        <rect x="636" y="165" width="265" height="145" rx="16" fill="#312e81" stroke="#6366f1"/>
        <text x="660" y="205" fill="#93c5fd" font-size="16" font-weight="700">03. 상생 신뢰</text>
        <text x="660" y="242" font-size="21" font-weight="700">흉년에는</text>
        <text x="660" y="274" font-size="21" font-weight="700">남의 땅을 사지 마라</text>

        <rect x="60" y="335" width="265" height="145" rx="16" fill="#1e293b" stroke="#38bdf8"/>
        <text x="84" y="375" fill="#7dd3fc" font-size="16" font-weight="700">04. 환대 문화</text>
        <text x="84" y="412" font-size="21" font-weight="700">과객을</text>
        <text x="84" y="444" font-size="21" font-weight="700">후하게 대접하라</text>

        <rect x="348" y="335" width="265" height="145" rx="16" fill="#1e293b" stroke="#38bdf8"/>
        <text x="372" y="375" fill="#7dd3fc" font-size="16" font-weight="700">05. 검소 수양</text>
        <text x="372" y="412" font-size="21" font-weight="700">시집온 며느리는</text>
        <text x="372" y="444" font-size="21" font-weight="700">3년간 무명옷 입어라</text>

        <rect x="636" y="335" width="265" height="145" rx="16" fill="#1e293b" stroke="#38bdf8"/>
        <text x="660" y="375" fill="#7dd3fc" font-size="16" font-weight="700">06. 공동체 책임</text>
        <text x="660" y="412" font-size="21" font-weight="700">사방 백 리 안에</text>
        <text x="660" y="444" font-size="21" font-weight="700">굶는 이 없게 하라</text>
      </g>
    </svg>`),
  },
  {
    id: 'mat-2',
    topicId: 'topic-biz',
    title: '300년 지속가능 상생 순환 모델',
    type: 'image',
    caption: '절제(만석 제한) → 신뢰(흉년 매입 금지) → 환원(구휼·교육)의 선순환 구조',
    createdAt: Date.now() - 1000 * 60 * 60 * 3,
    url: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <rect width="960" height="540" rx="24" fill="#0f172a"/>
      <text x="480" y="88" text-anchor="middle" fill="#34d399" font-family="sans-serif" font-size="20" font-weight="700">SUSTAINABLE MANAGEMENT</text>
      <text x="480" y="138" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="36" font-weight="800">최부자의 300년 상생 순환 모델</text>
      <circle cx="240" cy="320" r="115" fill="#1e1b4b" stroke="#818cf8" stroke-width="3"/>
      <text x="240" y="312" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="24" font-weight="800">부의 절제</text>
      <text x="240" y="346" text-anchor="middle" fill="#c7d2fe" font-family="sans-serif" font-size="16">만석 상한선 유지</text>
      <circle cx="480" cy="320" r="115" fill="#064e3b" stroke="#34d399" stroke-width="3"/>
      <text x="480" y="312" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="24" font-weight="800">위기 상생</text>
      <text x="480" y="346" text-anchor="middle" fill="#a7f3d0" font-family="sans-serif" font-size="16">흉년 땅 매입 금지</text>
      <circle cx="720" cy="320" r="115" fill="#0c4a6e" stroke="#38bdf8" stroke-width="3"/>
      <text x="720" y="312" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="24" font-weight="800">사회 환원</text>
      <text x="720" y="346" text-anchor="middle" fill="#bae6fd" font-family="sans-serif" font-size="16">구휼 및 근대 교육</text>
    </svg>`),
  },
];

const DEFAULT_INSTRUCTOR_PROFILE: InstructorProfile = {
  name: '박정훈 강사',
  title: '수석 컨설턴트 · 전문 강사',
  bio: '고전의 지혜와 현대 조직 리더십을 연결하는 맞춤형 강의를 진행합니다.',
};

function createInitialState(): AskQStoreState {
  const now = Date.now();

  const topics: Topic[] = [
    {
      id: 'topic-edu',
      title: '최부자의 교육철학',
      description: '과거를 보되 진사 이상 벼슬을 하지 말라는 가훈과 실생활 속 절제·배움의 교육 철학',
      createdAt: now - 1000 * 60 * 60 * 72,
      sections: [
        { id: 'sec-edu-1', title: 'Sec 1. 진사 이상 벼슬을 하지 마라 (권력 경계)', order: 1 },
        { id: 'sec-edu-2', title: 'Sec 2. 몸소 실천하는 가풍과 밥상머리 교육', order: 2 },
        { id: 'sec-edu-3', title: 'Sec 3. 시대의 변화와 배움 (근대 교육 설립)', order: 3 },
      ],
    },
    {
      id: 'topic-biz',
      title: '최부자의 경영철학',
      description: '만석 이상 재산을 불리지 않고 흉년에 땅을 사지 않았던 300년 지속가능 상생 경영',
      createdAt: now - 1000 * 60 * 60 * 48,
      sections: [
        { id: 'sec-biz-1', title: 'Sec 1. 만석 이상 재산 불리지 않기 (규모의 절제)', order: 1 },
        { id: 'sec-biz-2', title: 'Sec 2. 흉년에 땅을 사지 마라 (상생과 신뢰)', order: 2 },
        { id: 'sec-biz-3', title: 'Sec 3. 300년 지속가능 경영의 현대적 해석', order: 3 },
      ],
    },
    {
      id: 'topic-moral',
      title: '최부자의 도덕철학',
      description: '사방 백 리 안에 굶주리는 이가 없게 하라는 나눔의 윤리와 육연(六然)의 수신 철학',
      createdAt: now - 1000 * 60 * 60 * 24,
      sections: [
        { id: 'sec-moral-1', title: 'Sec 1. 사방 백 리 안에 굶어 죽는 사람이 없게 하라', order: 1 },
        { id: 'sec-moral-2', title: 'Sec 2. 며느리 삼 년 무명옷과 검소함의 미학', order: 2 },
        { id: 'sec-moral-3', title: 'Sec 3. 육연(六然)으로 본 내면의 수양과 도덕성', order: 3 },
      ],
    },
  ];

  const sectionNotes: SectionNote[] = [
    {
      id: 'note-edu-1',
      topicId: 'topic-edu',
      sectionId: 'sec-edu-1',
      title: '진사(進士)까지만 허용한 진짜 이유',
      content: '대과에 급제해 높은 벼슬에 오르면 당쟁과 권력 다툼에 휘말려 가문 전체가 화를 입을 수 있음을 경계하고, 학문과 교양을 갖추되 권력욕을 절제하도록 가르쳤습니다.',
      visibility: 'public',
      updatedAt: now - 1000 * 60 * 60 * 10,
    },
    {
      id: 'note-edu-2',
      topicId: 'topic-edu',
      sectionId: 'sec-edu-2',
      title: '강의 포인트: 말보다 행동으로 보여준 가풍 (강사 메모)',
      content: '자녀들에게 책으로만 가르치지 않고, 어른이 먼저 새벽에 일어나 손님을 맞이하고 검소하게 생활하는 모습을 일상에서 체득하게 한 점을 강조할 것.',
      visibility: 'host_only',
      updatedAt: now - 1000 * 60 * 60 * 8,
    },
    {
      id: 'note-biz-1',
      topicId: 'topic-biz',
      sectionId: 'sec-biz-1',
      title: '재산 상한선(만석)과 초과 수익의 사회 환원',
      content: '만 석 이상의 소출이 생기면 땅을 더 늘리지 않고 소작료를 낮추거나 주변 이웃을 돕는 데 사용해, 부의 독점이 아닌 순환 구조를 만들었습니다.',
      visibility: 'public',
      updatedAt: now - 1000 * 60 * 60 * 6,
    },
    {
      id: 'note-biz-2',
      topicId: 'topic-biz',
      sectionId: 'sec-biz-2',
      title: '흉년에 남의 위기를 기회로 삼지 않은 신뢰 경영',
      content: '흉년에 헐값에 나온 논밭을 사들이면 당장은 이익이지만 민심을 잃어 장기적으로 가문이 무너진다는 통찰에서 나온 원칙입니다.',
      visibility: 'public',
      updatedAt: now - 1000 * 60 * 60 * 5,
    },
    {
      id: 'note-moral-1',
      topicId: 'topic-moral',
      sectionId: 'sec-moral-1',
      title: '노블레스 오블리주의 한국적 원형',
      content: '곡간 문을 열어 구휼하고 과객을 정성껏 대접한 것은 단순한 자선이 아니라, 공동체가 무너지면 나의 부도 지킬 수 없다는 공동체적 도덕 철학입니다.',
      visibility: 'public',
      updatedAt: now - 1000 * 60 * 60 * 3,
    },
    {
      id: 'note-moral-2',
      topicId: 'topic-moral',
      sectionId: 'sec-moral-3',
      title: '육연(六然) 핵심 6구절 요약',
      content: '자처초연(스스로 초연), 대인애연(남에게 온화), 무사징연(일 없을 땐 맑게), 유사이연(일 있을 땐 단호), 득의담연(잘될 때 담담), 실의태연(어려울 때 태연).',
      visibility: 'public',
      updatedAt: now - 1000 * 60 * 60 * 2,
    },
  ];

  const faqs: FaqItem[] = [
    {
      id: 'faq-edu-1',
      topicId: 'topic-edu',
      sectionId: 'sec-edu-1',
      questionTitle: '왜 공부는 열심히 시키면서 높은 벼슬(대과 급제)은 막았나요?',
      canonicalAnswer: '학문을 통해 사리를 분별하는 힘과 품격은 갖추되, 조선 후기 극심한 당쟁과 정치적 보복으로부터 가문을 지키고 지역 공동체에 집중하기 위한 지혜였습니다.',
      visibility: 'public',
      linkedQuestionIds: ['q-edu-1'],
      sourceLabels: ['A사 신입사원 연수'],
      createdAt: now - 1000 * 60 * 60 * 5,
    },
    {
      id: 'faq-biz-1',
      topicId: 'topic-biz',
      sectionId: 'sec-biz-2',
      questionTitle: '오늘날 기업 경영에 "흉년에 땅을 사지 마라"를 어떻게 적용할 수 있을까요?',
      canonicalAnswer: '협력사나 고객이 일시적 위기에 처했을 때 단가를 후려치거나 불리한 계약을 강요하지 않고, 오히려 상생 지원으로 장기적 생태계와 신뢰 자산을 확보하는 전략으로 해석할 수 있습니다.',
      visibility: 'public',
      linkedQuestionIds: ['q-biz-1', 'q-biz-ceo1'],
      sourceLabels: ['국방부 리더십 과정', '중소기업 CEO 포럼'],
      createdAt: now - 1000 * 60 * 60 * 4,
    },
    {
      id: 'faq-moral-1',
      topicId: 'topic-moral',
      sectionId: 'sec-moral-2',
      questionTitle: '시집온 며느리에게 3년간 무명옷을 입힌 것은 지나친 엄격함 아닌가요?',
      canonicalAnswer: '부잣집에 시집왔다는 교만함을 내려놓고 일하는 하인들의 노고와 검소함을 몸소 이해하게 하여, 훗날 집안의 안주인으로서 아랫사람을 배려하는 품성을 기르기 위한 수련 과정이었습니다.',
      visibility: 'public',
      linkedQuestionIds: ['q-moral-1'],
      sourceLabels: ['공직자 윤리 워크숍'],
      createdAt: now - 1000 * 60 * 60 * 2,
    },
  ];

  const sessions: AskQSession[] = [
    {
      code: '482-910',
      topicId: 'topic-edu',
      title: '경주 최부자의 교육철학 (A사 신입사원 연수)',
      organizationName: 'A사 신입사원',
      hostName: '박정훈 강사',
      isPublic: true,
      moderationEnabled: false,
      participantCount: 48,
      activeSectionId: 'sec-edu-1',
      enabledSectionIds: ['sec-edu-1', 'sec-edu-2', 'sec-edu-3'],
      presenterTheme: 'dark',
      presenterFocus: { type: 'question', questionId: 'q-edu-1' },
      pace: { good: 35, fast: 8, confused: 5 },
      questions: [
        {
          id: 'q-edu-1',
          author: '김민수',
          isAnonymous: false,
          content: '과거를 보되 진사 이상 벼슬을 하지 말라는 가훈은 요즘 시대의 승진·성공 지향 교육과 어떻게 조화될 수 있을까요?',
          sectionId: 'sec-edu-1',
          tag: 'Sec 1. 진사 이상 벼슬을 하지 마라 (권력 경계)',
          upvotes: 21,
          status: 'answering',
          linkedFaqId: 'faq-edu-1',
          createdAt: now - 1000 * 60 * 14,
        },
        {
          id: 'q-edu-2',
          author: '익명',
          isAnonymous: true,
          content: '최부자 가문에서 자손들이 가훈을 어겼을 때 실제로 어떻게 훈육하고 바로잡았는지 일화가 궁금합니다.',
          sectionId: 'sec-edu-2',
          tag: 'Sec 2. 몸소 실천하는 가풍과 밥상머리 교육',
          upvotes: 16,
          status: 'waiting',
          createdAt: now - 1000 * 60 * 9,
        },
        {
          id: 'q-edu-3',
          author: '이서연',
          isAnonymous: false,
          content: '일제강점기 이후 최준 선생이 가산을 정리해 영남대학교(구 청구대·대구대) 설립에 기여하신 과정도 교육철학의 연장선인가요?',
          sectionId: 'sec-edu-3',
          tag: 'Sec 3. 시대의 변화와 배움 (근대 교육 설립)',
          upvotes: 14,
          status: 'waiting',
          createdAt: now - 1000 * 60 * 5,
        },
        {
          id: 'q-edu-4',
          author: '익명',
          isAnonymous: true,
          content: '오늘 강의에서 다루는 육훈·육연 원문 정리 자료도 끝나고 공유해주시나요?',
          sectionId: 'sec-edu-2',
          tag: 'Sec 2. 몸소 실천하는 가풍과 밥상머리 교육',
          upvotes: 7,
          status: 'answered',
          hostReply: '네! 강의 종료 후 섹션별 요점 자료와 함께 원문 해설을 공유해 드립니다.',
          createdAt: now - 1000 * 60 * 20,
        },
      ],
      polls: [
        {
          id: 'p-edu-1',
          type: 'multiple',
          title: '최부자의 교육철학 중 오늘날 조직/가정에 가장 먼저 적용하고 싶은 가치는?',
          isActive: true,
          showResults: true,
          totalVotes: 42,
          wordEntries: {},
          createdAt: now - 1000 * 60 * 10,
          options: [
            { id: 'o-1', label: '권력과 욕망의 절제 (진사 이상 벼슬 경계)', votes: 14 },
            { id: 'o-2', label: '어른이 먼저 보여주는 솔선수범의 가풍', votes: 17 },
            { id: 'o-3', label: '시대에 맞춘 인재 양성과 공익적 배움', votes: 11 },
          ],
        },
        {
          id: 'p-edu-2',
          type: 'wordcloud',
          title: '최부자의 교육철학을 한 단어로 표현한다면?',
          isActive: false,
          showResults: true,
          totalVotes: 30,
          options: [],
          wordEntries: {
            '절제': 9,
            '솔선수범': 7,
            '배려': 5,
            '지속가능': 4,
            '겸손': 3,
            '인재양성': 2,
          },
          createdAt: now - 1000 * 60 * 3,
        },
      ],
    },
    {
      code: '731-204',
      topicId: 'topic-biz',
      title: '최부자의 경영철학 (국방부 지휘관 리더십 과정)',
      organizationName: '국방부 지휘관',
      hostName: '박정훈 강사',
      isPublic: false,
      moderationEnabled: true,
      participantCount: 34,
      activeSectionId: 'sec-biz-2',
      enabledSectionIds: ['sec-biz-1', 'sec-biz-2', 'sec-biz-3'],
      presenterTheme: 'dark',
      presenterFocus: { type: 'idle' },
      pace: { good: 26, fast: 5, confused: 3 },
      questions: [
        {
          id: 'q-biz-1',
          author: '박OO 대령',
          isAnonymous: false,
          content: '흉년에 땅을 사지 않고 소작인의 몫을 늘려주어 민심을 얻은 사례를 조직 위기관리 리더십에 어떻게 접목할 수 있을까요?',
          sectionId: 'sec-biz-2',
          tag: 'Sec 2. 흉년에 땅을 사지 마라 (상생과 신뢰)',
          upvotes: 19,
          status: 'answered',
          linkedFaqId: 'faq-biz-1',
          hostReply: '위기 상황일수록 구성원과 파트너를 보호하는 의사결정이 장기적 조직 충성도와 회복탄력성을 높입니다.',
          createdAt: now - 1000 * 60 * 24,
        },
        {
          id: 'q-biz-2',
          author: '익명',
          isAnonymous: true,
          content: '12대 300년 동안 큰 분쟁 없이 가문의 자산과 원칙이 승계될 수 있었던 거버넌스 비결이 무엇인가요?',
          sectionId: 'sec-biz-3',
          tag: 'Sec 3. 300년 지속가능 경영의 현대적 해석',
          upvotes: 15,
          status: 'waiting',
          createdAt: now - 1000 * 60 * 11,
        },
      ],
      polls: [
        {
          id: 'p-biz-1',
          type: 'ox',
          title: 'OX: 경주 최부자는 소작농과의 수확 분배에서 관행보다 소작인에게 유리한 비율을 적용했다.',
          isActive: false,
          showResults: true,
          totalVotes: 32,
          wordEntries: {},
          createdAt: now - 1000 * 60 * 15,
          options: [
            { id: 'ox-o', label: 'O (그렇다)', votes: 29, isCorrect: true },
            { id: 'ox-x', label: 'X (아니다)', votes: 3, isCorrect: false },
          ],
        },
      ],
    },
    {
      code: '315-880',
      topicId: 'topic-biz',
      title: '최부자의 경영철학 (중소기업 CEO 조찬 포럼)',
      organizationName: '중소기업 CEO 포럼',
      hostName: '박정훈 강사',
      isPublic: true,
      moderationEnabled: false,
      participantCount: 52,
      activeSectionId: 'sec-biz-1',
      enabledSectionIds: ['sec-biz-1', 'sec-biz-2', 'sec-biz-3'],
      presenterTheme: 'dark',
      presenterFocus: { type: 'idle' },
      pace: { good: 40, fast: 7, confused: 5 },
      questions: [
        {
          id: 'q-biz-ceo1',
          author: '정대표',
          isAnonymous: false,
          content: '만석 이상 재산을 불리지 말라는 원칙은 현대 기업 경영에서 "무한 성장"과 충돌하지 않나요? 적정 규모 경영의 기준이 궁금합니다.',
          sectionId: 'sec-biz-1',
          tag: 'Sec 1. 만석 이상 재산 불리지 않기 (규모의 절제)',
          upvotes: 24,
          status: 'waiting',
          linkedFaqId: 'faq-biz-1',
          createdAt: now - 1000 * 60 * 7,
        },
      ],
      polls: [],
    },
    {
      code: '109-552',
      topicId: 'topic-moral',
      title: '최부자의 도덕철학 (공직자 청렴·윤리 워크숍)',
      organizationName: '공직자 워크숍',
      hostName: '박정훈 강사',
      isPublic: true,
      moderationEnabled: false,
      participantCount: 64,
      activeSectionId: 'sec-moral-1',
      enabledSectionIds: ['sec-moral-1', 'sec-moral-2', 'sec-moral-3'],
      presenterTheme: 'dark',
      presenterFocus: { type: 'question', questionId: 'q-moral-1' },
      pace: { good: 48, fast: 10, confused: 6 },
      questions: [
        {
          id: 'q-moral-1',
          author: '최윤정',
          isAnonymous: false,
          content: '시집온 며느리에게 3년간 무명옷을 입혔다는 가훈이 오늘날 MZ세대에게도 설득력 있는 도덕적 메시지로 다가가려면 어떻게 해석해야 할까요?',
          sectionId: 'sec-moral-2',
          tag: 'Sec 2. 며느리 삼 년 무명옷과 검소함의 미학',
          upvotes: 18,
          status: 'answering',
          linkedFaqId: 'faq-moral-1',
          createdAt: now - 1000 * 60 * 12,
        },
        {
          id: 'q-moral-2',
          author: '익명',
          isAnonymous: true,
          content: '"사방 백 리 안에 굶어 죽는 사람이 없게 하라"는 정신을 현대 지자체나 기업의 사회공헌(ESG)과 연결해 설명해주실 수 있나요?',
          sectionId: 'sec-moral-1',
          tag: 'Sec 1. 사방 백 리 안에 굶어 죽는 사람이 없게 하라',
          upvotes: 15,
          status: 'waiting',
          createdAt: now - 1000 * 60 * 6,
        },
        {
          id: 'q-moral-3',
          author: '한상우',
          isAnonymous: false,
          content: '육연(六然) 중 공직자나 리더가 위기 상황에서 가장 붙잡아야 할 태도는 무엇이라고 보시나요?',
          sectionId: 'sec-moral-3',
          tag: 'Sec 3. 육연(六然)으로 본 내면의 수양과 도덕성',
          upvotes: 11,
          status: 'waiting',
          createdAt: now - 1000 * 60 * 3,
        },
      ],
      polls: [
        {
          id: 'p-moral-1',
          type: 'multiple',
          title: '육연(六然) 중 현재 내 삶에 가장 필요한 태도는?',
          isActive: true,
          showResults: true,
          totalVotes: 46,
          wordEntries: {},
          createdAt: now - 1000 * 60 * 8,
          options: [
            { id: 'm-1', label: '득의담연 (잘될 때 담담하고 겸손하기)', votes: 16 },
            { id: 'm-2', label: '실의태연 (어려울 때 흔들리지 않고 태연하기)', votes: 19 },
            { id: 'm-3', label: '대인애연 (타인을 온화하고 따뜻하게 대하기)', votes: 11 },
          ],
        },
      ],
    },
  ];

  return {
    activeCode: sessions[0].code,
    activeTopicId: topics[0].id,
    instructorProfile: DEFAULT_INSTRUCTOR_PROFILE,
    topics,
    sectionNotes,
    faqs,
    materials: DEFAULT_MATERIALS,
    sessions,
  };
}

function loadState(): AskQStoreState {
  try {
    localStorage.removeItem('askq_state_v1');
    localStorage.removeItem('askq_state_v2');
    localStorage.removeItem('askq_state_v3');
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AskQStoreState;
      if (parsed && Array.isArray(parsed.sessions) && Array.isArray(parsed.topics) && parsed.sessions.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  const initial = createInitialState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // ignore
  }
  return initial;
}

function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function generateSessionCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000).toString();
  return `${num.slice(0, 3)}-${num.slice(3)}`;
}

export function useAskQStore() {
  const [state, setState] = useState<AskQStoreState>(() => loadState());
  const [myUpvotes, setMyUpvotes] = useState<string[]>(() => loadStringArray(MY_UPVOTES_KEY));
  const [myPollVotes, setMyPollVotes] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(MY_POLL_VOTES_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const [myQuestionIds, setMyQuestionIds] = useState<string[]>(() => loadStringArray(MY_QUESTIONS_KEY));

  const session =
    state.sessions.find((s) => s.code === state.activeCode) ?? state.sessions[0];
  const activeTopic =
    state.topics.find((t) => t.id === state.activeTopicId) ?? state.topics[0];
  const instructorProfile = state.instructorProfile ?? DEFAULT_INSTRUCTOR_PROFILE;
  const materials = state.materials ?? DEFAULT_MATERIALS;

  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event: MessageEvent<AskQStoreState>) => {
        if (event.data && Array.isArray(event.data.sessions)) {
          setState(event.data);
        }
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue) as AskQStoreState);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      channel?.close();
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const commitState = useCallback((updater: (prev: AskQStoreState) => AskQStoreState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        if (typeof BroadcastChannel !== 'undefined') {
          const ch = new BroadcastChannel(CHANNEL_NAME);
          ch.postMessage(next);
          ch.close();
        }
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const commitActiveSession = useCallback(
    (updater: (prev: AskQSession) => AskQSession) => {
      commitState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.code === prev.activeCode ? updater(s) : s
        ),
      }));
    },
    [commitState]
  );

  const selectSession = useCallback(
    (code: string): boolean => {
      const normalized = code.trim();
      const target = state.sessions.find((s) => s.code === normalized);
      if (!target) return false;
      commitState((prev) => ({
        ...prev,
        activeCode: normalized,
        activeTopicId: target.topicId,
      }));
      return true;
    },
    [commitState, state.sessions]
  );

  const selectTopic = useCallback(
    (topicId: string) => {
      commitState((prev) => ({
        ...prev,
        activeTopicId: topicId,
      }));
    },
    [commitState]
  );

  const resetDemo = useCallback(() => {
    const fresh = createInitialState();
    commitState(() => fresh);
    localStorage.removeItem(MY_UPVOTES_KEY);
    localStorage.removeItem(MY_POLL_VOTES_KEY);
    localStorage.removeItem(MY_QUESTIONS_KEY);
    setMyUpvotes([]);
    setMyPollVotes({});
    setMyQuestionIds([]);
    return fresh;
  }, [commitState]);

  const createTopic = useCallback(
    (title: string, description: string, initialSections?: string[]) => {
      const id = `topic-${Date.now()}`;
      const sectionTitles =
        initialSections && initialSections.length > 0
          ? initialSections
          : ['Sec 1. 핵심 개념', 'Sec 2. 실무 적용'];
      const newTopic: Topic = {
        id,
        title: title.trim() || '새 주제',
        description: description.trim() || '주제 설명을 입력해 주세요.',
        createdAt: Date.now(),
        sections: sectionTitles.map((st, idx) => ({
          id: `sec-${Date.now()}-${idx}`,
          title: st.trim(),
          order: idx + 1,
        })),
      };
      commitState((prev) => ({
        ...prev,
        activeTopicId: id,
        topics: [newTopic, ...prev.topics],
      }));
      return newTopic;
    },
    [commitState]
  );

  const updateTopic = useCallback(
    (topicId: string, title: string, description: string) => {
      const cleanedTitle = title.trim();
      if (!cleanedTitle) return;
      commitState((prev) => ({
        ...prev,
        topics: prev.topics.map((t) =>
          t.id === topicId
            ? {
                ...t,
                title: cleanedTitle,
                description: description.trim(),
              }
            : t
        ),
      }));
    },
    [commitState]
  );

  const deleteTopic = useCallback(
    (topicId: string) => {
      commitState((prev) => {
        if (prev.topics.length <= 1) return prev;
        const remainingTopics = prev.topics.filter((t) => t.id !== topicId);
        const remainingSessions = prev.sessions.filter((s) => s.topicId !== topicId);
        const nextTopicId =
          prev.activeTopicId === topicId ? remainingTopics[0].id : prev.activeTopicId;
        const activeSessionStillExists = remainingSessions.some(
          (s) => s.code === prev.activeCode
        );
        return {
          ...prev,
          activeTopicId: nextTopicId,
          activeCode: activeSessionStillExists
            ? prev.activeCode
            : (remainingSessions[0]?.code ?? prev.activeCode),
          topics: remainingTopics,
          sectionNotes: prev.sectionNotes.filter((n) => n.topicId !== topicId),
          faqs: prev.faqs.filter((f) => f.topicId !== topicId),
          sessions: remainingSessions,
        };
      });
    },
    [commitState]
  );

  const addSection = useCallback(
    (topicId: string, title: string) => {
      if (!title.trim()) return;
      commitState((prev) => ({
        ...prev,
        topics: prev.topics.map((t) =>
          t.id === topicId
            ? {
                ...t,
                sections: [
                  ...t.sections,
                  {
                    id: `sec-${Date.now()}`,
                    title: title.trim(),
                    order: t.sections.length + 1,
                  },
                ],
              }
            : t
        ),
      }));
    },
    [commitState]
  );

  const updateSection = useCallback(
    (topicId: string, sectionId: string, title: string) => {
      const cleaned = title.trim();
      if (!cleaned) return;
      commitState((prev) => ({
        ...prev,
        topics: prev.topics.map((t) =>
          t.id === topicId
            ? {
                ...t,
                sections: t.sections.map((s) =>
                  s.id === sectionId ? { ...s, title: cleaned } : s
                ),
              }
            : t
        ),
        sessions: prev.sessions.map((sess) =>
          sess.topicId === topicId
            ? {
                ...sess,
                questions: sess.questions.map((q) =>
                  q.sectionId === sectionId ? { ...q, tag: cleaned } : q
                ),
              }
            : sess
        ),
      }));
    },
    [commitState]
  );

  const deleteSection = useCallback(
    (topicId: string, sectionId: string) => {
      commitState((prev) => {
        const deletedFaqIds = new Set(
          prev.faqs.filter((f) => f.sectionId === sectionId).map((f) => f.id)
        );
        return {
          ...prev,
          topics: prev.topics.map((t) =>
            t.id === topicId
              ? {
                  ...t,
                  sections: t.sections
                    .filter((s) => s.id !== sectionId)
                    .map((s, idx) => ({ ...s, order: idx + 1 })),
                }
              : t
          ),
          sectionNotes: prev.sectionNotes.filter((n) => n.sectionId !== sectionId),
          faqs: prev.faqs.filter((f) => f.sectionId !== sectionId),
          sessions: prev.sessions.map((sess) => {
            if (sess.topicId !== topicId) return sess;
            const remainingEnabled = sess.enabledSectionIds.filter((id) => id !== sectionId);
            return {
              ...sess,
              activeSectionId:
                sess.activeSectionId === sectionId ? remainingEnabled[0] : sess.activeSectionId,
              enabledSectionIds: remainingEnabled,
              questions: sess.questions.map((q) => ({
                ...q,
                sectionId: q.sectionId === sectionId ? undefined : q.sectionId,
                tag: q.sectionId === sectionId ? undefined : q.tag,
                linkedFaqId: q.linkedFaqId && deletedFaqIds.has(q.linkedFaqId) ? undefined : q.linkedFaqId,
              })),
            };
          }),
        };
      });
    },
    [commitState]
  );

  const createSessionInTopic = useCallback(
    (params: {
      topicId: string;
      title: string;
      organizationName: string;
      hostName: string;
      isPublic: boolean;
      enabledSectionIds?: string[];
    }) => {
      const code = generateSessionCode();
      const topic = state.topics.find((t) => t.id === params.topicId) ?? state.topics[0];
      const enabled =
        params.enabledSectionIds && params.enabledSectionIds.length > 0
          ? params.enabledSectionIds
          : topic.sections.map((s) => s.id);

      const newSession: AskQSession = {
        code,
        topicId: topic.id,
        title: params.title.trim() || `${params.organizationName} 강의`,
        organizationName: params.organizationName.trim() || '일반',
        hostName: params.hostName.trim() || '강사',
        isPublic: params.isPublic,
        moderationEnabled: false,
        participantCount: 1,
        activeSectionId: enabled[0],
        enabledSectionIds: enabled,
        presenterTheme: 'dark',
        presenterFocus: { type: 'idle' },
        pace: { good: 0, fast: 0, confused: 0 },
        questions: [],
        polls: [],
      };
      commitState((prev) => ({
        ...prev,
        activeCode: code,
        activeTopicId: topic.id,
        sessions: [newSession, ...prev.sessions],
      }));
      return newSession;
    },
    [commitState, state.topics]
  );

  const createNewSession = useCallback(
    (title: string, hostName: string, isPublic = true) => {
      return createSessionInTopic({
        topicId: state.activeTopicId,
        title,
        organizationName: '신규 강의',
        hostName,
        isPublic,
      });
    },
    [createSessionInTopic, state.activeTopicId]
  );

  const toggleSessionPublic = useCallback(
    (code: string) => {
      commitState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.code === code ? { ...s, isPublic: !s.isPublic } : s
        ),
      }));
    },
    [commitState]
  );

  const updateInstructorProfile = useCallback(
    (profile: InstructorProfile, applyToAllSessions = true) => {
      const cleaned: InstructorProfile = {
        name: profile.name.trim() || DEFAULT_INSTRUCTOR_PROFILE.name,
        title: profile.title.trim(),
        bio: profile.bio.trim(),
      };
      commitState((prev) => ({
        ...prev,
        instructorProfile: cleaned,
        sessions: applyToAllSessions
          ? prev.sessions.map((s) => ({ ...s, hostName: cleaned.name }))
          : prev.sessions,
      }));
    },
    [commitState]
  );

  const updateSessionInfo = useCallback(
    (
      code: string,
      params: { title: string; organizationName: string; hostName: string; isPublic: boolean }
    ) => {
      commitState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.code === code
            ? {
                ...s,
                title: params.title.trim() || s.title,
                organizationName: params.organizationName.trim() || s.organizationName,
                hostName: params.hostName.trim() || s.hostName,
                isPublic: params.isPublic,
              }
            : s
        ),
      }));
    },
    [commitState]
  );

  const deleteSession = useCallback(
    (code: string) => {
      commitState((prev) => {
        if (prev.sessions.length <= 1) return prev;
        const remaining = prev.sessions.filter((s) => s.code !== code);
        return {
          ...prev,
          activeCode: prev.activeCode === code ? remaining[0].code : prev.activeCode,
          sessions: remaining,
        };
      });
    },
    [commitState]
  );

  const setActiveSection = useCallback(
    (sectionId: string) => {
      commitActiveSession((prev) => ({
        ...prev,
        activeSectionId: sectionId || undefined,
      }));
    },
    [commitActiveSession]
  );

  const addQuestion = useCallback(
    (content: string, author: string, isAnonymous: boolean, sectionId?: string) => {
      const id = `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      commitActiveSession((prev) => {
        const topic = state.topics.find((t) => t.id === prev.topicId);
        const sec = topic?.sections.find((s) => s.id === (sectionId || prev.activeSectionId));
        const newQ: Question = {
          id,
          author: isAnonymous ? '익명' : author.trim() || '수강생',
          isAnonymous,
          content: content.trim(),
          sectionId: sec?.id,
          tag: sec?.title,
          upvotes: 1,
          status: prev.moderationEnabled ? 'pending_approval' : 'waiting',
          createdAt: Date.now(),
        };
        return {
          ...prev,
          questions: [newQ, ...prev.questions],
        };
      });
      setMyUpvotes((prev) => {
        const next = [...prev, id];
        localStorage.setItem(MY_UPVOTES_KEY, JSON.stringify(next));
        return next;
      });
      setMyQuestionIds((prev) => {
        const next = [...prev, id];
        localStorage.setItem(MY_QUESTIONS_KEY, JSON.stringify(next));
        return next;
      });
    },
    [commitActiveSession, state.topics]
  );

  const toggleUpvote = useCallback(
    (questionId: string) => {
      const already = myUpvotes.includes(questionId);
      setMyUpvotes((prev) => {
        const next = already ? prev.filter((id) => id !== questionId) : [...prev, questionId];
        localStorage.setItem(MY_UPVOTES_KEY, JSON.stringify(next));
        return next;
      });
      commitActiveSession((prev) => ({
        ...prev,
        questions: prev.questions.map((q) =>
          q.id === questionId
            ? { ...q, upvotes: Math.max(0, q.upvotes + (already ? -1 : 1)) }
            : q
        ),
      }));
    },
    [commitActiveSession, myUpvotes]
  );

  const updateQuestionStatus = useCallback(
    (questionId: string, status: QuestionStatus) => {
      commitActiveSession((prev) => {
        const nextFocus: PresenterFocus =
          status === 'answering'
            ? { type: 'question', questionId }
            : prev.presenterFocus.type === 'question' &&
                prev.presenterFocus.questionId === questionId &&
                status === 'answered'
              ? { type: 'idle' }
              : prev.presenterFocus;

        return {
          ...prev,
          presenterFocus: nextFocus,
          questions: prev.questions.map((q) => {
            if (q.id === questionId) return { ...q, status };
            if (status === 'answering' && q.status === 'answering') {
              return { ...q, status: 'waiting' };
            }
            return q;
          }),
        };
      });
    },
    [commitActiveSession]
  );

  const replyToQuestion = useCallback(
    (questionId: string, reply: string, isDeferred = false) => {
      const cleaned = reply.trim();
      commitActiveSession((prev) => ({
        ...prev,
        questions: prev.questions.map((q) => {
          if (q.id !== questionId) return q;
          const nextStatus: QuestionStatus = isDeferred
            ? 'deferred'
            : cleaned
              ? 'answered'
              : q.status === 'answering'
                ? 'answering'
                : 'waiting';
          return {
            ...q,
            hostReply: cleaned || undefined,
            status: nextStatus,
          };
        }),
      }));
    },
    [commitActiveSession]
  );

  const deleteQuestion = useCallback(
    (questionId: string) => {
      commitActiveSession((prev) => ({
        ...prev,
        presenterFocus:
          prev.presenterFocus.type === 'question' && prev.presenterFocus.questionId === questionId
            ? { type: 'idle' }
            : prev.presenterFocus,
        questions: prev.questions.filter((q) => q.id !== questionId),
      }));
    },
    [commitActiveSession]
  );

  const toggleModeration = useCallback(() => {
    commitActiveSession((prev) => ({
      ...prev,
      moderationEnabled: !prev.moderationEnabled,
    }));
  }, [commitActiveSession]);

  const setPresenterFocus = useCallback(
    (focus: PresenterFocus) => {
      commitActiveSession((prev) => ({
        ...prev,
        presenterFocus: focus,
        questions:
          focus.type === 'question'
            ? prev.questions.map((q) =>
                q.id === focus.questionId
                  ? { ...q, status: 'answering' }
                  : q.status === 'answering'
                    ? { ...q, status: 'waiting' }
                    : q
              )
            : prev.questions,
      }));
    },
    [commitActiveSession]
  );

  const togglePresenterTheme = useCallback(() => {
    commitActiveSession((prev) => ({
      ...prev,
      presenterTheme: prev.presenterTheme === 'dark' ? 'light' : 'dark',
    }));
  }, [commitActiveSession]);

  const createPoll = useCallback(
    (type: PollType, title: string, optionLabels: string[], correctIndex?: number) => {
      const id = `p-${Date.now()}`;
      const newPoll: Poll = {
        id,
        type,
        title: title.trim(),
        isActive: true,
        showResults: true,
        totalVotes: 0,
        wordEntries: {},
        createdAt: Date.now(),
        options:
          type === 'wordcloud'
            ? []
            : optionLabels
                .map((l) => l.trim())
                .filter(Boolean)
                .map((label, idx) => ({
                  id: `opt-${idx}-${Date.now()}`,
                  label,
                  votes: 0,
                  isCorrect: type === 'ox' && correctIndex === idx ? true : undefined,
                })),
      };

      commitActiveSession((prev) => ({
        ...prev,
        polls: [newPoll, ...prev.polls.map((p) => ({ ...p, isActive: false }))],
        presenterFocus: { type: 'poll', pollId: id },
      }));
    },
    [commitActiveSession]
  );

  const updatePoll = useCallback(
    (pollId: string, type: PollType, title: string, optionLabels: string[], correctIndex?: number) => {
      commitActiveSession((prev) => ({
        ...prev,
        polls: prev.polls.map((poll) => {
          if (poll.id !== pollId) return poll;
          const nextOptions =
            type === 'wordcloud'
              ? []
              : optionLabels
                  .map((l) => l.trim())
                  .filter(Boolean)
                  .map((label, idx) => ({
                    id: poll.options[idx]?.id ?? `opt-${idx}-${Date.now()}`,
                    label,
                    votes: poll.type === type ? (poll.options[idx]?.votes ?? 0) : 0,
                    isCorrect: type === 'ox' && correctIndex === idx ? true : undefined,
                  }));
          return {
            ...poll,
            type,
            title: title.trim() || poll.title,
            options: nextOptions,
          };
        }),
      }));
    },
    [commitActiveSession]
  );

  const deletePoll = useCallback(
    (pollId: string) => {
      commitActiveSession((prev) => ({
        ...prev,
        presenterFocus:
          prev.presenterFocus.type === 'poll' && prev.presenterFocus.pollId === pollId
            ? { type: 'idle' }
            : prev.presenterFocus,
        polls: prev.polls.filter((p) => p.id !== pollId),
      }));
    },
    [commitActiveSession]
  );

  const importPollToSession = useCallback(
    (sourcePoll: Poll, startImmediately = false) => {
      const id = `p-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const cloned: Poll = {
        ...sourcePoll,
        id,
        isActive: startImmediately,
        totalVotes: 0,
        wordEntries: {},
        createdAt: Date.now(),
        options: sourcePoll.options.map((opt, idx) => ({
          id: `opt-${idx}-${Date.now()}`,
          label: opt.label,
          votes: 0,
          isCorrect: opt.isCorrect,
        })),
      };
      commitActiveSession((prev) => ({
        ...prev,
        polls: [
          cloned,
          ...(startImmediately
            ? prev.polls.map((p) => ({ ...p, isActive: false }))
            : prev.polls),
        ],
        presenterFocus: startImmediately ? { type: 'poll', pollId: id } : prev.presenterFocus,
      }));
    },
    [commitActiveSession]
  );

  const togglePollActive = useCallback(
    (pollId: string) => {
      commitActiveSession((prev) => {
        const target = prev.polls.find((p) => p.id === pollId);
        const willActivate = target ? !target.isActive : false;
        return {
          ...prev,
          polls: prev.polls.map((p) =>
            p.id === pollId ? { ...p, isActive: willActivate } : willActivate ? { ...p, isActive: false } : p
          ),
          presenterFocus: willActivate ? { type: 'poll', pollId } : prev.presenterFocus,
        };
      });
    },
    [commitActiveSession]
  );

  const votePollOption = useCallback(
    (pollId: string, optionId: string) => {
      const prevChoice = myPollVotes[pollId];
      if (prevChoice === optionId) return;

      setMyPollVotes((prev) => {
        const next = { ...prev, [pollId]: optionId };
        localStorage.setItem(MY_POLL_VOTES_KEY, JSON.stringify(next));
        return next;
      });

      commitActiveSession((prev) => ({
        ...prev,
        polls: prev.polls.map((poll) => {
          if (poll.id !== pollId) return poll;
          return {
            ...poll,
            totalVotes: prevChoice ? poll.totalVotes : poll.totalVotes + 1,
            options: poll.options.map((opt) => {
              if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
              if (opt.id === prevChoice) return { ...opt, votes: Math.max(0, opt.votes - 1) };
              return opt;
            }),
          };
        }),
      }));
    },
    [commitActiveSession, myPollVotes]
  );

  const submitWordCloud = useCallback(
    (pollId: string, word: string) => {
      const cleaned = word.trim();
      if (!cleaned) return;

      setMyPollVotes((prev) => {
        const next = { ...prev, [pollId]: cleaned };
        localStorage.setItem(MY_POLL_VOTES_KEY, JSON.stringify(next));
        return next;
      });

      commitActiveSession((prev) => ({
        ...prev,
        polls: prev.polls.map((poll) => {
          if (poll.id !== pollId) return poll;
          const currentCount = poll.wordEntries[cleaned] ?? 0;
          return {
            ...poll,
            totalVotes: poll.totalVotes + 1,
            wordEntries: {
              ...poll.wordEntries,
              [cleaned]: currentCount + 1,
            },
          };
        }),
      }));
    },
    [commitActiveSession]
  );

  const sendPaceVote = useCallback(
    (type: keyof PaceVotes) => {
      commitActiveSession((prev) => ({
        ...prev,
        pace: {
          ...prev.pace,
          [type]: prev.pace[type] + 1,
        },
      }));
    },
    [commitActiveSession]
  );

  const resetPaceVotes = useCallback(() => {
    commitActiveSession((prev) => ({
      ...prev,
      pace: { good: 0, fast: 0, confused: 0 },
    }));
  }, [commitActiveSession]);

  // Knowledge Hub Actions (요점 자료 & FAQ 연결)
  const addSectionNote = useCallback(
    (topicId: string, sectionId: string, title: string, content: string, visibility: ContentVisibility) => {
      const note: SectionNote = {
        id: `note-${Date.now()}`,
        topicId,
        sectionId,
        title: title.trim(),
        content: content.trim(),
        visibility,
        updatedAt: Date.now(),
      };
      commitState((prev) => ({
        ...prev,
        sectionNotes: [note, ...prev.sectionNotes],
      }));
    },
    [commitState]
  );

  const updateSectionNote = useCallback(
    (noteId: string, title: string, content: string, visibility: ContentVisibility) => {
      commitState((prev) => ({
        ...prev,
        sectionNotes: prev.sectionNotes.map((n) =>
          n.id === noteId
            ? {
                ...n,
                title: title.trim() || n.title,
                content: content.trim() || n.content,
                visibility,
                updatedAt: Date.now(),
              }
            : n
        ),
      }));
    },
    [commitState]
  );

  const toggleNoteVisibility = useCallback(
    (noteId: string) => {
      commitState((prev) => ({
        ...prev,
        sectionNotes: prev.sectionNotes.map((n) =>
          n.id === noteId ? { ...n, visibility: n.visibility === 'public' ? 'host_only' : 'public' } : n
        ),
      }));
    },
    [commitState]
  );

  const deleteSectionNote = useCallback(
    (noteId: string) => {
      commitState((prev) => ({
        ...prev,
        sectionNotes: prev.sectionNotes.filter((n) => n.id !== noteId),
      }));
    },
    [commitState]
  );

  const promoteQuestionToFaq = useCallback(
    (params: {
      questionId: string;
      sessionCode: string;
      topicId: string;
      sectionId: string;
      questionTitle: string;
      canonicalAnswer: string;
      visibility: ContentVisibility;
      sourceLabel: string;
    }) => {
      const faqId = `faq-${Date.now()}`;
      const newFaq: FaqItem = {
        id: faqId,
        topicId: params.topicId,
        sectionId: params.sectionId,
        questionTitle: params.questionTitle.trim(),
        canonicalAnswer: params.canonicalAnswer.trim(),
        visibility: params.visibility,
        linkedQuestionIds: [params.questionId],
        sourceLabels: [params.sourceLabel],
        createdAt: Date.now(),
      };
      commitState((prev) => ({
        ...prev,
        faqs: [newFaq, ...prev.faqs],
        sessions: prev.sessions.map((s) =>
          s.code === params.sessionCode
            ? {
                ...s,
                questions: s.questions.map((q) =>
                  q.id === params.questionId ? { ...q, linkedFaqId: faqId } : q
                ),
              }
            : s
        ),
      }));
    },
    [commitState]
  );

  const linkQuestionToFaq = useCallback(
    (questionId: string, sessionCode: string, faqId: string, sourceLabel: string) => {
      commitState((prev) => ({
        ...prev,
        faqs: prev.faqs.map((f) =>
          f.id === faqId
            ? {
                ...f,
                linkedQuestionIds: f.linkedQuestionIds.includes(questionId)
                  ? f.linkedQuestionIds
                  : [...f.linkedQuestionIds, questionId],
                sourceLabels: f.sourceLabels.includes(sourceLabel)
                  ? f.sourceLabels
                  : [...f.sourceLabels, sourceLabel],
              }
            : f
        ),
        sessions: prev.sessions.map((s) =>
          s.code === sessionCode
            ? {
                ...s,
                questions: s.questions.map((q) =>
                  q.id === questionId ? { ...q, linkedFaqId: faqId } : q
                ),
              }
            : s
        ),
      }));
    },
    [commitState]
  );

  const updateFaq = useCallback(
    (faqId: string, questionTitle: string, canonicalAnswer: string, visibility: ContentVisibility) => {
      commitState((prev) => ({
        ...prev,
        faqs: prev.faqs.map((f) =>
          f.id === faqId
            ? {
                ...f,
                questionTitle: questionTitle.trim() || f.questionTitle,
                canonicalAnswer: canonicalAnswer.trim() || f.canonicalAnswer,
                visibility,
              }
            : f
        ),
      }));
    },
    [commitState]
  );

  const toggleFaqVisibility = useCallback(
    (faqId: string) => {
      commitState((prev) => ({
        ...prev,
        faqs: prev.faqs.map((f) =>
          f.id === faqId ? { ...f, visibility: f.visibility === 'public' ? 'host_only' : 'public' } : f
        ),
      }));
    },
    [commitState]
  );

  const deleteFaq = useCallback(
    (faqId: string) => {
      commitState((prev) => ({
        ...prev,
        faqs: prev.faqs.filter((f) => f.id !== faqId),
        sessions: prev.sessions.map((s) => ({
          ...s,
          questions: s.questions.map((q) =>
            q.linkedFaqId === faqId ? { ...q, linkedFaqId: undefined } : q
          ),
        })),
      }));
    },
    [commitState]
  );

  // Materials Actions (자료 송출: 이미지/영상)
  const addMaterial = useCallback(
    (params: { topicId: string; title: string; type: MediaType; url: string; caption?: string }) => {
      const id = `mat-${Date.now()}`;
      const newItem: PresentationMaterial = {
        id,
        topicId: params.topicId,
        title: params.title.trim() || '강의 자료',
        type: params.type,
        url: params.url.trim(),
        caption: params.caption?.trim() || undefined,
        createdAt: Date.now(),
      };
      commitState((prev) => ({
        ...prev,
        materials: [newItem, ...(prev.materials ?? DEFAULT_MATERIALS)],
      }));
      return newItem;
    },
    [commitState]
  );

  const updateMaterial = useCallback(
    (materialId: string, params: { title: string; type: MediaType; url: string; caption?: string }) => {
      commitState((prev) => ({
        ...prev,
        materials: (prev.materials ?? DEFAULT_MATERIALS).map((m) =>
          m.id === materialId
            ? {
                ...m,
                title: params.title.trim() || m.title,
                type: params.type,
                url: params.url.trim() || m.url,
                caption: params.caption?.trim() || undefined,
              }
            : m
        ),
      }));
    },
    [commitState]
  );

  const deleteMaterial = useCallback(
    (materialId: string) => {
      commitState((prev) => ({
        ...prev,
        materials: (prev.materials ?? DEFAULT_MATERIALS).filter((m) => m.id !== materialId),
        sessions: prev.sessions.map((s) =>
          s.presenterFocus.type === 'material' && s.presenterFocus.materialId === materialId
            ? { ...s, presenterFocus: { type: 'idle' } }
            : s
        ),
      }));
    },
    [commitState]
  );

  return {
    session,
    sessions: state.sessions,
    topics: state.topics,
    activeTopic,
    instructorProfile,
    sectionNotes: state.sectionNotes,
    faqs: state.faqs,
    materials,
    myUpvotes,
    myPollVotes,
    myQuestionIds,
    selectSession,
    selectTopic,
    resetDemo,
    createTopic,
    updateTopic,
    deleteTopic,
    addSection,
    updateSection,
    deleteSection,
    createSessionInTopic,
    createNewSession,
    toggleSessionPublic,
    updateInstructorProfile,
    updateSessionInfo,
    deleteSession,
    setActiveSection,
    addQuestion,
    toggleUpvote,
    updateQuestionStatus,
    replyToQuestion,
    deleteQuestion,
    toggleModeration,
    setPresenterFocus,
    togglePresenterTheme,
    createPoll,
    updatePoll,
    deletePoll,
    importPollToSession,
    togglePollActive,
    votePollOption,
    submitWordCloud,
    sendPaceVote,
    resetPaceVotes,
    addSectionNote,
    updateSectionNote,
    toggleNoteVisibility,
    deleteSectionNote,
    promoteQuestionToFaq,
    linkQuestionToFaq,
    updateFaq,
    toggleFaqVisibility,
    deleteFaq,
    addMaterial,
    updateMaterial,
    deleteMaterial,
  };
}
