export type ViewMode = 'landing' | 'hub' | 'knowledge' | 'host' | 'guest' | 'presenter';

export interface InstructorProfile {
  name: string;
  title: string;
  bio: string;
}

export type QuestionStatus = 'pending_approval' | 'waiting' | 'answering' | 'answered' | 'deferred';

export type ContentVisibility = 'public' | 'host_only';

export interface TopicSection {
  id: string;
  title: string;
  order: number;
}

export interface SectionNote {
  id: string;
  topicId: string;
  sectionId: string;
  title: string;
  content: string;
  visibility: ContentVisibility;
  updatedAt: number;
}

export interface FaqItem {
  id: string;
  topicId: string;
  sectionId: string;
  questionTitle: string;
  canonicalAnswer: string;
  visibility: ContentVisibility;
  linkedQuestionIds: string[];
  sourceLabels: string[];
  createdAt: number;
}

export interface Topic {
  id: string;
  title: string;
  description: string;
  sections: TopicSection[];
  createdAt: number;
}

export interface Question {
  id: string;
  author: string;
  isAnonymous: boolean;
  content: string;
  sectionId?: string;
  tag?: string;
  upvotes: number;
  status: QuestionStatus;
  hostReply?: string;
  clusterLabel?: string;
  linkedFaqId?: string;
  createdAt: number;
}

export type PollType = 'multiple' | 'ox' | 'wordcloud';

export interface PollOption {
  id: string;
  label: string;
  votes: number;
  isCorrect?: boolean;
}

export interface Poll {
  id: string;
  type: PollType;
  title: string;
  options: PollOption[];
  wordEntries: Record<string, number>;
  isActive: boolean;
  showResults: boolean;
  totalVotes: number;
  createdAt: number;
}

export interface PaceVotes {
  good: number;
  fast: number;
  confused: number;
}

export type MediaType = 'image' | 'video';

export interface PresentationMaterial {
  id: string;
  topicId: string;
  title: string;
  type: MediaType;
  url: string;
  caption?: string;
  createdAt: number;
}

export type PresenterFocus =
  | { type: 'idle' }
  | { type: 'question'; questionId: string }
  | { type: 'poll'; pollId: string }
  | { type: 'material'; materialId: string };

export interface AskQSession {
  code: string;
  topicId: string;
  title: string;
  organizationName: string;
  hostName: string;
  isPublic: boolean;
  moderationEnabled: boolean;
  participantCount: number;
  activeSectionId?: string;
  enabledSectionIds: string[];
  questions: Question[];
  polls: Poll[];
  pace: PaceVotes;
  presenterFocus: PresenterFocus;
  presenterTheme: 'dark' | 'light';
}
