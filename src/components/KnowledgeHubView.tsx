import { useState } from 'react';
import type {
  AskQSession,
  ContentVisibility,
  FaqItem,
  Question,
  SectionNote,
  Topic,
} from '../types/askq';
import { ActionMenu } from './ActionMenu';
import { CustomSelect } from './CustomSelect';
import { IconFileText, IconPlus, IconThumbUp } from './Icons';

interface KnowledgeHubViewProps {
  topics: Topic[];
  activeTopic: Topic;
  sessions: AskQSession[];
  sectionNotes: SectionNote[];
  faqs: FaqItem[];
  onSelectTopic: (topicId: string) => void;
  onAddSection: (topicId: string, title: string) => void;
  onUpdateSection: (topicId: string, sectionId: string, title: string) => void;
  onDeleteSection: (topicId: string, sectionId: string) => void;
  onAddSectionNote: (
    topicId: string,
    sectionId: string,
    title: string,
    content: string,
    visibility: ContentVisibility
  ) => void;
  onUpdateSectionNote: (
    noteId: string,
    title: string,
    content: string,
    visibility: ContentVisibility
  ) => void;
  onToggleNoteVisibility: (noteId: string) => void;
  onDeleteSectionNote: (noteId: string) => void;
  onPromoteQuestionToFaq: (params: {
    questionId: string;
    sessionCode: string;
    topicId: string;
    sectionId: string;
    questionTitle: string;
    canonicalAnswer: string;
    visibility: ContentVisibility;
    sourceLabel: string;
  }) => void;
  onLinkQuestionToFaq: (
    questionId: string,
    sessionCode: string,
    faqId: string,
    sourceLabel: string
  ) => void;
  onUpdateFaq: (
    faqId: string,
    questionTitle: string,
    canonicalAnswer: string,
    visibility: ContentVisibility
  ) => void;
  onToggleFaqVisibility: (faqId: string) => void;
  onDeleteFaq: (faqId: string) => void;
}

interface InboxItem {
  question: Question;
  sessionCode: string;
  orgName: string;
}

