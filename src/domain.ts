export type Status = 'Идея' | 'Запланировано' | 'В работе' | 'Готово';

export type BacklogItem = {
  id: string;
  title: string;
  description: string;
  reach: number;
  impact: number;
  confidence: number;
  effort: number;
  status: Status;
  decisionNote: string;
};

export type BacklogForm = Omit<BacklogItem, 'id'>;

export type BacklogSummary = {
  total: number;
  averageScore: number;
  topFeature: string;
  highPriorityCount: number;
};

export const STATUSES: Status[] = ['Идея', 'Запланировано', 'В работе', 'Готово'];

export const HIGH_PRIORITY_SCORE = 100;

export const EMPTY_FORM: BacklogForm = {
  title: '',
  description: '',
  reach: 100,
  impact: 2,
  confidence: 80,
  effort: 2,
  status: 'Идея',
  decisionNote: '',
};
