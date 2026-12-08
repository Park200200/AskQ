import { useState } from 'react';
import type {
  AskQSession,
  MediaType,
  Poll,
  PollType,
  PresentationMaterial,
  PresenterFocus,
  Question,
  QuestionStatus,
  Topic,
} from '../types/askq';
import { ActionMenu } from './ActionMenu';
import { CustomSelect } from './CustomSelect';
import {
  IconBarChart,
  IconCheck,
  IconFastForward,
  IconFileText,
  IconHelpCircle,
  IconImage,
  IconMonitor,
  IconPlus,
  IconQrCode,
  IconThumbUp,
  IconTrash,
  IconVideo,
} from './Icons';
import { QRCodeCard } from './QRCodeCard';

interface HostViewProps {
  session: AskQSession;
  sessions: AskQSession[];
  topics: Topic[];
  topic?: Topic;
  materials: PresentationMaterial[];
  onSetActiveSection: (sectionId: string) => void;
  onUpdateStatus: (questionId: string, status: QuestionStatus) => void;
  onReplyQuestion: (questionId: string, reply: string, isDeferred?: boolean) => void;
  onDeleteQuestion: (questionId: string) => void;
  onToggleModeration: () => void;
  onSetPresenterFocus: (focus: PresenterFocus) => void;
  onCreatePoll: (type: PollType, title: string, options: string[], correctIndex?: number) => void;
  onUpdatePoll: (
    pollId: string,
    type: PollType,
    title: string,
    options: string[],
    correctIndex?: number
  ) => void;
  onDeletePoll: (pollId: string) => void;
  onImportPoll: (sourcePoll: Poll, startImmediately?: boolean) => void;
  onTogglePollActive: (pollId: string) => void;
  onAddMaterial: (params: {
    topicId: string;
    title: string;
    type: MediaType;
    url: string;
    caption?: string;
  }) => PresentationMaterial;
  onUpdateMaterial: (
    materialId: string,
    params: { title: string; type: MediaType; url: string; caption?: string }
  ) => void;
  onDeleteMaterial: (materialId: string) => void;
  onResetPace: () => void;
  onOpenWindow: (view: 'guest' | 'presenter') => void;
}

type FilterTab = 'all' | QuestionStatus;

