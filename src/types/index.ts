export type SectionId = 'home' | 'tutors' | 'ai' | 'reviews';

export type ThemeMode = 'dark' | 'light';

export type SubjectKey = 'math' | 'phys' | 'chem' | 'cs' | 'eng' | 'rus';

export type SubjectName =
  | 'Математика'
  | 'Физика'
  | 'Химия'
  | 'Информатика'
  | 'Английский язык'
  | 'Русский язык';

export type TutorGoal =
  | 'Подтянуть базу'
  | 'Разбор ДЗ'
  | 'Подготовка к СОР/СОЧ и экзаменам';

export type GradeLevel = '9 класс' | '10 класс' | '11 класс';

export interface AppSettings {
  theme: ThemeMode;
  newYear: boolean;
  snow: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  grade: GradeLevel;
}

export interface BookingRecord {
  id: string;
  tutorName: string;
  subject: string;
  grade: GradeLevel;
  slot: string;
  topic: string;
  contact: string;
  status: 'new' | 'confirmed' | 'done' | 'cancelled';
  createdAt: string;
  isCloud?: boolean;
}

export interface SubjectInfo {
  key: SubjectKey;
  name: SubjectName;
  badgeClass: string;
  shortDesc: string;
  formulaPreview: string;
  grades: string;
  topics: string[];
  tutorsCount: number;
  priceFrom: number;
  sampleQuestion: string;
  sampleSteps: Array<{ num: string; text: string }>;
  sampleResult: string;
}

export interface Tutor {
  id: string;
  initials: string;
  name: string;
  subject: SubjectName;
  subjectKey: SubjectKey;
  rating: number;
  reviewsCount: number;
  experienceYears: number;
  experienceLabel: string;
  education: string;
  goals: TutorGoal[];
  primaryGoal: TutorGoal;
  desc: string;
  slots: string[];
  price: number;
  durationMin: number;
  city: string;
  responseTime: string;
}

export interface BookingPrefill {
  tutorName?: string;
  subject?: string;
  slot?: string;
  topic?: string;
  grade?: GradeLevel;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  subject: string;
  timestamp: number;
  streaming?: boolean;
  isDemo?: boolean;
  isError?: boolean;
}

export interface ReviewItem {
  id: string;
  userId?: string;
  name: string;
  grade: GradeLevel;
  subject: SubjectName;
  tutorName?: string;
  rating: number;
  text: string;
  date: string;
  isLocal?: boolean;
  isCloud?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  badge?: string;
  price: number;
  perLesson?: string;
  unit: string;
  desc: string;
  features: string[];
  topicPrefill: string;
  highlighted?: boolean;
}

export interface LessonFormatTab {
  id: string;
  label: string;
  title: string;
  desc: string;
  checklist: string[];
  previewTitle: string;
  previewBadge: string;
  previewCode: string;
  previewFooter: string;
}