export function KnowledgeHubView({
  topics,
  activeTopic,
  sessions,
  sectionNotes,
  faqs,
  onSelectTopic,
  onAddSection,
  onUpdateSection,
  onDeleteSection,
  onAddSectionNote,
  onUpdateSectionNote,
  onToggleNoteVisibility,
  onDeleteSectionNote,
  onPromoteQuestionToFaq,
  onLinkQuestionToFaq,
  onUpdateFaq,
  onToggleFaqVisibility,
  onDeleteFaq,
}: KnowledgeHubViewProps) {
  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    activeTopic.sections[0]?.id ?? ''
  );
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editSectionTitle, setEditSectionTitle] = useState('');

  // 요점 자료 추가/수정 폼
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteVis, setNoteVis] = useState<ContentVisibility>('public');

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editNoteTitle, setEditNoteTitle] = useState('');
  const [editNoteContent, setEditNoteContent] = useState('');
  const [editNoteVis, setEditNoteVis] = useState<ContentVisibility>('public');

  // FAQ 수정 폼
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [editFaqTitle, setEditFaqTitle] = useState('');
  const [editFaqAnswer, setEditFaqAnswer] = useState('');
  const [editFaqVis, setEditFaqVis] = useState<ContentVisibility>('public');

  // 인박스 필터
  const [inboxOrgFilter, setInboxOrgFilter] = useState<string>('all');
  const [onlyUnlinked, setOnlyUnlinked] = useState<boolean>(true);

  // FAQ 승격 모달
  const [promoteTarget, setPromoteTarget] = useState<InboxItem | null>(null);
  const [faqTitleDraft, setFaqTitleDraft] = useState('');
  const [faqAnswerDraft, setFaqAnswerDraft] = useState('');
  const [faqVisDraft, setFaqVisDraft] = useState<ContentVisibility>('public');
  const [linkTargetFaqId, setLinkTargetFaqId] = useState<string>('');

  const currentSection =
    activeTopic.sections.find((s) => s.id === selectedSectionId) ?? activeTopic.sections[0];
  const currentSecId = currentSection?.id ?? '';

  const topicSessions = sessions.filter((s) => s.topicId === activeTopic.id);
  const allTopicQuestions: InboxItem[] = topicSessions.flatMap((s) =>
    s.questions.map((q) => ({
      question: q,
      sessionCode: s.code,
      orgName: s.organizationName,
    }))
  );

  const filteredInbox = allTopicQuestions
    .filter((item) => (inboxOrgFilter === 'all' ? true : item.sessionCode === inboxOrgFilter))
    .filter((item) => (onlyUnlinked ? !item.question.linkedFaqId : true))
    .sort((a, b) => b.question.upvotes - a.question.upvotes);

  const notesInSection = sectionNotes.filter(
    (n) => n.topicId === activeTopic.id && n.sectionId === currentSecId
  );
  const faqsInSection = faqs.filter(
    (f) => f.topicId === activeTopic.id && f.sectionId === currentSecId
  );

  const openPromoteModal = (item: InboxItem) => {
    setPromoteTarget(item);
    setFaqTitleDraft(item.question.content);
    setFaqAnswerDraft(item.question.hostReply ?? '');
    setFaqVisDraft('public');
    setLinkTargetFaqId(faqsInSection[0]?.id ?? '');
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim() || !currentSecId) return;
    onAddSectionNote(activeTopic.id, currentSecId, noteTitle, noteContent, noteVis);
    setNoteTitle('');
    setNoteContent('');
    setShowNoteForm(false);
  };

  return (
    <div className="knowledge-shell">
      {/* 상단 주제 선택 헤더 */}
      <header className="card knowledge-topbar">
        <div>
          <span className="code-badge">지식 자산 관리 허브</span>
          <h1>세부 섹션별 요점 자료 · 정리된 설명 · FAQ 연결</h1>
        </div>
        <div className="btn-row">
          <span className="muted-text-xs">관리할 주제</span>
          <CustomSelect
            value={activeTopic.id}
            onChange={(tid) => {
              onSelectTopic(tid);
              const nextTopic = topics.find((t) => t.id === tid);
              if (nextTopic?.sections[0]) {
                setSelectedSectionId(nextTopic.sections[0].id);
              }
              setInboxOrgFilter('all');
            }}
            ariaLabel="주제 선택"
            options={topics.map((t) => ({ value: t.id, label: t.title }))}
          />
        </div>
      </header>

      {/* 3단 아웃라이너 레이아웃 */}
      <div className="knowledge-grid">
        {/* 1단: 좌측 세부 섹션 트리 */}
        <aside className="card knowledge-col">
          <div className="sidebar-card-header">
            <h2>1. 세부 섹션 분류</h2>
            <button
              type="button"
              className="btn btn-primary btn-xs"
              aria-label="새 섹션 추가"
              title="새 섹션 추가"
              onClick={() => {
                setNewSectionTitle('');
                setShowAddSectionModal(true);
              }}
            >
              <IconPlus className="icon-xs" />
            </button>
          </div>

          <div className="rounded-list">
            {activeTopic.sections.map((sec) => {
              const nCount = sectionNotes.filter((n) => n.sectionId === sec.id).length;
              const fCount = faqs.filter((f) => f.sectionId === sec.id).length;
              const unlinkedCount = allTopicQuestions.filter(
                (item) => item.question.sectionId === sec.id && !item.question.linkedFaqId
              ).length;

              return (
                <div
                  key={sec.id}
                  className={`rounded-list-item section-list-item ${
                    sec.id === currentSecId ? 'active' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="section-select-btn"
                    onClick={() => setSelectedSectionId(sec.id)}
                  >
                    <strong className="room-item-title">{sec.title}</strong>
                    <span className="muted-text-xs">
                      요점 {nCount} · FAQ {fCount}
                      {unlinkedCount > 0 && ` · 미연결 ${unlinkedCount}`}
                    </span>
                  </button>
                  <ActionMenu
                    ariaLabel="섹션 설정"
                    onEdit={() => {
                      setEditingSectionId(sec.id);
                      setEditSectionTitle(sec.title);
                    }}
                    onDelete={() => {
                      onDeleteSection(activeTopic.id, sec.id);
                      if (selectedSectionId === sec.id) {
                        const next = activeTopic.sections.find((s) => s.id !== sec.id);
                        setSelectedSectionId(next?.id ?? '');
                      }
                    }}
                  />
                </div>
              );
            })}
          </div>
        </aside>

        {/* 2단: 중앙 요점 자료 & 공식 FAQ/정리된 설명 */}
        <section className="knowledge-center">
          {/* 섹션 요점 자료 */}
          <div className="card knowledge-panel">
            <div className="sidebar-card-header">
              <h2>2. [{currentSection?.title}] 요점 자료</h2>
              <button
                type="button"
                className="btn btn-primary btn-xs"
                onClick={() => setShowNoteForm((v) => !v)}
              >
                {showNoteForm ? '닫기' : '+ 요점 추가'}
              </button>
            </div>

            {showNoteForm && (
              <form onSubmit={handleAddNoteSubmit} className="note-create-form">
                <input
                  type="text"
                  className="input input-sm"
                  placeholder="요점 제목"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                />
                <textarea
                  className="textarea"
                  rows={3}
                  placeholder="수강생 공유용 요약 또는 강사 전용 메모를 작성하세요"
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                />
                <div className="btn-row">
                  <CustomSelect
                    value={noteVis}
                    onChange={(v) => setNoteVis(v as ContentVisibility)}
                    ariaLabel="공개 범위"
                    options={[
                      { value: 'public', label: '수강생 공개' },
                      { value: 'host_only', label: '강사 전용 메모' },
                    ]}
                  />
                  <button type="submit" className="btn btn-primary btn-xs">
                    저장
                  </button>
                </div>
              </form>
            )}

            {notesInSection.length === 0 ? (
              <p className="muted-text">이 섹션에 등록된 요점 자료가 아직 없습니다.</p>
            ) : (
              <div className="knowledge-card-stack">
                {notesInSection.map((note) => (
                  <article key={note.id} className="knowledge-item-card">
                    <div className="knowledge-item-top">
                      <strong className="inline-icon-row">
                        <IconFileText className="icon-xs" />
                        {note.title}
                      </strong>
                      <div className="btn-row">
                        <button
                          type="button"
                          className={`visibility-pill clickable ${
                            note.visibility === 'public' ? 'public' : 'host-only'
                          }`}
                          onClick={() => onToggleNoteVisibility(note.id)}
                          title="클릭하여 공개/비공개 전환"
                        >
                          {note.visibility === 'public' ? '수강생 공개' : '강사 전용'}
                        </button>
                        <ActionMenu
                          ariaLabel="요점 설정"
                          onEdit={() => {
                            setEditingNoteId(note.id);
                            setEditNoteTitle(note.title);
                            setEditNoteContent(note.content);
                            setEditNoteVis(note.visibility);
                          }}
                          onDelete={() => onDeleteSectionNote(note.id)}
                        />
                      </div>
                    </div>
                    <p className="knowledge-item-body">{note.content}</p>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* 연결된 공식 FAQ & 정리된 설명 */}
          <div className="card knowledge-panel">
            <div className="sidebar-card-header">
              <h2>연결된 공식 FAQ · 정리된 설명 ({faqsInSection.length})</h2>
            </div>

            {faqsInSection.length === 0 ? (
              <p className="muted-text">
                우측 회차 질문 인박스에서 좋은 질문을 선택해 FAQ로 승격하거나 연결해 보세요.
              </p>
            ) : (
              <div className="knowledge-card-stack">
                {faqsInSection.map((faq) => (
                  <article key={faq.id} className="knowledge-item-card faq-card">
                    <div className="knowledge-item-top">
                      <div className="btn-row">
                        <span className="faq-linked-pill">
                          연결 질문 {faq.linkedQuestionIds.length}건
                        </span>
                        {faq.sourceLabels.map((src) => (
                          <span key={src} className="tag-pill">
                            {src}
                          </span>
                        ))}
                      </div>
                      <div className="btn-row">
                        <button
                          type="button"
                          className={`visibility-pill clickable ${
                            faq.visibility === 'public' ? 'public' : 'host-only'
                          }`}
                          onClick={() => onToggleFaqVisibility(faq.id)}
                          title="클릭하여 공개/비공개 전환"
                        >
                          {faq.visibility === 'public' ? '수강생 공개' : '강사 전용'}
                        </button>
                        <ActionMenu
                          ariaLabel="FAQ 설정"
                          onEdit={() => {
                            setEditingFaqId(faq.id);
                            setEditFaqTitle(faq.questionTitle);
                            setEditFaqAnswer(faq.canonicalAnswer);
                            setEditFaqVis(faq.visibility);
                          }}
                          onDelete={() => onDeleteFaq(faq.id)}
                        />
                      </div>
                    </div>
                    <h3 className="faq-q-title">Q. {faq.questionTitle}</h3>
                    <p className="knowledge-item-body">A. {faq.canonicalAnswer}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 3단: 우측 회차별 질문 인박스 */}
        <aside className="card knowledge-col">
          <div className="sidebar-card-header">
            <h2>3. 회차 질문 인박스</h2>
          </div>

          <div className="inbox-filters">
            <CustomSelect
              value={inboxOrgFilter}
              onChange={setInboxOrgFilter}
              ariaLabel="기관별 필터"
              options={[
                { value: 'all', label: `전체 회차 (${allTopicQuestions.length})` },
                ...topicSessions.map((s) => ({
                  value: s.code,
                  label: `${s.organizationName} (${s.questions.length})`,
                })),
              ]}
            />
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={onlyUnlinked}
                onChange={(e) => setOnlyUnlinked(e.target.checked)}
              />
              미연결 질문만
            </label>
          </div>

          {filteredInbox.length === 0 ? (
            <div className="empty-state">
              <p>표시할 질문이 없습니다.</p>
            </div>
          ) : (
            <div className="inbox-list">
              {filteredInbox.map((item) => (
                <article key={item.question.id} className="inbox-q-card">
                  <div className="btn-row">
                    <span className="vote-pill inline-icon-row">
                      <IconThumbUp className="icon-xs" />
                      {item.question.upvotes}
                    </span>
                    <span className="tag-pill">{item.orgName}</span>
                    {item.question.linkedFaqId && (
                      <span className="faq-linked-pill">연결됨</span>
                    )}
                  </div>
                  <p className="inbox-q-text">{item.question.content}</p>
                  <div className="btn-row">
                    <button
                      type="button"
                      className="btn btn-primary btn-xs"
                      onClick={() => openPromoteModal(item)}
                    >
                      FAQ 승격 · 연결
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* 새 섹션 추가 팝업 */}
      {showAddSectionModal && (
        <div className="modal-backdrop" onClick={() => setShowAddSectionModal(false)}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>새 세부 섹션 추가</h2>
            <form
              className="stack-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newSectionTitle.trim()) return;
                onAddSection(activeTopic.id, newSectionTitle);
                setNewSectionTitle('');
                setShowAddSectionModal(false);
              }}
            >
              <label className="field-label">
                섹션 이름
                <input
                  type="text"
                  className="input"
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  placeholder="예: Sec 4. 현대 사회 적용 사례"
                  autoFocus
                />
              </label>
              <div className="btn-row end">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowAddSectionModal(false)}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!newSectionTitle.trim()}
                >
                  추가
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 섹션 수정 팝업 */}
      {editingSectionId && (
        <div className="modal-backdrop" onClick={() => setEditingSectionId(null)}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>세부 섹션 수정</h2>
            <form
              className="stack-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!editSectionTitle.trim()) return;
                onUpdateSection(activeTopic.id, editingSectionId, editSectionTitle);
                setEditingSectionId(null);
              }}
            >
              <label className="field-label">
                섹션 이름
                <input
                  type="text"
                  className="input"
                  value={editSectionTitle}
                  onChange={(e) => setEditSectionTitle(e.target.value)}
                  placeholder="섹션 이름을 입력하세요"
                />
              </label>
              <div className="btn-row end">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setEditingSectionId(null)}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!editSectionTitle.trim()}
                >
                  저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 요점 자료 수정 팝업 */}
      {editingNoteId && (
        <div className="modal-backdrop" onClick={() => setEditingNoteId(null)}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>요점 자료 수정</h2>
            <form
              className="stack-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!editNoteTitle.trim() || !editNoteContent.trim()) return;
                onUpdateSectionNote(editingNoteId, editNoteTitle, editNoteContent, editNoteVis);
                setEditingNoteId(null);
              }}
            >
              <label className="field-label">
                요점 제목
                <input
                  type="text"
                  className="input"
                  value={editNoteTitle}
                  onChange={(e) => setEditNoteTitle(e.target.value)}
                  placeholder="요점 제목"
                />
              </label>
              <label className="field-label">
                요점 내용
                <textarea
                  className="textarea"
                  rows={4}
                  value={editNoteContent}
                  onChange={(e) => setEditNoteContent(e.target.value)}
                  placeholder="요점 내용"
                />
              </label>
              <div className="field-label">
                공개 여부
                <CustomSelect
                  value={editNoteVis}
                  onChange={(v) => setEditNoteVis(v as ContentVisibility)}
                  ariaLabel="요점 공개 여부"
                  options={[
                    { value: 'public', label: '수강생 공개' },
                    { value: 'host_only', label: '강사 전용' },
                  ]}
                />
              </div>
              <div className="btn-row end">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setEditingNoteId(null)}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!editNoteTitle.trim() || !editNoteContent.trim()}
                >
                  저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 공식 FAQ 수정 팝업 */}
      {editingFaqId && (
        <div className="modal-backdrop" onClick={() => setEditingFaqId(null)}>
          <div className="card modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
            <h2>공식 FAQ · 정리된 설명 수정</h2>
            <form
              className="stack-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!editFaqTitle.trim() || !editFaqAnswer.trim()) return;
                onUpdateFaq(editingFaqId, editFaqTitle, editFaqAnswer, editFaqVis);
                setEditingFaqId(null);
              }}
            >
              <label className="field-label">
                질문 제목
                <input
                  type="text"
                  className="input"
                  value={editFaqTitle}
                  onChange={(e) => setEditFaqTitle(e.target.value)}
                  placeholder="FAQ 질문 제목"
                />
              </label>
              <label className="field-label">
                정리된 설명 (답변)
                <textarea
                  className="textarea"
                  rows={4}
                  value={editFaqAnswer}
                  onChange={(e) => setEditFaqAnswer(e.target.value)}
                  placeholder="정리된 설명(답변)"
                />
              </label>
              <div className="field-label">
                공개 여부
                <CustomSelect
                  value={editFaqVis}
                  onChange={(v) => setEditFaqVis(v as ContentVisibility)}
                  ariaLabel="FAQ 공개 여부"
                  options={[
                    { value: 'public', label: '수강생 공개' },
                    { value: 'host_only', label: '강사 전용' },
                  ]}
                />
              </div>
              <div className="btn-row end">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setEditingFaqId(null)}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!editFaqTitle.trim() || !editFaqAnswer.trim()}
                >
                  저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 질문 → FAQ 승격/연결 모달 */}
      {promoteTarget && (
        <div className="modal-backdrop" onClick={() => setPromoteTarget(null)}>
          <div className="card modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
            <h2>질문 → 정리된 설명 · FAQ 연결</h2>
            <p className="muted-text">
              출처: <strong>{promoteTarget.orgName}</strong> · 대상 섹션:{' '}
              <strong>{currentSection?.title}</strong>
            </p>

            {faqsInSection.length > 0 && (
              <div className="link-existing-box">
                <span className="field-label">방법 1. 이 섹션의 기존 FAQ에 연결하기</span>
                <div className="btn-row">
                  <CustomSelect
                    value={linkTargetFaqId}
                    onChange={setLinkTargetFaqId}
                    ariaLabel="기존 FAQ 선택"
                    options={faqsInSection.map((f) => ({
                      value: f.id,
                      label: f.questionTitle.slice(0, 42),
                    }))}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={!linkTargetFaqId}
                    onClick={() => {
                      onLinkQuestionToFaq(
                        promoteTarget.question.id,
                        promoteTarget.sessionCode,
                        linkTargetFaqId,
                        promoteTarget.orgName
                      );
                      setPromoteTarget(null);
                    }}
                  >
                    기존 FAQ에 연결
                  </button>
                </div>
              </div>
            )}

            <form
              className="stack-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!faqTitleDraft.trim() || !faqAnswerDraft.trim() || !currentSecId) return;
                onPromoteQuestionToFaq({
                  questionId: promoteTarget.question.id,
                  sessionCode: promoteTarget.sessionCode,
                  topicId: activeTopic.id,
                  sectionId: currentSecId,
                  questionTitle: faqTitleDraft,
                  canonicalAnswer: faqAnswerDraft,
                  visibility: faqVisDraft,
                  sourceLabel: promoteTarget.orgName,
                });
                setPromoteTarget(null);
              }}
            >
              <span className="field-label">방법 2. 새 공식 FAQ · 정리된 설명으로 승격</span>
              <input
                type="text"
                className="input"
                value={faqTitleDraft}
                onChange={(e) => setFaqTitleDraft(e.target.value)}
                placeholder="다듬어진 대표 질문 제목"
              />
              <textarea
                className="textarea"
                rows={4}
                value={faqAnswerDraft}
                onChange={(e) => setFaqAnswerDraft(e.target.value)}
                placeholder="수업 후 복습 자료 및 FAQ로 남길 정리된 설명을 작성하세요"
              />
              <div className="btn-row">
                <CustomSelect
                  value={faqVisDraft}
                  onChange={(v) => setFaqVisDraft(v as ContentVisibility)}
                  ariaLabel="FAQ 공개 범위"
                  options={[
                    { value: 'public', label: '수강생 공개' },
                    { value: 'host_only', label: '강사 전용' },
                  ]}
                />
              </div>
              <div className="btn-row end">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setPromoteTarget(null)}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!faqTitleDraft.trim() || !faqAnswerDraft.trim()}
                >
                  새 FAQ로 저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
