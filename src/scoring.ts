import { HIGH_PRIORITY_SCORE, type BacklogItem, type BacklogSummary } from './domain';

type RiceInputs = Pick<BacklogItem, 'reach' | 'impact' | 'confidence' | 'effort'>;

const scoreFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

export function calculateRice(item: RiceInputs) {
  if (item.effort <= 0) return 0;
  return (item.reach * item.impact * (item.confidence / 100)) / item.effort;
}

export function sortByRice(items: BacklogItem[]) {
  return items.toSorted((a, b) => calculateRice(b) - calculateRice(a));
}

export function summarizeBacklog(items: BacklogItem[]): BacklogSummary {
  const sortedItems = sortByRice(items);
  const scores = items.map(calculateRice);
  const averageScore = scores.length
    ? scores.reduce((total, score) => total + score, 0) / scores.length
    : 0;

  return {
    total: items.length,
    averageScore,
    topFeature: sortedItems[0]?.title ?? 'Пока нет фич',
    highPriorityCount: scores.filter((score) => score >= HIGH_PRIORITY_SCORE).length,
  };
}

export function formatScore(score: number) {
  return scoreFormatter.format(score);
}
