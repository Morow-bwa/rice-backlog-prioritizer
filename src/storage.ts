import { demoItems } from './demoData';
import { STATUSES, type BacklogItem, type Status } from './domain';

const STORAGE_KEY = 'rice-backlog-prioritizer-items';
const MAX_TEXT_LENGTH = 500;
const MAX_TITLE_LENGTH = 120;

function clampNumber(value: unknown, min: number, max: number, fallback: number) {
  const numberValue = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numberValue)) return fallback;
  return Math.min(max, Math.max(min, numberValue));
}

function normalizeText(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function normalizeStatus(value: unknown): Status {
  if (STATUSES.includes(value as Status)) return value as Status;

  const legacyStatusMap: Record<string, Status> = {
    Idea: 'Идея',
    Planned: 'Запланировано',
    'In Progress': 'В работе',
    Done: 'Готово',
  };

  return typeof value === 'string' ? legacyStatusMap[value] ?? 'Идея' : 'Идея';
}

function createFallbackId(index: number) {
  return `restored-${Date.now()}-${index}`;
}

function normalizeItem(value: unknown, index: number): BacklogItem | null {
  if (!value || typeof value !== 'object') return null;

  const record = value as Partial<Record<keyof BacklogItem, unknown>>;
  const title = normalizeText(record.title, MAX_TITLE_LENGTH);
  if (!title) return null;

  // LocalStorage is user-controlled input, so every persisted field is narrowed before rendering.
  return {
    id: normalizeText(record.id, 80) || createFallbackId(index),
    title,
    description: normalizeText(record.description, MAX_TEXT_LENGTH),
    reach: clampNumber(record.reach, 0, 1_000_000, 0),
    impact: clampNumber(record.impact, 0, 10, 0),
    confidence: clampNumber(record.confidence, 0, 100, 0),
    effort: clampNumber(record.effort, 0.5, 10_000, 1),
    status: normalizeStatus(record.status),
    decisionNote: normalizeText(record.decisionNote, MAX_TEXT_LENGTH),
  };
}

export function loadBacklogItems(): BacklogItem[] {
  const savedItems = localStorage.getItem(STORAGE_KEY);
  if (!savedItems) return demoItems;

  try {
    const parsed: unknown = JSON.parse(savedItems);
    if (!Array.isArray(parsed)) return demoItems;

    const normalizedItems = parsed
      .map((item, index) => normalizeItem(item, index))
      .filter((item): item is BacklogItem => item !== null);

    return normalizedItems.length ? normalizedItems : demoItems;
  } catch {
    return demoItems;
  }
}

export function saveBacklogItems(items: BacklogItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
