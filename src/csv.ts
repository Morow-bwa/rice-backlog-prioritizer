import type { BacklogItem } from './domain';
import { calculateRice, formatScore } from './scoring';

function csvEscape(value: string | number) {
  const text = String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export function createBacklogCsv(items: BacklogItem[]) {
  const rows = [
    [
      'Название',
      'Описание',
      'Reach',
      'Impact',
      'Confidence',
      'Effort',
      'RICE Score',
      'Статус',
      'Decision Note',
    ],
    ...items.map((item) => [
      item.title,
      item.description,
      item.reach,
      item.impact,
      item.confidence,
      item.effort,
      formatScore(calculateRice(item)),
      item.status,
      item.decisionNote,
    ]),
  ];

  return rows.map((row) => row.map(csvEscape).join(',')).join('\n');
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  anchor.click();
  URL.revokeObjectURL(url);
}
