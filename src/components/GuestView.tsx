import { useState } from 'react';
import type { AskQSession, FaqItem, PaceVotes, SectionNote, Topic } from '../types/askq';
import { CustomSelect } from './CustomSelect';
import {
  IconBarChart,
  IconBookmark,
  IconFastForward,
  IconFileText,
  IconHelpCircle,
  IconMic,
  IconSend,
  IconThumbUp,
} from './Icons';

interface GuestViewProps {
  session: AskQSession;
  sessions: AskQSession[];
  topic?: Topic;
  sectionNotes: SectionNote[];
  faqs: FaqItem[];
  myUpvotes: string[];
  myPollVotes: Record<string, string>;
  myQuestionIds: string[];
  onSelectSession: (code: string) => boolean;
  onAddQuestion: (content: string, author: string, isAnonymous: boolean, sectionId?: string) => void;
  onToggleUpvote: (questionId: string) => void;
  onVotePollOption: (pollId: string, optionId: string) => void;
  onSubmitWordCloud: (pollId: string, word: string) => void;
  onSendPaceVote: (type: keyof PaceVotes) => void;
}

export function GuestView({
  session,
  sessions,
  topic,
  sectionNotes,
  faqs,
  myUpvotes,
  myPollVotes,
  myQuestionIds,
  onSelectSession,
  onAddQuestion,
  onToggleUpvote,
  onVotePollOption,
  onSubmitWordCloud,
  onSendPaceVote,
}: GuestViewProps) {
  const [nickname, setNickname] = useState('박정훈');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [questionText, setQuestionText] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState(session.activeSectionId ?? '');
  const [sortBy, setSortBy] = useState<'popular' | 'latest'>('popular');
  const [onlyMine, setOnlyMine] = useState(false);
  const [wordInput, setWordInput] = useState('');
  const [paceToast, setPaceToast] = useState('');
  const [showSectionMaterials, setShowSectionMaterials] = useState(false);

  const availableRooms = sessions.filter((s) => s.isPublic || s.code === session.code);
  const enabledSections = (topic?.sections ?? []).filter(
    (sec) => session.enabledSectionIds.length === 0 || session.enabledSectionIds.includes(sec.id)
  );
  const activeSection = enabledSections.find((s) => s.id === session.activeSectionId);

  const publicNotesForActive = sectionNotes.filter(
    (n) => n.visibility === 'public' && n.sectionId === activeSection?.id
  );
  const publicFaqsForActive = faqs.filter(
    (f) => f.visibility === 'public' && f.sectionId === activeSection?.id
  );

  const activePoll = session.polls.find((p) => p.isActive);
  const focusQuestionId =
    session.presenterFocus.type === 'question' ? session.presenterFocus.questionId : null;
  const spotlightQuestion = focusQuestionId
    ? session.questions.find((q) => q.id === focusQuestionId)
    : undefined;

  const visibleQuestions = [...session.questions]
    .filter((q) => q.status !== 'pending_approval')
    .filter((q) => (onlyMine ? myQuestionIds.includes(q.id) : true))
    .sort((a, b) => {
      if (a.status === 'answering' && b.status !== 'answering') return -1;
      if (b.status === 'answering' && a.status !== 'answering') return 1;
      return sortBy === 'popular' ? b.upvotes - a.upvotes : b.createdAt - a.createdAt;
    });

  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    onAddQuestion(questionText, nickname, isAnonymous, selectedSectionId || session.activeSectionId);
    setQuestionText('');
  };

  const handlePaceClick = (type: keyof PaceVotes, label: string) => {
    onSendPaceVote(type);
    setPaceToast(`'${label}' 신호를 강사님께 보냈습니다.`);
    setTimeout(() => setPaceToast(''), 2200);
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case 'answering':
        return { text: '답변 중', cls: 'status-answering' };
      case 'answered':
        return { text: '답변 완료', cls: 'status-answered' };
      case 'deferred':
        return { text: '강의 후 답변', cls: 'status-deferred' };
      default:
        return null;
    }
  };

  return (
    <div className="guest-shell">
      {/* 강의 정보 & 강의실 전환 헤더 */}
      <header className="card guest-header">
        <div className="guest-header-top">
          <div className="btn-row">
            <span className="code-badge">코드 {session.code}</span>
            <span className="tag-pill">{session.isPublic ? '공개' : '비공개'}</span>
          </div>
          <CustomSelect
            value={session.code}
            onChange={(code) => onSelectSession(code)}
            ariaLabel="강의실 전환"
            options={availableRooms.map((r) => ({
              value: r.code,
              label: `${r.organizationName} (${r.code})`,
            }))}
          />
        </div>
        <h1 className="guest-title">{session.title}</h1>
        <div className="guest-sub-row">
          <span className="muted-text">{session.hostName}</span>
          <span className="live-dot">
            <span className="live-pulse" aria-hidden="true" />
            LIVE · {session.participantCount}명
          </span>
        </div>

        {/* 현재 진행 중인 세부 섹션 & 요점/FAQ 보기 */}
        {activeSection && (
          <div className="active-section-bar">
            <div>
              <span className="muted-text-xs">현재 진행 섹션</span>
              <div className="active-section-name">{activeSection.title}</div>
            </div>
            {(publicNotesForActive.length > 0 || publicFaqsForActive.length > 0) && (
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={() => setShowSectionMaterials((v) => !v)}
              >
                {showSectionMaterials
                  ? '요점·FAQ 닫기'
                  : `요점·FAQ (${publicNotesForActive.length + publicFaqsForActive.length})`}
              </button>
            )}
          </div>
        )}

        {showSectionMaterials && activeSection && (
          <div className="guest-materials-drawer">
            {publicNotesForActive.map((n) => (
              <div key={n.id} className="material-mini-card">
                <strong className="inline-icon-row">
                  <IconFileText className="icon-xs" />
                  {n.title}
                </strong>
                <p>{n.content}</p>
              </div>
            ))}
            {publicFaqsForActive.map((f) => (
              <div key={f.id} className="material-mini-card faq">
                <strong className="inline-icon-row">
                  <IconBookmark className="icon-xs" />
                  FAQ: {f.questionTitle}
                </strong>
                <p>{f.canonicalAnswer}</p>
              </div>
            ))}
          </div>
        )}
      </header>

      {/* 진행 중인 설문 배너 */}
      {activePoll && (
        <section className="card guest-poll-banner">
          <div className="banner-kicker inline-icon-row">
            <IconBarChart className="icon-xs" />
            실시간 설문 진행 중
          </div>
          <h2 className="guest-poll-title">{activePoll.title}</h2>

          {activePoll.type === 'wordcloud' ? (
            <form
              className="wordcloud-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!wordInput.trim()) return;
                onSubmitWordCloud(activePoll.id, wordInput);
                setWordInput('');
              }}
            >
              <input
                type="text"
                className="input"
                placeholder="핵심 키워드 1단어 입력..."
                value={wordInput}
                onChange={(e) => setWordInput(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                제출
              </button>
              {myPollVotes[activePoll.id] && (
                <p className="submitted-note">제출 완료: “{myPollVotes[activePoll.id]}”</p>
              )}
            </form>
          ) : (
            <div className="guest-poll-options">
              {activePoll.options.map((opt) => {
                const picked = myPollVotes[activePoll.id] === opt.id;
                const pct =
                  activePoll.totalVotes > 0
                    ? Math.round((opt.votes / activePoll.totalVotes) * 100)
                    : 0;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`poll-option-btn ${picked ? 'picked' : ''}`}
                    onClick={() => onVotePollOption(activePoll.id, opt.id)}
                  >
                    <span className="poll-opt-text">{opt.label}</span>
                    {myPollVotes[activePoll.id] && (
                      <span className="poll-opt-pct">{pct}%</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 현재 답변 중인 질문 하이라이트 */}
      {!activePoll && spotlightQuestion && (
        <section className="card guest-spotlight-banner">
          <div className="banner-kicker inline-icon-row">
            <IconMic className="icon-xs" />
            강사가 답변 중인 질문
          </div>
          <p className="spotlight-mini-text">“{spotlightQuestion.content}”</p>
        </section>
      )}

      {/* 질문 작성 카드 */}
      <section className="card composer-card">
        <form onSubmit={handleSubmitQuestion}>
          <textarea
            className="textarea"
            rows={3}
            placeholder="수업 중 궁금한 점을 편하게 남겨주세요. (유사한 질문이 있다면 아래에서 공감 버튼을 눌러주세요!)"
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
          />
          <div className="composer-options">
            <CustomSelect
              value={selectedSectionId || session.activeSectionId || ''}
              onChange={setSelectedSectionId}
              ariaLabel="세부 섹션 선택"
              options={[
                { value: '', label: '세부 섹션 선택' },
                ...enabledSections.map((sec) => ({ value: sec.id, label: sec.title })),
              ]}
            />

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
              />
              익명으로 질문
            </label>

            {!isAnonymous && (
              <input
                type="text"
                className="input input-sm nickname-input"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="닉네임"
              />
            )}
          </div>
          <div className="composer-submit-row">
            <span className="muted-text-xs">
              {session.moderationEnabled
                ? '※ 강사 승인 후 목록에 공개됩니다.'
                : '※ 등록 즉시 실시간 보드에 반영됩니다.'}
            </span>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!questionText.trim()}
            >
              <IconSend className="icon-sm" />
              질문 등록
            </button>
          </div>
        </form>
      </section>

      {/* 질문 피드 */}
      <section className="guest-feed">
        <div className="feed-toolbar">
          <div className="tab-group">
            <button
              type="button"
              className={`tab-btn ${sortBy === 'popular' ? 'active' : ''}`}
              onClick={() => setSortBy('popular')}
            >
              공감순
            </button>
            <button
              type="button"
              className={`tab-btn ${sortBy === 'latest' ? 'active' : ''}`}
              onClick={() => setSortBy('latest')}
            >
              최신순
            </button>
          </div>
          <button
            type="button"
            className={`chip-toggle ${onlyMine ? 'active' : ''}`}
            onClick={() => setOnlyMine((v) => !v)}
          >
            내 질문만 ({myQuestionIds.length})
          </button>
        </div>

        {visibleQuestions.length === 0 ? (
          <div className="card empty-state">
            <p>아직 등록된 질문이 없습니다. 첫 번째 질문을 남겨보세요!</p>
          </div>
        ) : (
          <div className="question-list">
            {visibleQuestions.map((q) => {
              const upvoted = myUpvotes.includes(q.id);
              const badge = statusLabel(q.status);
              return (
                <article
                  key={q.id}
                  className={`card q-card ${q.status === 'answering' ? 'q-answering' : ''}`}
                >
                  <div className="q-card-body">
                    <div className="q-meta-row">
                      <span className="q-author">{q.isAnonymous ? '익명' : q.author}</span>
                      {q.tag && <span className="tag-pill">{q.tag}</span>}
                      {badge && <span className={`status-pill ${badge.cls}`}>{badge.text}</span>}
                      {q.linkedFaqId && <span className="faq-linked-pill">FAQ 연결됨</span>}
                    </div>
                    <p className="q-content">{q.content}</p>
                    {q.hostReply && (
                      <div className="host-reply-box">
                        <strong>강사 답변:</strong> {q.hostReply}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className={`upvote-btn ${upvoted ? 'upvoted' : ''}`}
                    onClick={() => onToggleUpvote(q.id)}
                    aria-label="질문 공감"
                  >
                    <IconThumbUp className="icon-sm" />
                    <span>{q.upvotes}</span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 하단 고정 이해도 온도계 */}
      <div className="pace-dock">
        {paceToast && <div className="pace-toast">{paceToast}</div>}
        <div className="pace-dock-inner">
          <span className="pace-dock-label">지금 이해도</span>
          <div className="pace-btn-group">
            <button
              type="button"
              className="pace-btn inline-icon-row"
              onClick={() => handlePaceClick('good', '이해됨')}
            >
              <IconThumbUp className="icon-xs" />
              이해됨
            </button>
            <button
              type="button"
              className="pace-btn inline-icon-row"
              onClick={() => handlePaceClick('fast', '빨라요')}
            >
              <IconFastForward className="icon-xs" />
              빨라요
            </button>
            <button
              type="button"
              className="pace-btn inline-icon-row"
              onClick={() => handlePaceClick('confused', '다시 설명')}
            >
              <IconHelpCircle className="icon-xs" />
              다시 설명
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
