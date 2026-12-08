import { useState } from 'react';
import type { AskQSession, FaqItem, SectionNote, Topic, ViewMode } from '../types/askq';
import { ActionMenu } from './ActionMenu';
import { IconFileText, IconMonitor, IconUsers } from './Icons';

interface InstructorHubViewProps {
  topics: Topic[];
  activeTopic: Topic;
  sessions: AskQSession[];
  sectionNotes: SectionNote[];
  faqs: FaqItem[];
  defaultHostName: string;
  onSelectTopic: (topicId: string) => void;
  onSelectSession: (code: string) => boolean;
  onToggleSessionPublic: (code: string) => void;
  onUpdateSessionInfo: (
    code: string,
    params: { title: string; organizationName: string; hostName: string; isPublic: boolean }
  ) => void;
  onDeleteSession: (code: string) => void;
  onCreateTopic: (title: string, description: string, sections?: string[]) => void;
  onUpdateTopic: (topicId: string, title: string, description: string) => void;
  onDeleteTopic: (topicId: string) => void;
  onCreateSessionInTopic: (params: {
    topicId: string;
    title: string;
    organizationName: string;
    hostName: string;
    isPublic: boolean;
    enabledSectionIds?: string[];
  }) => void;
  onNavigate: (view: ViewMode) => void;
}

