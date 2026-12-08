import { useState } from 'react';
import type { AskQSession, Topic, ViewMode } from '../types/askq';
import { IconSparkles, IconUsers } from './Icons';

interface LandingViewProps {
  session: AskQSession;
  sessions: AskQSession[];
  topics: Topic[];
  onNavigate: (view: ViewMode) => void;
  onSelectSession: (code: string) => boolean;
  onResetDemo: () => void;
}

export function LandingView({
  session,
  sessions,
  topics,
  onNavigate,
  onSelectSession,
  onResetDemo,
}: LandingViewProps) {
  const [joinCode, setJoinCode] = useState(session.code);
  const [joinError, setJoinError] = useState('');

  const publicSessions = sessions.filter((s) => s.isPublic);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.replace(/\s+/g, '');
    if (!cleaned) {
      setJoinError('세션 코드를 입력해 주세요.');
      return;
    }
    const ok = onSelectSession(cleaned);
    if (!ok) {
      setJoinError('일치하는 강의실 코드가 없습니다. (데모 비공개 코드: 731-204)');
      return;
    }
    setJoinError('');
    onNavigate('guest');
  };

  const handleEnterPublicRoom = (code: string) => {
    onSelectSession(code);
    onNavigate('guest');
  };

  return (
    <div className="landing-container student-only">
      <div className="landing-hero">
        <div className="badge-pill">
          <IconSparkles className="icon-sm" />
          <span>실시간 강의 Q&amp;A · 설문 · 요점 자료</span>
        </div>
        <h1>
          강의 중 끊김 없는 소통,
          <br />
          <span className="gradient-text">AskQ</span>로 더 선명하게
        </h1>
        <p className="landing-subtitle">
          로그인 없이 6자리 입장 코드를 입력하거나, 아래 공개 강의실 목록에서 원하는 강의를
          선택해 바로 참여하세요.
        </p>
      </div>

      <section className="card landing-card student-entry-card">
        <div className="card-header-icon guest-accent">
          <IconUsers className="icon-md" />
        </div>
        <h2>강의실 입장하기</h2>
        <p className="muted-text">
          비공개 강의실은 안내받은 6자리 코드를 입력하고, 공개 강의실은 리스트에서 바로 선택할 수
          있습니다.
        </p>

        <form onSubmit={handleJoin} className="stack-form">
          <label className="field-label">
            세션 코드 직접 입력 (공개 · 비공개 모두 가능)
            <div className="btn-row">
              <input
                type="text"
                className="input code-input flex-1"
                placeholder="예: 482-910 또는 731-204"
                value={joinCode}
                onChange={(e) => {
                  setJoinCode(e.target.value);
                  setJoinError('');
                }}
              />
              <button type="submit" className="btn btn-primary btn-lg">
                입장
              </button>
            </div>
          </label>
          {joinError && <p className="error-text">{joinError}</p>}
        </form>

        <div className="public-room-section">
          <div className="public-room-header">
            <span>현재 열린 공개 강의실 ({publicSessions.length})</span>
            <span className="muted-text-xs">비공개 예시: 731-204</span>
          </div>
          <div className="rounded-list">
            {publicSessions.map((room) => {
              const topic = topics.find((t) => t.id === room.topicId);
              return (
                <button
                  key={room.code}
                  type="button"
                  className={`rounded-list-item ${room.code === session.code ? 'active' : ''}`}
                  onClick={() => handleEnterPublicRoom(room.code)}
                >
                  <div className="room-item-main">
                    <div className="room-item-badges">
                      <span className="code-badge">{room.code}</span>
                      <span className="tag-pill">{room.organizationName}</span>
                      {topic && <span className="muted-text-xs">{topic.title}</span>}
                    </div>
                    <strong className="room-item-title">{room.title}</strong>
                    <span className="muted-text-xs">
                      {room.hostName} · {room.participantCount}명 참여 중
                    </span>
                  </div>
                  <span className="room-enter-pill">입장 →</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="landing-reset-row">
        <button type="button" className="btn btn-ghost btn-xs" onClick={onResetDemo}>
          데모 데이터 초기화
        </button>
      </div>
    </div>
  );
}
