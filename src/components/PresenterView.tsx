import type { AskQSession, PresentationMaterial, ViewMode } from '../types/askq';
import { IconSunMoon, IconThumbUp } from './Icons';
import { QRCodeCard } from './QRCodeCard';

interface PresenterViewProps {
  session: AskQSession;
  materials: PresentationMaterial[];
  onToggleTheme: () => void;
  onNavigate: (view: ViewMode) => void;
}

export function PresenterView({
  session,
  materials,
  onToggleTheme,
  onNavigate,
}: PresenterViewProps) {
  const isDark = session.presenterTheme === 'dark';

  const focusQuestionId =
    session.presenterFocus.type === 'question' ? session.presenterFocus.questionId : null;
  const focusPollId =
    session.presenterFocus.type === 'poll' ? session.presenterFocus.pollId : null;
  const focusMaterialId =
    session.presenterFocus.type === 'material' ? session.presenterFocus.materialId : null;

  const focusedQuestion = focusQuestionId
    ? session.questions.find((q) => q.id === focusQuestionId)
    : undefined;

  const focusedPoll = focusPollId
    ? session.polls.find((p) => p.id === focusPollId)
    : undefined;

  const focusedMaterial = focusMaterialId
    ? materials.find((m) => m.id === focusMaterialId)
    : undefined;

  const topQuestions = [...session.questions]
    .filter((q) => q.status === 'waiting' || q.status === 'answering')
    .sort((a, b) => b.upvotes - a.upvotes)
    .slice(0, 3);

  const wordCloudEntries = focusedPoll
    ? Object.entries(focusedPoll.wordEntries).sort((a, b) => b[1] - a[1])
    : [];
  const maxWordCount = wordCloudEntries[0]?.[1] ?? 1;

  return (
    <div className={`presenter-shell ${isDark ? 'theme-dark' : 'theme-light'}`}>
      {/* 상단 바 */}
      <header className="presenter-header">
        <div>
          <span className="presenter-badge">LIVE SESSION</span>
          <h1 className="presenter-title">{session.title}</h1>
        </div>
        <div className="presenter-join-pill">
          <QRCodeCard code={session.code} size={72} />
          <div>
            <div className="join-label">질문 · 설문 참여 코드</div>
            <div className="join-code">{session.code}</div>
            <div className="join-sub">{session.participantCount}명 참여 중</div>
          </div>
        </div>
      </header>

      {/* 메인 스테이지 */}
      <main className="presenter-stage">
        {focusedQuestion ? (
          <div className="spotlight-card">
            <div className="spotlight-meta">
              <span className="spotlight-status">현재 답변 중인 질문</span>
              {focusedQuestion.tag && <span className="tag-pill">{focusedQuestion.tag}</span>}
              {focusedQuestion.clusterLabel && (
                <span className="cluster-pill">묶음: {focusedQuestion.clusterLabel}</span>
              )}
            </div>
            <p className="spotlight-content">“{focusedQuestion.content}”</p>
            <div className="spotlight-footer">
              <span className="spotlight-author">
                {focusedQuestion.isAnonymous ? '익명 수강생' : focusedQuestion.author}
              </span>
              <span className="spotlight-upvotes">
                <IconThumbUp className="icon-md" />
                {focusedQuestion.upvotes}명 공감
              </span>
            </div>
          </div>
        ) : focusedPoll ? (
          <div className="spotlight-card poll-stage">
            <div className="spotlight-meta">
              <span className="spotlight-status">
                {focusedPoll.isActive ? '실시간 설문 진행 중' : '설문 결과'}
              </span>
              <span className="tag-pill">{focusedPoll.totalVotes}명 응답</span>
            </div>
            <h2 className="poll-stage-title">{focusedPoll.title}</h2>

            {focusedPoll.type === 'wordcloud' ? (
              <div className="wordcloud-canvas">
                {wordCloudEntries.length === 0 ? (
                  <p className="muted-text">첫 번째 키워드 응답을 기다리고 있습니다...</p>
                ) : (
                  wordCloudEntries.map(([word, count], idx) => {
                    const ratio = count / maxWordCount;
                    const fontSize = 1.2 + ratio * 2.2;
                    return (
                      <span
                        key={word}
                        className={`word-chip color-${idx % 5}`}
                        style={{ fontSize: `${fontSize}rem` }}
                      >
                        {word}
                        <small> ({count})</small>
                      </span>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="poll-bars">
                {focusedPoll.options.map((opt) => {
                  const pct =
                    focusedPoll.totalVotes > 0
                      ? Math.round((opt.votes / focusedPoll.totalVotes) * 100)
                      : 0;
                  return (
                    <div key={opt.id} className="poll-bar-row">
                      <div className="poll-bar-label">
                        <span>
                          {opt.label}
                          {!focusedPoll.isActive && opt.isCorrect && (
                            <strong className="correct-badge"> 정답</strong>
                          )}
                        </span>
                        <span>
                          {pct}% ({opt.votes}명)
                        </span>
                      </div>
                      <div className="poll-bar-track">
                        <div className="poll-bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : focusedMaterial ? (
          <div className="spotlight-card material-stage">
            <div className="spotlight-meta">
              <span className="spotlight-status">
                자료 송출 ({focusedMaterial.type === 'image' ? '이미지' : '영상'})
              </span>
              <span className="tag-pill">{focusedMaterial.title}</span>
            </div>
            <div className="presenter-media-frame">
              {focusedMaterial.type === 'image' ? (
                <img
                  src={focusedMaterial.url}
                  alt={focusedMaterial.title}
                  className="presenter-media-el"
                />
              ) : (
                <video
                  src={focusedMaterial.url}
                  controls
                  autoPlay
                  playsInline
                  className="presenter-media-el"
                />
              )}
            </div>
            {focusedMaterial.caption && (
              <p className="presenter-media-caption">{focusedMaterial.caption}</p>
            )}
          </div>
        ) : (
          <div className="presenter-idle">
            <h2>지금 궁금한 점을 자유롭게 질문해 주세요!</h2>
            <p>우측 상단 코드 또는 QR로 입장해 질문에 공감을 눌러주세요.</p>

            {topQuestions.length > 0 && (
              <div className="idle-top-list">
                <h3>현재 인기 질문 TOP {topQuestions.length}</h3>
                {topQuestions.map((q) => (
                  <div key={q.id} className="idle-q-item">
                    <span className="idle-q-votes inline-icon-row">
                      <IconThumbUp className="icon-sm" />
                      {q.upvotes}
                    </span>
                    <span className="idle-q-text">{q.content}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* 하단 플로팅 컨트롤 */}
      <footer className="presenter-controls">
        <button type="button" className="btn btn-outline btn-sm" onClick={onToggleTheme}>
          <IconSunMoon className="icon-sm" />
          {isDark ? '라이트 테마' : '다크 테마'}
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate('host')}>
          강사 컨트롤러로 돌아가기
        </button>
      </footer>
    </div>
  );
}
