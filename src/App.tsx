// @refresh reset
import { useEffect, useState } from 'react';
import { CustomSelect } from './components/CustomSelect';
import { GuestView } from './components/GuestView';
import { HostView } from './components/HostView';
import { IconSparkles, IconUser } from './components/Icons';
import { InstructorHubView } from './components/InstructorHubView';
import { KnowledgeHubView } from './components/KnowledgeHubView';
import { LandingView } from './components/LandingView';
import { PresenterView } from './components/PresenterView';
import { useAskQStore } from './store/useAskQStore';
import type { ViewMode } from './types/askq';

function getInitialView(): ViewMode {
  const params = new URLSearchParams(window.location.search);
  const v = params.get('view');
  if (
    v === 'host' ||
    v === 'guest' ||
    v === 'presenter' ||
    v === 'landing' ||
    v === 'hub' ||
    v === 'knowledge'
  ) {
    return v;
  }
  return 'landing';
}

export function App() {
  return <AppInner key="choi-buja-v4-live" />;
}

function AppInner() {
  const [view, setView] = useState<ViewMode>(getInitialView);
  const store = useAskQStore();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get('code');
    if (codeParam) {
      store.selectSession(codeParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileName, setProfileName] = useState(store.instructorProfile.name);
  const [profileTitle, setProfileTitle] = useState(store.instructorProfile.title);
  const [profileBio, setProfileBio] = useState(store.instructorProfile.bio);
  const [applyToAll, setApplyToAll] = useState(true);

  const navigate = (nextView: ViewMode) => {
    setView(nextView);
    const url = new URL(window.location.href);
    if (nextView === 'landing') {
      url.searchParams.delete('view');
    } else {
      url.searchParams.set('view', nextView);
    }
    window.history.pushState({}, '', url);
  };

  useEffect(() => {
    const handlePop = () => setView(getInitialView());
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const openInNewTab = (targetView: 'guest' | 'presenter') => {
    const url = new URL(window.location.href);
    url.searchParams.set('view', targetView);
    window.open(url.toString(), '_blank', 'noopener');
  };

  if (view === 'presenter') {
    return (
      <PresenterView
        session={store.session}
        materials={store.materials}
        onToggleTheme={store.togglePresenterTheme}
        onNavigate={navigate}
      />
    );
  }

  const sessionTopic = store.topics.find((t) => t.id === store.session.topicId);
  const currentRole: 'guest' | 'host' =
    view === 'landing' || view === 'guest' ? 'guest' : 'host';

  return (
    <div className="app-root">
      <nav className="proto-navbar">
        <div className="proto-navbar-inner">
          <div className="nav-left-group">
            <button type="button" className="brand-btn" onClick={() => navigate('landing')}>
              <span className="brand-logo">
                <IconSparkles className="icon-sm" />
              </span>
              <span>AskQ</span>
              <span className="proto-chip">DEV</span>
            </button>

            {/* 개발/테스트용 역할 분리 스위치 */}
            <div className="role-switcher" role="group" aria-label="테스트 역할 전환">
              <button
                type="button"
                className={`role-btn ${currentRole === 'guest' ? 'active guest' : ''}`}
                onClick={() => navigate('landing')}
              >
                수강생 UI
              </button>
              <button
                type="button"
                className={`role-btn ${currentRole === 'host' ? 'active host' : ''}`}
                onClick={() => navigate('hub')}
              >
                강사 UI
              </button>
            </div>
          </div>

          <div className="nav-tabs" role="tablist" aria-label="화면 전환">
            {currentRole === 'guest' ? (
              <>
                <button
                  type="button"
                  className={`nav-tab ${view === 'landing' ? 'active' : ''}`}
                  onClick={() => navigate('landing')}
                >
                  강의실 선택 (입장)
                </button>
                <button
                  type="button"
                  className={`nav-tab ${view === 'guest' ? 'active' : ''}`}
                  onClick={() => navigate('guest')}
                >
                  수강생 참여 화면
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={`nav-tab ${view === 'hub' ? 'active' : ''}`}
                  onClick={() => navigate('hub')}
                >
                  강의 허브
                </button>
                <button
                  type="button"
                  className={`nav-tab ${view === 'knowledge' ? 'active' : ''}`}
                  onClick={() => navigate('knowledge')}
                >
                  지식 허브
                </button>
                <button
                  type="button"
                  className={`nav-tab ${view === 'host' ? 'active' : ''}`}
                  onClick={() => navigate('host')}
                >
                  라이브 컨트롤러
                </button>
              </>
            )}
          </div>

          <div className="btn-row">
            {currentRole === 'host' && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setProfileName(store.instructorProfile.name);
                  setProfileTitle(store.instructorProfile.title);
                  setProfileBio(store.instructorProfile.bio);
                  setApplyToAll(true);
                  setShowProfileModal(true);
                }}
              >
                <IconUser className="icon-xs" />
                {store.instructorProfile.name}
              </button>
            )}
            <CustomSelect
              value={store.session.code}
              onChange={(code) => store.selectSession(code)}
              ariaLabel="활성 세션 선택"
              options={store.sessions.map((s) => ({
                value: s.code,
                label: `${s.organizationName} (${s.code})`,
              }))}
            />
          </div>
        </div>
      </nav>

      <main className="app-main">
        {view === 'landing' && (
          <LandingView
            session={store.session}
            sessions={store.sessions}
            topics={store.topics}
            onNavigate={navigate}
            onSelectSession={store.selectSession}
            onResetDemo={() => store.resetDemo()}
          />
        )}

        {view === 'hub' && (
          <InstructorHubView
            topics={store.topics}
            activeTopic={store.activeTopic}
            sessions={store.sessions}
            sectionNotes={store.sectionNotes}
            faqs={store.faqs}
            defaultHostName={store.instructorProfile.name}
            onSelectTopic={store.selectTopic}
            onSelectSession={store.selectSession}
            onToggleSessionPublic={store.toggleSessionPublic}
            onUpdateSessionInfo={store.updateSessionInfo}
            onDeleteSession={store.deleteSession}
            onCreateTopic={store.createTopic}
            onUpdateTopic={store.updateTopic}
            onDeleteTopic={store.deleteTopic}
            onCreateSessionInTopic={store.createSessionInTopic}
            onNavigate={navigate}
          />
        )}

        {view === 'knowledge' && (
          <KnowledgeHubView
            topics={store.topics}
            activeTopic={store.activeTopic}
            sessions={store.sessions}
            sectionNotes={store.sectionNotes}
            faqs={store.faqs}
            onSelectTopic={store.selectTopic}
            onAddSection={store.addSection}
            onUpdateSection={store.updateSection}
            onDeleteSection={store.deleteSection}
            onAddSectionNote={store.addSectionNote}
            onUpdateSectionNote={store.updateSectionNote}
            onToggleNoteVisibility={store.toggleNoteVisibility}
            onDeleteSectionNote={store.deleteSectionNote}
            onPromoteQuestionToFaq={store.promoteQuestionToFaq}
            onLinkQuestionToFaq={store.linkQuestionToFaq}
            onUpdateFaq={store.updateFaq}
            onToggleFaqVisibility={store.toggleFaqVisibility}
            onDeleteFaq={store.deleteFaq}
          />
        )}

        {view === 'host' && (
          <HostView
            session={store.session}
            sessions={store.sessions}
            topics={store.topics}
            topic={sessionTopic}
            materials={store.materials}
            onSetActiveSection={store.setActiveSection}
            onUpdateStatus={store.updateQuestionStatus}
            onReplyQuestion={store.replyToQuestion}
            onDeleteQuestion={store.deleteQuestion}
            onToggleModeration={store.toggleModeration}
            onSetPresenterFocus={store.setPresenterFocus}
            onCreatePoll={store.createPoll}
            onUpdatePoll={store.updatePoll}
            onDeletePoll={store.deletePoll}
            onImportPoll={store.importPollToSession}
            onTogglePollActive={store.togglePollActive}
            onAddMaterial={store.addMaterial}
            onUpdateMaterial={store.updateMaterial}
            onDeleteMaterial={store.deleteMaterial}
            onResetPace={store.resetPaceVotes}
            onOpenWindow={openInNewTab}
          />
        )}

        {view === 'guest' && (
          <GuestView
            session={store.session}
            sessions={store.sessions}
            topic={sessionTopic}
            sectionNotes={store.sectionNotes}
            faqs={store.faqs}
            myUpvotes={store.myUpvotes}
            myPollVotes={store.myPollVotes}
            myQuestionIds={store.myQuestionIds}
            onSelectSession={store.selectSession}
            onAddQuestion={store.addQuestion}
            onToggleUpvote={store.toggleUpvote}
            onVotePollOption={store.votePollOption}
            onSubmitWordCloud={store.submitWordCloud}
            onSendPaceVote={store.sendPaceVote}
          />
        )}
      </main>

      {/* 강사 정보 수정 팝업 */}
      {showProfileModal && (
        <div className="modal-backdrop" onClick={() => setShowProfileModal(false)}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>강사 정보 수정</h2>
            <form
              className="stack-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!profileName.trim()) return;
                store.updateInstructorProfile(
                  { name: profileName, title: profileTitle, bio: profileBio },
                  applyToAll
                );
                setShowProfileModal(false);
              }}
            >
              <label className="field-label">
                강사명
                <input
                  type="text"
                  className="input"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="예: 박정훈 강사"
                  autoFocus
                />
              </label>
              <label className="field-label">
                소속 / 직함
                <input
                  type="text"
                  className="input"
                  value={profileTitle}
                  onChange={(e) => setProfileTitle(e.target.value)}
                  placeholder="예: 수석 컨설턴트 · 전문 강사"
                />
              </label>
              <label className="field-label">
                강사 소개
                <textarea
                  className="textarea"
                  rows={3}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  placeholder="수강생에게 보여질 간단한 강사 소개"
                />
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={applyToAll}
                  onChange={(e) => setApplyToAll(e.target.checked)}
                />
                기존 모든 강의실의 담당 강사명에도 일괄 반영
              </label>
              <div className="btn-row end">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowProfileModal(false)}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!profileName.trim()}
                >
                  저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