export function HostView({
  session,
  sessions,
  topics,
  topic,
  materials,
  onSetActiveSection,
  onUpdateStatus,
  onReplyQuestion,
  onDeleteQuestion,
  onToggleModeration,
  onSetPresenterFocus,
  onCreatePoll,
  onUpdatePoll,
  onDeletePoll,
  onImportPoll,
  onTogglePollActive,
  onAddMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
  onResetPace,
  onOpenWindow,
}: HostViewProps) {
  const [mainTab, setMainTab] = useState<'qna' | 'materials'>('qna');
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'latest'>('popular');
  const [replyTarget, setReplyTarget] = useState<Question | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [replyDeferred, setReplyDeferred] = useState(false);

  // 모달 상태
  const [showQRModal, setShowQRModal] = useState(false);
  const [copiedInviteLink, setCopiedInviteLink] = useState(false);
  const [showPollModal, setShowPollModal] = useState(false);
  const [showPollManagerModal, setShowPollManagerModal] = useState(false);
  const [pollLibraryTopicFilter, setPollLibraryTopicFilter] = useState<string>('all');
  const [editingPollId, setEditingPollId] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportViewMode, setReportViewMode] = useState<'formatted' | 'markdown'>('formatted');
  const [copiedReport, setCopiedReport] = useState(false);

  // 자료 송출 추가/수정 모달
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null);
  const [matType, setMatType] = useState<MediaType>('image');
  const [matTitle, setMatTitle] = useState('');
  const [matUrl, setMatUrl] = useState('');
  const [matCaption, setMatCaption] = useState('');
  const [matFileNote, setMatFileNote] = useState('');

  const openNewMaterialModal = () => {
    setEditingMaterialId(null);
    setMatType('image');
    setMatTitle('');
    setMatUrl('');
    setMatCaption('');
    setMatFileNote('');
    setShowMaterialModal(true);
  };

  const openEditMaterialModal = (mat: PresentationMaterial) => {
    setEditingMaterialId(mat.id);
    setMatType(mat.type);
    setMatTitle(mat.title);
    setMatUrl(mat.url);
    setMatCaption(mat.caption ?? '');
    setMatFileNote('');
    setShowMaterialModal(true);
  };

  const handleMaterialFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    setMatType(isVideo ? 'video' : 'image');
    if (!matTitle.trim()) {
      setMatTitle(file.name.replace(/\.[^.]+$/, ''));
    }

    // 1.5MB 이하 파일은 Data URL로 변환해 새 탭(BroadcastChannel)에서도 그대로 송출 가능하게 처리
    if (file.size <= 1.5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setMatUrl(reader.result);
          setMatFileNote(`파일 로드 완료 (${file.name}) · 새 탭 송출 동기화 지원`);
        }
      };
      reader.readAsDataURL(file);
    } else {
      const objectUrl = URL.createObjectURL(file);
      setMatUrl(objectUrl);
      setMatFileNote(`대용량 파일 로드 (${file.name}) · 현재 창 송출 화면에서 바로 재생 가능`);
    }
  };

  const handleMaterialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matTitle.trim() || !matUrl.trim()) return;
    if (editingMaterialId) {
      onUpdateMaterial(editingMaterialId, {
        title: matTitle,
        type: matType,
        url: matUrl,
        caption: matCaption,
      });
    } else {
      onAddMaterial({
        topicId: session.topicId,
        title: matTitle,
        type: matType,
        url: matUrl,
        caption: matCaption,
      });
    }
    setShowMaterialModal(false);
  };

  // 설문 생성/수정 폼
  const [pollType, setPollType] = useState<PollType>('multiple');
  const [pollTitle, setPollTitle] = useState('');
  const [pollOptions, setPollOptions] = useState(['예, 이해했습니다', '조금 더 설명이 필요해요', '실습으로 확인하고 싶어요']);
  const [oxCorrect, setOxCorrect] = useState<number>(0);

  const openNewPollModal = () => {
    setEditingPollId(null);
    setPollType('multiple');
    setPollTitle('');
    setPollOptions(['예, 이해했습니다', '조금 더 설명이 필요해요', '실습으로 확인하고 싶어요']);
    setOxCorrect(0);
    setShowPollModal(true);
  };

  const openEditPollModal = (poll: Poll) => {
    setEditingPollId(poll.id);
    setPollType(poll.type);
    setPollTitle(poll.title);
    setPollOptions(
      poll.type === 'multiple' && poll.options.length > 0
        ? poll.options.map((o) => o.label)
        : ['선택지 1', '선택지 2']
    );
    const correctIdx = poll.options.findIndex((o) => o.isCorrect);
    setOxCorrect(correctIdx >= 0 ? correctIdx : 0);
    setShowPollModal(true);
  };

  const filteredQuestions = [...session.questions]
    .filter((q) => (filterTab === 'all' ? true : q.status === filterTab))
    .sort((a, b) => (sortBy === 'popular' ? b.upvotes - a.upvotes : b.createdAt - a.createdAt));

  const counts = {
    all: session.questions.length,
    pending_approval: session.questions.filter((q) => q.status === 'pending_approval').length,
    waiting: session.questions.filter((q) => q.status === 'waiting').length,
    answering: session.questions.filter((q) => q.status === 'answering').length,
    answered: session.questions.filter((q) => q.status === 'answered').length,
    deferred: session.questions.filter((q) => q.status === 'deferred').length,
  };

  const totalPace = session.pace.good + session.pace.fast + session.pace.confused;
  const pacePct = (val: number) => (totalPace > 0 ? Math.round((val / totalPace) * 100) : 0);

  const handleCreatePollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pollTitle.trim()) return;
    const opts =
      pollType === 'ox'
        ? ['O (그렇다)', 'X (아니다)']
        : pollType === 'wordcloud'
          ? []
          : pollOptions;

    if (editingPollId) {
      onUpdatePoll(editingPollId, pollType, pollTitle, opts, oxCorrect);
    } else {
      onCreatePoll(pollType, pollTitle, opts, oxCorrect);
    }
    setPollTitle('');
    setEditingPollId(null);
    setShowPollModal(false);
  };

  const libraryPolls = sessions.flatMap((s) => {
    const t = topics.find((tp) => tp.id === s.topicId);
    return s.polls.map((p) => ({
      poll: p,
      sessionCode: s.code,
      orgName: s.organizationName,
      topicId: s.topicId,
      topicTitle: t?.title ?? '',
    }));
  });

  const filteredLibraryPolls = libraryPolls.filter((item) =>
    pollLibraryTopicFilter === 'all' ? true : item.topicId === pollLibraryTopicFilter
  );

  const generateMarkdownReport = () => {
    const answered = session.questions.filter((q) => q.status === 'answered');
    const unanswered = session.questions.filter((q) => q.status !== 'answered');
    const lines = [
      `# ${session.title} — 강의 리포트`,
      `- 진행: ${session.hostName} | 세션 코드: ${session.code} | 참여자: ${session.participantCount}명`,
      `- 이해도 피드백: 이해됨(${session.pace.good}), 빨라요(${session.pace.fast}), 다시설명(${session.pace.confused})`,
      '',
      `## 답변 완료 질문 (${answered.length}건)`,
      ...answered.map(
        (q) =>
          `- [공감 ${q.upvotes}] ${q.content}${q.hostReply ? `\n  - 강사 답변: ${q.hostReply}` : ''}`
      ),
      '',
      `## 미답변 / 보류 질문 (${unanswered.length}건)`,
      ...unanswered.map((q) => `- [공감 ${q.upvotes}] ${q.content}`),
      '',
      `## 설문 결과 (${session.polls.length}건)`,
      ...session.polls.map((p) => {
        const summary =
          p.type === 'wordcloud'
            ? Object.entries(p.wordEntries)
                .map(([w, c]) => `${w}(${c})`)
                .join(', ')
            : p.options.map((o) => `${o.label}: ${o.votes}명`).join(' / ');
        return `- **${p.title}** (총 ${p.totalVotes}명): ${summary}`;
      }),
    ];
    return lines.join('\n');
  };

  return (
    <div className="host-shell">
      {/* 상단 세션 컨트롤 바 */}
      <header className="card host-topbar">
        <div className="host-title-block">
          <div className="host-badges">
            <span className="code-badge">입장 코드 {session.code}</span>
            <span className={`visibility-pill ${session.isPublic ? 'public' : 'private'}`}>
              {session.isPublic ? '공개 강의실' : '비공개 (코드 전용)'}
            </span>
            <span className="live-dot">
              <span className="live-pulse" aria-hidden="true" />
              {session.participantCount}명 접속 중
            </span>
          </div>
          <h1>{session.title}</h1>
        </div>

        <div className="host-actions">
          {topic && topic.sections.length > 0 && (
            <CustomSelect
              value={session.activeSectionId ?? ''}
              onChange={onSetActiveSection}
              ariaLabel="진행 중인 세부 섹션"
              options={[
                { value: '', label: '진행 섹션 선택' },
                ...topic.sections.map((sec) => ({ value: sec.id, label: sec.title })),
              ]}
            />
          )}
          <button type="button" className="btn btn-outline" onClick={() => setShowQRModal(true)}>
            <IconQrCode className="icon-sm" />
            QR 입장 안내
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onOpenWindow('presenter')}
          >
            <IconMonitor className="icon-sm" />
            송출 화면 열기
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowReportModal(true)}
          >
            <IconFileText className="icon-sm" />
            강의 리포트
          </button>
        </div>
      </header>

      <div className="host-grid">
        {/* 좌측 메인: Q&A 관리 / 자료 송출 탭 */}
        <section className="host-main">
          <div className="host-main-switcher">
            <div className="tab-group">
              <button
                type="button"
                className={`tab-btn ${mainTab === 'qna' ? 'active' : ''}`}
                onClick={() => setMainTab('qna')}
              >
                질문 관리 ({session.questions.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${mainTab === 'materials' ? 'active' : ''}`}
                onClick={() => setMainTab('materials')}
              >
                자료 송출 ({materials.length})
              </button>
            </div>
            {mainTab === 'materials' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={openNewMaterialModal}
              >
                <IconPlus className="icon-xs" />
                이미지 / 영상 추가
              </button>
            )}
          </div>

          {mainTab === 'materials' ? (
            <div className="material-grid">
              {materials.length === 0 ? (
                <div className="card empty-state">
                  <p>등록된 자료가 없습니다. 이미지 또는 영상 파일을 추가해 송출해 보세요.</p>
                </div>
              ) : (
                materials.map((mat) => {
                  const isFocused =
                    session.presenterFocus.type === 'material' &&
                    session.presenterFocus.materialId === mat.id;
                  const matTopic = topics.find((t) => t.id === mat.topicId);
                  return (
                    <article
                      key={mat.id}
                      className={`card material-card ${isFocused ? 'is-spotlight' : ''}`}
                    >
                      <div className="material-thumb-wrap">
                        {mat.type === 'image' ? (
                          <img src={mat.url} alt={mat.title} className="material-thumb" />
                        ) : (
                          <video src={mat.url} className="material-thumb" muted playsInline />
                        )}
                        <span className="material-type-badge inline-icon-row">
                          {mat.type === 'image' ? (
                            <IconImage className="icon-xs" />
                          ) : (
                            <IconVideo className="icon-xs" />
                          )}
                          {mat.type === 'image' ? '이미지' : '영상'}
                        </span>
                      </div>

                      <div className="material-card-body">
                        <div className="knowledge-item-top">
                          <strong className="material-card-title">{mat.title}</strong>
                          <ActionMenu
                            ariaLabel="자료 설정"
                            onEdit={() => openEditMaterialModal(mat)}
                            onDelete={() => onDeleteMaterial(mat.id)}
                          />
                        </div>
                        {matTopic && <span className="tag-pill">{matTopic.title}</span>}
                        {mat.caption && <p className="muted-text-xs">{mat.caption}</p>}

                        <button
                          type="button"
                          className={`btn btn-sm ${isFocused ? 'btn-primary' : 'btn-outline'}`}
                          onClick={() =>
                            isFocused
                              ? onSetPresenterFocus({ type: 'idle' })
                              : onSetPresenterFocus({ type: 'material', materialId: mat.id })
                          }
                        >
                          <IconMonitor className="icon-xs" />
                          {isFocused ? '송출 중지' : '송출 화면에 띄우기'}
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          ) : (
            <>
              <div className="card q-panel-header">
            <div className="tab-group wrap">
              <button
                type="button"
                className={`tab-btn ${filterTab === 'all' ? 'active' : ''}`}
                onClick={() => setFilterTab('all')}
              >
                전체 ({counts.all})
              </button>
              {counts.pending_approval > 0 && (
                <button
                  type="button"
                  className={`tab-btn warn ${filterTab === 'pending_approval' ? 'active' : ''}`}
                  onClick={() => setFilterTab('pending_approval')}
                >
                  승인 대기 ({counts.pending_approval})
                </button>
              )}
              <button
                type="button"
                className={`tab-btn ${filterTab === 'waiting' ? 'active' : ''}`}
                onClick={() => setFilterTab('waiting')}
              >
                확인중 ({counts.waiting})
              </button>
              <button
                type="button"
                className={`tab-btn ${filterTab === 'answering' ? 'active' : ''}`}
                onClick={() => setFilterTab('answering')}
              >
                답변중 ({counts.answering})
              </button>
              <button
                type="button"
                className={`tab-btn ${filterTab === 'answered' ? 'active' : ''}`}
                onClick={() => setFilterTab('answered')}
              >
                완료 ({counts.answered})
              </button>
              <button
                type="button"
                className={`tab-btn ${filterTab === 'deferred' ? 'active' : ''}`}
                onClick={() => setFilterTab('deferred')}
              >
                보류 ({counts.deferred})
              </button>
            </div>

            <div className="q-panel-tools">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={session.moderationEnabled}
                  onChange={onToggleModeration}
                />
                사전 승인 모드
              </label>
              <CustomSelect
                value={sortBy}
                onChange={(val) => setSortBy(val as 'popular' | 'latest')}
                ariaLabel="질문 정렬 기준"
                options={[
                  { value: 'popular', label: '공감순' },
                  { value: 'latest', label: '최신순' },
                ]}
              />
            </div>
          </div>

          {/* 질문 목록 */}
          <div className="question-list">
            {filteredQuestions.length === 0 ? (
              <div className="card empty-state">
                <p>해당 상태의 질문이 없습니다.</p>
              </div>
            ) : (
              filteredQuestions.map((q) => {
                const isSpotlight =
                  session.presenterFocus.type === 'question' &&
                  session.presenterFocus.questionId === q.id;
                const statusBadge =
                  q.status === 'answering'
                    ? { text: '답변중', cls: 'status-answering' }
                    : q.status === 'answered'
                      ? { text: '완료', cls: 'status-answered' }
                      : q.status === 'deferred'
                        ? { text: '보류', cls: 'status-deferred' }
                        : q.status === 'waiting'
                          ? { text: '확인중', cls: 'tag-pill' }
                          : null;

                return (
                  <article
                    key={q.id}
                    className={`card host-q-card ${isSpotlight ? 'is-spotlight' : ''}`}
                  >
                    <div className="host-q-top">
                      <div className="q-meta-row">
                        <span className="vote-pill inline-icon-row">
                          <IconThumbUp className="icon-xs" />
                          {q.upvotes}
                        </span>
                        <span className="q-author">{q.isAnonymous ? '익명' : q.author}</span>
                        {q.tag && <span className="tag-pill">{q.tag}</span>}
                        {statusBadge && (
                          <span className={`status-pill ${statusBadge.cls}`}>
                            {statusBadge.text}
                          </span>
                        )}
                        {q.clusterLabel && (
                          <span className="cluster-pill">묶음: {q.clusterLabel}</span>
                        )}
                      </div>
                      <div className="host-q-btns">
                        {q.status === 'pending_approval' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-xs"
                            onClick={() => onUpdateStatus(q.id, 'waiting')}
                          >
                            승인
                          </button>
                        )}
                        <button
                          type="button"
                          className={`btn btn-xs ${isSpotlight ? 'btn-primary' : 'btn-outline'}`}
                          onClick={() =>
                            isSpotlight
                              ? onSetPresenterFocus({ type: 'idle' })
                              : onSetPresenterFocus({ type: 'question', questionId: q.id })
                          }
                        >
                          <IconMonitor className="icon-xs" />
                          {isSpotlight ? '송출 중지' : '송출 화면에 띄우기'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-xs"
                          onClick={() => {
                            setReplyTarget(q);
                            setReplyDraft(q.hostReply ?? '');
                            setReplyDeferred(q.status === 'deferred');
                          }}
                        >
                          <IconCheck className="icon-xs" />
                          {q.hostReply ? '답변 수정' : '답변 달기'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs"
                          onClick={() => onDeleteQuestion(q.id)}
                          aria-label="질문 삭제"
                        >
                          <IconTrash className="icon-xs" />
                        </button>
                      </div>
                    </div>

                    <p className="q-content">{q.content}</p>

                    {q.hostReply && (
                      <div className="host-reply-box">
                        <strong>강사 답변:</strong> {q.hostReply}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
            </>
          )}
        </section>

        {/* 우측 사이드바: 이해도 & 실시간 설문 */}
        <aside className="host-sidebar">
          {/* 실시간 이해도 온도계 */}
          <section className="card sidebar-card">
            <div className="sidebar-card-header">
              <h2>실시간 이해도 온도계</h2>
              <button type="button" className="link-btn" onClick={onResetPace}>
                초기화
              </button>
            </div>
            <div className="pace-stats">
              <div className="pace-row">
                <span className="inline-icon-row">
                  <IconThumbUp className="icon-xs" />
                  이해됨
                </span>
                <div className="pace-track">
                  <div
                    className="pace-fill good"
                    style={{ width: `${pacePct(session.pace.good)}%` }}
                  />
                </div>
                <span className="pace-num">{session.pace.good}</span>
              </div>
              <div className="pace-row">
                <span className="inline-icon-row">
                  <IconFastForward className="icon-xs" />
                  빨라요
                </span>
                <div className="pace-track">
                  <div
                    className="pace-fill fast"
                    style={{ width: `${pacePct(session.pace.fast)}%` }}
                  />
                </div>
                <span className="pace-num">{session.pace.fast}</span>
              </div>
              <div className="pace-row">
                <span className="inline-icon-row">
                  <IconHelpCircle className="icon-xs" />
                  다시 설명
                </span>
                <div className="pace-track">
                  <div
                    className="pace-fill confused"
                    style={{ width: `${pacePct(session.pace.confused)}%` }}
                  />
                </div>
                <span className="pace-num">{session.pace.confused}</span>
              </div>
            </div>
          </section>

          {/* 실시간 설문 관리 */}
          <section className="card sidebar-card">
            <div className="sidebar-card-header">
              <h2>실시간 설문 / 퀴즈</h2>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  onClick={() => {
                    setPollLibraryTopicFilter(session.topicId);
                    setShowPollManagerModal(true);
                  }}
                >
                  설문 관리
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-xs"
                  onClick={openNewPollModal}
                >
                  + 새 설문
                </button>
              </div>
            </div>

            <div className="poll-list">
              {session.polls.map((poll) => {
                const isFocused =
                  session.presenterFocus.type === 'poll' &&
                  session.presenterFocus.pollId === poll.id;
                return (
                  <div key={poll.id} className={`poll-mini-card ${poll.isActive ? 'active' : ''}`}>
                    <div className="poll-mini-top">
                      <span className="tag-pill">
                        {poll.type === 'multiple'
                          ? '객관식'
                          : poll.type === 'ox'
                            ? 'OX 퀴즈'
                            : '워드클라우드'}
                      </span>
                      <div className="btn-row">
                        <span className="muted-text-xs">{poll.totalVotes}명 응답</span>
                        <ActionMenu
                          ariaLabel="설문 설정"
                          onEdit={() => openEditPollModal(poll)}
                          onDelete={() => onDeletePoll(poll.id)}
                        />
                      </div>
                    </div>
                    <p className="poll-mini-title">{poll.title}</p>

                    {/* 실시간 설문 진행 내용 */}
                    {poll.type === 'wordcloud' ? (
                      <div className="poll-mini-words">
                        {Object.keys(poll.wordEntries).length === 0 ? (
                          <span className="muted-text-xs">아직 응답 키워드가 없습니다.</span>
                        ) : (
                          Object.entries(poll.wordEntries)
                            .sort((a, b) => b[1] - a[1])
                            .slice(0, 6)
                            .map(([word, count]) => (
                              <span key={word} className="tag-pill">
                                {word} ({count})
                              </span>
                            ))
                        )}
                      </div>
                    ) : (
                      <div className="poll-mini-progress">
                        {poll.options.map((opt) => {
                          const pct =
                            poll.totalVotes > 0
                              ? Math.round((opt.votes / poll.totalVotes) * 100)
                              : 0;
                          return (
                            <div key={opt.id} className="poll-mini-bar-item">
                              <div className="poll-mini-bar-label">
                                <span>{opt.label}</span>
                                <span>
                                  {pct}% ({opt.votes})
                                </span>
                              </div>
                              <div className="pace-track">
                                <div
                                  className="pace-fill good"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="poll-mini-actions">
                      <button
                        type="button"
                        className={`btn btn-xs ${poll.isActive ? 'btn-secondary' : 'btn-outline'}`}
                        onClick={() => onTogglePollActive(poll.id)}
                      >
                        {poll.isActive ? '설문 종료' : '설문 시작'}
                      </button>
                      <button
                        type="button"
                        className={`btn btn-xs ${isFocused ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() =>
                          isFocused
                            ? onSetPresenterFocus({ type: 'idle' })
                            : onSetPresenterFocus({ type: 'poll', pollId: poll.id })
                        }
                      >
                        <IconBarChart className="icon-xs" />
                        {isFocused ? '송출 중' : '결과 송출'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </aside>
      </div>

      {/* 자료 추가 / 수정 모달 */}
      {showMaterialModal && (
        <div className="modal-backdrop" onClick={() => setShowMaterialModal(false)}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>{editingMaterialId ? '송출 자료 수정' : '새 이미지 / 영상 자료 추가'}</h2>
            <form onSubmit={handleMaterialSubmit} className="stack-form">
              <div className="tab-group">
                <button
                  type="button"
                  className={`tab-btn ${matType === 'image' ? 'active' : ''}`}
                  onClick={() => setMatType('image')}
                >
                  이미지 파일
                </button>
                <button
                  type="button"
                  className={`tab-btn ${matType === 'video' ? 'active' : ''}`}
                  onClick={() => setMatType('video')}
                >
                  영상 파일
                </button>
              </div>

              <label className="field-label">
                파일 선택 (로컬 이미지 · 영상)
                <input
                  type="file"
                  accept={matType === 'image' ? 'image/*' : 'video/*'}
                  className="input input-sm"
                  onChange={handleMaterialFileChange}
                />
                {matFileNote && <span className="muted-text-xs">{matFileNote}</span>}
              </label>

              <label className="field-label">
                또는 파일 URL 직접 입력
                <input
                  type="text"
                  className="input"
                  placeholder="https://... (파일 선택 시 자동 채워집니다)"
                  value={matUrl}
                  onChange={(e) => setMatUrl(e.target.value)}
                />
              </label>

              <label className="field-label">
                자료 제목
                <input
                  type="text"
                  className="input"
                  placeholder="예: 경주 최부자 육훈 핵심 도표"
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                />
              </label>

              <label className="field-label">
                설명 / 캡션 (선택)
                <input
                  type="text"
                  className="input"
                  placeholder="송출 화면 하단에 함께 표시될 설명"
                  value={matCaption}
                  onChange={(e) => setMatCaption(e.target.value)}
                />
              </label>

              <div className="btn-row end">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowMaterialModal(false)}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!matTitle.trim() || !matUrl.trim()}
                >
                  {editingMaterialId ? '수정 저장' : '자료 추가'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 텍스트 답변 달기 / 수정 / 보류 팝업 */}
      {replyTarget && (
        <div className="modal-backdrop" onClick={() => setReplyTarget(null)}>
          <div className="card modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
            <h2>{replyTarget.hostReply ? '질문 답변 수정' : '질문 답변 달기'}</h2>
            <div className="host-reply-box">
              <strong>{replyTarget.isAnonymous ? '익명' : replyTarget.author}:</strong>{' '}
              {replyTarget.content}
            </div>
            <form
              className="stack-form"
              onSubmit={(e) => {
                e.preventDefault();
                onReplyQuestion(replyTarget.id, replyDraft, replyDeferred);
                setReplyTarget(null);
              }}
            >
              <label className="field-label">
                강사 답변 내용 (답변 입력 시 자동으로 ‘완료’ 처리됩니다)
                <textarea
                  className="textarea"
                  rows={4}
                  placeholder="수강생 화면에 표시될 답변을 입력하세요..."
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  autoFocus
                />
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={replyDeferred}
                  onChange={(e) => setReplyDeferred(e.target.checked)}
                />
                보류 상태로 설정 (강의 후 답변)
              </label>

              <div className="btn-row end">
                {replyTarget.hostReply && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      onReplyQuestion(replyTarget.id, '', false);
                      setReplyTarget(null);
                    }}
                  >
                    답변 삭제 (확인중으로)
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setReplyTarget(null)}
                >
                  취소
                </button>
                <button type="submit" className="btn btn-primary">
                  저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR 입장 안내 모달 */}
      {showQRModal && (
        <div
          className="modal-backdrop qr-print-backdrop"
          onClick={() => setShowQRModal(false)}
        >
          <div
            className="card modal-card center qr-print-card"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="code-badge print-only-meta">{session.organizationName}</span>
            <h2>강의실 입장 안내</h2>
            <p className="qr-print-title">{session.title}</p>
            <p className="muted-text">수강생에게 아래 QR 코드 또는 6자리 코드를 공유하세요.</p>
            <div className="modal-qr-wrap">
              <QRCodeCard code={session.code} size={200} />
            </div>
            <div className="modal-big-code">{session.code}</div>
            <p className="muted-text-xs">{session.hostName}</p>
            <div className="invite-link-box">
              <code className="invite-link-text">
                {`${window.location.origin}/?view=guest&code=${session.code}`}
              </code>
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={() => {
                  const inviteUrl = `${window.location.origin}/?view=guest&code=${session.code}`;
                  navigator.clipboard?.writeText(inviteUrl);
                  setCopiedInviteLink(true);
                  setTimeout(() => setCopiedInviteLink(false), 2000);
                }}
              >
                {copiedInviteLink ? '복사됨!' : '링크 복사'}
              </button>
            </div>
            <div className="btn-row no-print">
              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    const inviteUrl = `${window.location.origin}/?view=guest&code=${session.code}`;
                    navigator
                      .share({
                        title: session.title,
                        text: `[${session.title}] 입장 코드: ${session.code}`,
                        url: inviteUrl,
                      })
                      .catch(() => {});
                  }}
                >
                  공유하기
                </button>
              )}
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => window.print()}
              >
                인쇄 / PDF 출력
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowQRModal(false)}
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 새 설문 생성 / 수정 모달 */}
      {showPollModal && (
        <div className="modal-backdrop" onClick={() => setShowPollModal(false)}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>{editingPollId ? '실시간 설문 수정' : '새 실시간 설문 만들기'}</h2>
            <form onSubmit={handleCreatePollSubmit} className="stack-form">
              <div className="tab-group">
                <button
                  type="button"
                  className={`tab-btn ${pollType === 'multiple' ? 'active' : ''}`}
                  onClick={() => setPollType('multiple')}
                >
                  객관식
                </button>
                <button
                  type="button"
                  className={`tab-btn ${pollType === 'ox' ? 'active' : ''}`}
                  onClick={() => setPollType('ox')}
                >
                  OX 퀴즈
                </button>
                <button
                  type="button"
                  className={`tab-btn ${pollType === 'wordcloud' ? 'active' : ''}`}
                  onClick={() => setPollType('wordcloud')}
                >
                  워드클라우드
                </button>
              </div>

              <label className="field-label">
                질문 내용
                <input
                  type="text"
                  className="input"
                  placeholder="수강생에게 물어볼 내용을 입력하세요"
                  value={pollTitle}
                  onChange={(e) => setPollTitle(e.target.value)}
                />
              </label>

              {pollType === 'multiple' && (
                <div className="stack-form">
                  <span className="field-label">선택지</span>
                  {pollOptions.map((opt, idx) => (
                    <input
                      key={idx}
                      type="text"
                      className="input input-sm"
                      value={opt}
                      onChange={(e) => {
                        const copy = [...pollOptions];
                        copy[idx] = e.target.value;
                        setPollOptions(copy);
                      }}
                    />
                  ))}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setPollOptions([...pollOptions, `선택지 ${pollOptions.length + 1}`])}
                  >
                    + 선택지 추가
                  </button>
                </div>
              )}

              {pollType === 'ox' && (
                <div className="field-label">
                  정답 선택
                  <div className="btn-row">
                    <button
                      type="button"
                      className={`btn btn-sm ${oxCorrect === 0 ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => setOxCorrect(0)}
                    >
                      O가 정답
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${oxCorrect === 1 ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => setOxCorrect(1)}
                    >
                      X가 정답
                    </button>
                  </div>
                </div>
              )}

              <div className="btn-row end">
                <button type="button" className="btn btn-ghost" onClick={() => setShowPollModal(false)}>
                  취소
                </button>
                <button type="submit" className="btn btn-primary" disabled={!pollTitle.trim()}>
                  {editingPollId ? '수정 저장' : '생성 및 즉시 시작'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 설문 관리 (보관함에서 원하는 설문 선택 사용) 모달 */}
      {showPollManagerModal && (
        <div className="modal-backdrop" onClick={() => setShowPollManagerModal(false)}>
          <div className="card modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="sidebar-card-header">
              <h2>설문 관리 · 원하는 설문 선택 사용</h2>
              <button
                type="button"
                className="btn btn-primary btn-xs"
                onClick={() => {
                  setShowPollManagerModal(false);
                  openNewPollModal();
                }}
              >
                + 새 설문 만들기
              </button>
            </div>

            <div className="inbox-filters">
              <span className="muted-text-xs">
                다른 주제·회차에서 사용한 설문을 현재 강의실로 가져와 바로 사용할 수 있습니다.
              </span>
              <CustomSelect
                value={pollLibraryTopicFilter}
                onChange={setPollLibraryTopicFilter}
                ariaLabel="주제별 설문 필터"
                options={[
                  { value: 'all', label: `전체 주제 (${libraryPolls.length})` },
                  ...topics.map((t) => ({ value: t.id, label: t.title })),
                ]}
              />
            </div>

            <div className="poll-library-list">
              {filteredLibraryPolls.length === 0 ? (
                <p className="muted-text">선택한 주제에 등록된 설문이 없습니다.</p>
              ) : (
                filteredLibraryPolls.map((item) => {
                  const isCurrentSession = item.sessionCode === session.code;
                  return (
                    <div key={`${item.sessionCode}-${item.poll.id}`} className="poll-library-item">
                      <div className="poll-library-info">
                        <div className="btn-row">
                          <span className="tag-pill">
                            {item.poll.type === 'multiple'
                              ? '객관식'
                              : item.poll.type === 'ox'
                                ? 'OX 퀴즈'
                                : '워드클라우드'}
                          </span>
                          <span className="tag-pill">{item.orgName}</span>
                          <span className="muted-text-xs">{item.topicTitle}</span>
                        </div>
                        <strong>{item.poll.title}</strong>
                      </div>
                      <div className="btn-row">
                        {isCurrentSession ? (
                          <button
                            type="button"
                            className={`btn btn-xs ${
                              item.poll.isActive ? 'btn-secondary' : 'btn-primary'
                            }`}
                            onClick={() => {
                              onTogglePollActive(item.poll.id);
                              setShowPollManagerModal(false);
                            }}
                          >
                            {item.poll.isActive ? '진행 중 (종료)' : '이 설문 시작'}
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn btn-outline btn-xs"
                              onClick={() => {
                                onImportPoll(item.poll, false);
                                setShowPollManagerModal(false);
                              }}
                            >
                              목록에 추가
                            </button>
                            <button
                              type="button"
                              className="btn btn-primary btn-xs"
                              onClick={() => {
                                onImportPoll(item.poll, true);
                                setShowPollManagerModal(false);
                              }}
                            >
                              가져와서 즉시 시작
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="btn-row end">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowPollManagerModal(false)}
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 강의 리포트 모달 */}
      {showReportModal && (
        <div className="modal-backdrop" onClick={() => setShowReportModal(false)}>
          <div className="card modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="sidebar-card-header">
              <div>
                <h2>강의 종료 리포트</h2>
                <p className="muted-text-xs">
                  질문 답변 현황과 설문 결과를 정리된 양식으로 확인하거나 Markdown으로 복사할 수 있습니다.
                </p>
              </div>
              <div className="tab-group">
                <button
                  type="button"
                  className={`tab-btn ${reportViewMode === 'formatted' ? 'active' : ''}`}
                  onClick={() => setReportViewMode('formatted')}
                >
                  리포트 양식
                </button>
                <button
                  type="button"
                  className={`tab-btn ${reportViewMode === 'markdown' ? 'active' : ''}`}
                  onClick={() => setReportViewMode('markdown')}
                >
                  Markdown 원문
                </button>
              </div>
            </div>

            {reportViewMode === 'markdown' ? (
              <pre className="report-preview">{generateMarkdownReport()}</pre>
            ) : (
              <div className="report-formatted-body">
                {/* 리포트 요약 헤더 */}
                <div className="report-summary-box">
                  <div className="btn-row">
                    <span className="code-badge">{session.code}</span>
                    <span className="tag-pill">{session.organizationName}</span>
                    <span className="muted-text-xs">{session.hostName}</span>
                    <span className="muted-text-xs">참여 {session.participantCount}명</span>
                  </div>
                  <h3>{session.title}</h3>
                  <div className="report-pace-pills">
                    <span className="status-pill status-answering">
                      이해됨 {session.pace.good}
                    </span>
                    <span className="status-pill status-deferred">
                      빨라요 {session.pace.fast}
                    </span>
                    <span className="tag-pill">
                      다시 설명 {session.pace.confused}
                    </span>
                  </div>
                </div>

                {/* 답변 완료 질문 */}
                <div className="report-section">
                  <h4>
                    답변 완료 질문 (
                    {session.questions.filter((q) => q.status === 'answered').length}건)
                  </h4>
                  {session.questions.filter((q) => q.status === 'answered').length === 0 ? (
                    <p className="muted-text-xs">답변 완료된 질문이 없습니다.</p>
                  ) : (
                    <div className="report-item-list">
                      {session.questions
                        .filter((q) => q.status === 'answered')
                        .map((q) => (
                          <div key={q.id} className="report-q-item">
                            <div className="btn-row">
                              <span className="vote-pill">공감 {q.upvotes}</span>
                              {q.tag && <span className="tag-pill">{q.tag}</span>}
                            </div>
                            <p className="report-q-text">{q.content}</p>
                            {q.hostReply && (
                              <div className="host-reply-box">
                                <strong>강사 답변:</strong> {q.hostReply}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* 확인중 / 답변중 / 보류 질문 */}
                <div className="report-section">
                  <h4>
                    미답변 · 보류 질문 (
                    {session.questions.filter((q) => q.status !== 'answered').length}건)
                  </h4>
                  {session.questions.filter((q) => q.status !== 'answered').length === 0 ? (
                    <p className="muted-text-xs">모든 질문에 답변이 완료되었습니다.</p>
                  ) : (
                    <div className="report-item-list">
                      {session.questions
                        .filter((q) => q.status !== 'answered')
                        .map((q) => (
                          <div key={q.id} className="report-q-item">
                            <div className="btn-row">
                              <span className="vote-pill">공감 {q.upvotes}</span>
                              <span className="tag-pill">
                                {q.status === 'deferred'
                                  ? '보류'
                                  : q.status === 'answering'
                                    ? '답변중'
                                    : '확인중'}
                              </span>
                              {q.tag && <span className="tag-pill">{q.tag}</span>}
                            </div>
                            <p className="report-q-text">{q.content}</p>
                            {q.hostReply && (
                              <div className="host-reply-box">
                                <strong>강사 메모:</strong> {q.hostReply}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* 설문 결과 */}
                <div className="report-section">
                  <h4>설문 결과 ({session.polls.length}건)</h4>
                  {session.polls.length === 0 ? (
                    <p className="muted-text-xs">진행된 설문이 없습니다.</p>
                  ) : (
                    <div className="report-item-list">
                      {session.polls.map((poll) => (
                        <div key={poll.id} className="report-q-item">
                          <div className="btn-row">
                            <span className="tag-pill">
                              {poll.type === 'multiple'
                                ? '객관식'
                                : poll.type === 'ox'
                                  ? 'OX 퀴즈'
                                  : '워드클라우드'}
                            </span>
                            <span className="muted-text-xs">총 {poll.totalVotes}명 응답</span>
                          </div>
                          <strong>{poll.title}</strong>
                          {poll.type === 'wordcloud' ? (
                            <div className="report-word-chips">
                              {Object.entries(poll.wordEntries)
                                .sort((a, b) => b[1] - a[1])
                                .map(([word, count]) => (
                                  <span key={word} className="tag-pill">
                                    {word} ({count})
                                  </span>
                                ))}
                            </div>
                          ) : (
                            <div className="report-poll-bars">
                              {poll.options.map((opt) => {
                                const pct =
                                  poll.totalVotes > 0
                                    ? Math.round((opt.votes / poll.totalVotes) * 100)
                                    : 0;
                                return (
                                  <div key={opt.id} className="report-poll-row">
                                    <span>{opt.label}</span>
                                    <div className="pace-track">
                                      <div
                                        className="pace-fill good"
                                        style={{ width: `${pct}%` }}
                                      />
                                    </div>
                                    <span className="muted-text-xs">
                                      {pct}% ({opt.votes}명)
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="btn-row end">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  navigator.clipboard?.writeText(generateMarkdownReport());
                  setCopiedReport(true);
                  setTimeout(() => setCopiedReport(false), 2000);
                }}
              >
                {copiedReport ? '복사 완료!' : 'Markdown 복사'}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowReportModal(false)}
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