export function InstructorHubView({
  topics,
  activeTopic,
  sessions,
  sectionNotes,
  faqs,
  defaultHostName,
  onSelectTopic,
  onSelectSession,
  onToggleSessionPublic,
  onUpdateSessionInfo,
  onDeleteSession,
  onCreateTopic,
  onUpdateTopic,
  onDeleteTopic,
  onCreateSessionInTopic,
  onNavigate,
}: InstructorHubViewProps) {
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);

  // 주제 수정 모달
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editTopicTitle, setEditTopicTitle] = useState('');
  const [editTopicDesc, setEditTopicDesc] = useState('');

  // 새 주제 폼
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicDesc, setNewTopicDesc] = useState('');
  const [newTopicSections, setNewTopicSections] = useState('Sec 1. 개념과 원리, Sec 2. 실무 적용, Sec 3. 요약 및 Q&A');

  // 새 회차 폼
  const [orgName, setOrgName] = useState('');
  const [sessionTitle, setSessionTitle] = useState('');
  const [hostName, setHostName] = useState(defaultHostName);
  const [isPublic, setIsPublic] = useState(true);
  const [selectedSections, setSelectedSections] = useState<string[]>(
    activeTopic.sections.map((s) => s.id)
  );

  // 회차(강의실) 정보 수정 모달
  const [editingSessionCode, setEditingSessionCode] = useState<string | null>(null);
  const [editSessTitle, setEditSessTitle] = useState('');
  const [editSessOrg, setEditSessOrg] = useState('');
  const [editSessHost, setEditSessHost] = useState('');
  const [editSessPublic, setEditSessPublic] = useState(true);

  const topicSessions = sessions.filter((s) => s.topicId === activeTopic.id);
  const topicFaqCount = faqs.filter((f) => f.topicId === activeTopic.id).length;
  const topicNoteCount = sectionNotes.filter((n) => n.topicId === activeTopic.id).length;
  const totalQuestionsInTopic = topicSessions.reduce((acc, s) => acc + s.questions.length, 0);

  const handleOpenSessionModal = () => {
    setSelectedSections(activeTopic.sections.map((s) => s.id));
    setSessionTitle(`${activeTopic.title.split(':')[0]} 특강`);
    setHostName(defaultHostName);
    setShowSessionModal(true);
  };

  const handleCreateTopicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle.trim()) return;
    const secs = newTopicSections
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onCreateTopic(newTopicTitle, newTopicDesc, secs);
    setNewTopicTitle('');
    setNewTopicDesc('');
    setShowTopicModal(false);
  };

  const handleCreateSessionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim()) return;
    onCreateSessionInTopic({
      topicId: activeTopic.id,
      title: sessionTitle.trim() || `${orgName.trim()} ${activeTopic.title}`,
      organizationName: orgName,
      hostName,
      isPublic,
      enabledSectionIds: selectedSections,
    });
    setOrgName('');
    setSessionTitle('');
    setShowSessionModal(false);
    onNavigate('host');
  };

  return (
    <div className="hub-shell">
      <div className="hub-layout">
        {/* 좌측 사이드바: 주제(커리큘럼) 라운드 리스트 */}
        <aside className="card hub-sidebar">
          <div className="sidebar-card-header">
            <h2>주제 (커리큘럼)</h2>
            <button
              type="button"
              className="btn btn-primary btn-xs"
              onClick={() => setShowTopicModal(true)}
            >
              + 새 주제
            </button>
          </div>
          <div className="rounded-list">
            {topics.map((topic) => {
              const count = sessions.filter((s) => s.topicId === topic.id).length;
              const isSelected = topic.id === activeTopic.id;
              return (
                <div
                  key={topic.id}
                  className={`rounded-list-item section-list-item ${isSelected ? 'active' : ''}`}
                >
                  <button
                    type="button"
                    className="section-select-btn"
                    onClick={() => onSelectTopic(topic.id)}
                  >
                    <strong className="room-item-title">{topic.title}</strong>
                    <span className="muted-text-xs">
                      {count}개 회차 · {topic.sections.length}개 섹션
                    </span>
                  </button>
                  <ActionMenu
                    ariaLabel="주제 설정"
                    onEdit={() => {
                      setEditingTopicId(topic.id);
                      setEditTopicTitle(topic.title);
                      setEditTopicDesc(topic.description);
                    }}
                    onDelete={() => onDeleteTopic(topic.id)}
                  />
                </div>
              );
            })}
          </div>
        </aside>

        {/* 우측 메인: 선택한 주제의 회차(기관) 관리 & 비교 요약 */}
        <section className="hub-main">
          <header className="card hub-header">
            <div>
              <div className="btn-row">
                <span className="code-badge">주제 통합 관리</span>
                <span className="tag-pill">섹션 {activeTopic.sections.length}개</span>
                <span className="tag-pill">요점 {topicNoteCount}건</span>
                <span className="tag-pill">공식 FAQ {topicFaqCount}건</span>
              </div>
              <h1>{activeTopic.title}</h1>
              <p className="muted-text">{activeTopic.description}</p>
            </div>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onNavigate('knowledge')}
              >
                <IconFileText className="icon-sm" />
                지식 허브 (섹션·요점·FAQ)
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleOpenSessionModal}
              >
                + 이 주제로 새 회차 열기
              </button>
            </div>
          </header>

          {/* 주제 전체 누적 인사이트 요약 */}
          <div className="hub-stats-grid">
            <div className="card stat-card">
              <span className="muted-text-xs">누적 진행 회차</span>
              <strong className="stat-val">{topicSessions.length}회</strong>
            </div>
            <div className="card stat-card">
              <span className="muted-text-xs">총 수집 질문</span>
              <strong className="stat-val">{totalQuestionsInTopic}건</strong>
            </div>
            <div className="card stat-card">
              <span className="muted-text-xs">정리된 FAQ · 요점</span>
              <strong className="stat-val">{topicFaqCount + topicNoteCount}건</strong>
            </div>
          </div>

          {/* 회차(기관별 세션) 목록 */}
          <div className="card hub-sessions-card">
            <div className="sidebar-card-header">
              <h2>기관 · 회차별 강의실 목록</h2>
              <span className="muted-text-xs">
                회차별 공개/비공개(C안)를 전환하거나 컨트롤러로 바로 이동하세요.
              </span>
            </div>

            {topicSessions.length === 0 ? (
              <div className="empty-state">
                <p>아직 이 주제로 열린 회차가 없습니다. 새 회차를 열어보세요!</p>
              </div>
            ) : (
              <div className="session-cards-list">
                {topicSessions.map((s) => {
                  const totalPace = s.pace.good + s.pace.fast + s.pace.confused;
                  const goodPct = totalPace > 0 ? Math.round((s.pace.good / totalPace) * 100) : 0;
                  return (
                    <article key={s.code} className="session-row-card">
                      <div className="session-row-info">
                        <div className="btn-row">
                          <span className="code-badge">{s.code}</span>
                          <span className="tag-pill">{s.organizationName}</span>
                          <span
                            className={`visibility-pill ${s.isPublic ? 'public' : 'private'}`}
                          >
                            {s.isPublic ? '공개 강의실' : '비공개 (코드 전용)'}
                          </span>
                        </div>
                        <h3>{s.title}</h3>
                        <div className="session-row-metrics">
                          <span>강사: {s.hostName}</span>
                          <span>
                            <IconUsers className="icon-xs" /> {s.participantCount}명
                          </span>
                          <span>질문 {s.questions.length}건</span>
                          <span>설문 {s.polls.length}건</span>
                          <span>이해도 긍정 {goodPct}%</span>
                        </div>
                      </div>

                      <div className="session-row-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => onToggleSessionPublic(s.code)}
                        >
                          {s.isPublic ? '비공개로 전환' : '공개로 전환'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            onSelectSession(s.code);
                            onNavigate('host');
                          }}
                        >
                          <IconMonitor className="icon-xs" />
                          컨트롤러 열기
                        </button>
                        <ActionMenu
                          ariaLabel="강의실 설정"
                          onEdit={() => {
                            setEditingSessionCode(s.code);
                            setEditSessTitle(s.title);
                            setEditSessOrg(s.organizationName);
                            setEditSessHost(s.hostName);
                            setEditSessPublic(s.isPublic);
                          }}
                          onDelete={() => onDeleteSession(s.code)}
                        />
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* 새 주제 모달 */}
      {showTopicModal && (
        <div className="modal-backdrop" onClick={() => setShowTopicModal(false)}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>새 강의 주제 만들기</h2>
            <form onSubmit={handleCreateTopicSubmit} className="stack-form">
              <label className="field-label">
                주제 제목
                <input
                  type="text"
                  className="input"
                  placeholder="예: B주제: 데이터 기반 의사결정"
                  value={newTopicTitle}
                  onChange={(e) => setNewTopicTitle(e.target.value)}
                />
              </label>
              <label className="field-label">
                주제 설명
                <input
                  type="text"
                  className="input"
                  placeholder="커리큘럼 대상 및 핵심 목표"
                  value={newTopicDesc}
                  onChange={(e) => setNewTopicDesc(e.target.value)}
                />
              </label>
              <label className="field-label">
                초기 세부 섹션 (쉼표로 구분)
                <input
                  type="text"
                  className="input"
                  value={newTopicSections}
                  onChange={(e) => setNewTopicSections(e.target.value)}
                />
              </label>
              <div className="btn-row end">
                <button type="button" className="btn btn-ghost" onClick={() => setShowTopicModal(false)}>
                  취소
                </button>
                <button type="submit" className="btn btn-primary" disabled={!newTopicTitle.trim()}>
                  주제 생성
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 주제 수정 모달 */}
      {editingTopicId && (
        <div className="modal-backdrop" onClick={() => setEditingTopicId(null)}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>주제 (커리큘럼) 수정</h2>
            <form
              className="stack-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!editTopicTitle.trim()) return;
                onUpdateTopic(editingTopicId, editTopicTitle, editTopicDesc);
                setEditingTopicId(null);
              }}
            >
              <label className="field-label">
                주제 제목
                <input
                  type="text"
                  className="input"
                  value={editTopicTitle}
                  onChange={(e) => setEditTopicTitle(e.target.value)}
                  placeholder="주제 제목을 입력하세요"
                />
              </label>
              <label className="field-label">
                주제 설명
                <textarea
                  className="textarea"
                  rows={3}
                  value={editTopicDesc}
                  onChange={(e) => setEditTopicDesc(e.target.value)}
                  placeholder="커리큘럼 대상 및 핵심 목표"
                />
              </label>
              <div className="btn-row end">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setEditingTopicId(null)}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!editTopicTitle.trim()}
                >
                  저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 회차(강의실) 정보 수정 모달 */}
      {editingSessionCode && (
        <div className="modal-backdrop" onClick={() => setEditingSessionCode(null)}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>강의실(회차) 정보 수정</h2>
            <form
              className="stack-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!editSessTitle.trim()) return;
                onUpdateSessionInfo(editingSessionCode, {
                  title: editSessTitle,
                  organizationName: editSessOrg,
                  hostName: editSessHost,
                  isPublic: editSessPublic,
                });
                setEditingSessionCode(null);
              }}
            >
              <label className="field-label">
                강의실 제목
                <input
                  type="text"
                  className="input"
                  value={editSessTitle}
                  onChange={(e) => setEditSessTitle(e.target.value)}
                  autoFocus
                />
              </label>
              <label className="field-label">
                대상 기관 / 기수명
                <input
                  type="text"
                  className="input"
                  value={editSessOrg}
                  onChange={(e) => setEditSessOrg(e.target.value)}
                />
              </label>
              <label className="field-label">
                담당 강사명
                <input
                  type="text"
                  className="input"
                  value={editSessHost}
                  onChange={(e) => setEditSessHost(e.target.value)}
                />
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={editSessPublic}
                  onChange={(e) => setEditSessPublic(e.target.checked)}
                />
                공개 강의실 목록에 노출 (체크 해제 시 코드 전용 비공개)
              </label>
              <div className="btn-row end">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setEditingSessionCode(null)}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!editSessTitle.trim()}
                >
                  저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 이 주제로 새 회차 열기 모달 */}
      {showSessionModal && (
        <div className="modal-backdrop" onClick={() => setShowSessionModal(false)}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>새 회차(기관별 강의실) 열기</h2>
            <p className="muted-text">
              선택한 주제(<strong>{activeTopic.title}</strong>)의 세부 섹션 구성을 가져옵니다.
            </p>
            <form onSubmit={handleCreateSessionSubmit} className="stack-form">
              <label className="field-label">
                대상 기관 / 기수명
                <input
                  type="text"
                  className="input"
                  placeholder="예: C사 임원진 / 서울대 특강"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                />
              </label>
              <label className="field-label">
                강의실 제목
                <input
                  type="text"
                  className="input"
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                />
              </label>
              <label className="field-label">
                강사명
                <input
                  type="text"
                  className="input"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                />
              </label>

              <div className="field-label">
                이번 회차에 활성화할 세부 섹션
                <div className="section-checkbox-list">
                  {activeTopic.sections.map((sec) => {
                    const checked = selectedSections.includes(sec.id);
                    return (
                      <label key={sec.id} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedSections((prev) =>
                              checked ? prev.filter((id) => id !== sec.id) : [...prev, sec.id]
                            )
                          }
                        />
                        {sec.title}
                      </label>
                    );
                  })}
                </div>
              </div>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                />
                공개 강의실 목록에 노출 (체크 해제 시 코드 전용 비공개)
              </label>

              <div className="btn-row end">
                <button type="button" className="btn btn-ghost" onClick={() => setShowSessionModal(false)}>
                  취소
                </button>
                <button type="submit" className="btn btn-primary" disabled={!orgName.trim()}>
                  강의실 생성 및 입장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
