import { ChangeEvent, FormEvent } from 'react';
import {
  BarChart3,
  Download,
  Edit3,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  STATUSES,
  type BacklogForm,
  type BacklogItem,
  type BacklogSummary,
  type Status,
} from './domain';
import { calculateRice, formatScore } from './scoring';

const statusClassNames: Record<Status, string> = {
  Идея: 'status-idea',
  Запланировано: 'status-planned',
  'В работе': 'status-in-progress',
  Готово: 'status-done',
};

type HeaderProps = {
  onResetDemoData: () => void;
  onExportCsv: () => void;
};

export function Header({ onResetDemoData, onExportCsv }: HeaderProps) {
  return (
    <header className="app-header">
      <div>
        <h1>RICE Backlog Prioritizer</h1>
        <p>Приоритизируйте продуктовые идеи по Reach, Impact, Confidence и Effort</p>
      </div>
      <div className="header-actions">
        <button className="button secondary" type="button" onClick={onResetDemoData}>
          <RotateCcw size={16} aria-hidden="true" />
          Сбросить демо-данные
        </button>
        <button className="button primary" type="button" onClick={onExportCsv}>
          <Download size={16} aria-hidden="true" />
          Экспорт CSV
        </button>
      </div>
    </header>
  );
}

export function SummaryCards({ summary }: { summary: BacklogSummary }) {
  return (
    <section className="summary-grid" aria-label="Сводка backlog">
      <article>
        <span>Всего фич</span>
        <strong>{summary.total}</strong>
      </article>
      <article>
        <span>Средний RICE Score</span>
        <strong>{formatScore(summary.averageScore)}</strong>
      </article>
      <article>
        <span>Топ-фича</span>
        <strong>{summary.topFeature}</strong>
      </article>
      <article>
        <span>Высокий приоритет</span>
        <strong>{summary.highPriorityCount}</strong>
      </article>
    </section>
  );
}

type ItemFormProps = {
  form: BacklogForm;
  isEditing: boolean;
  canSubmit: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancelEditing: () => void;
};

export function ItemForm({
  form,
  isEditing,
  canSubmit,
  onChange,
  onSubmit,
  onCancelEditing,
}: ItemFormProps) {
  return (
    <form className="panel form-panel" onSubmit={onSubmit}>
      <div className="panel-heading">
        <div>
          <h2>{isEditing ? 'Редактировать backlog item' : 'Добавить backlog item'}</h2>
          <p>Оценивайте идеи по единой шкале, чтобы сравнение было объективным.</p>
        </div>
        {isEditing && (
          <button
            className="icon-button"
            type="button"
            aria-label="Отменить редактирование"
            onClick={onCancelEditing}
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      <label>
        Название фичи
        <input
          name="title"
          value={form.title}
          onChange={onChange}
          placeholder="Например: чеклист онбординга"
          required
          maxLength={120}
        />
      </label>

      <label>
        Краткое описание
        <textarea
          name="description"
          value={form.description}
          onChange={onChange}
          placeholder="Какую проблему решает эта идея?"
          rows={3}
          maxLength={500}
        />
      </label>

      <div className="score-inputs">
        <label>
          Reach
          <input name="reach" type="number" min="0" max="1000000" value={form.reach} onChange={onChange} />
        </label>
        <label>
          Impact
          <input name="impact" type="number" min="0" max="10" step="0.5" value={form.impact} onChange={onChange} />
        </label>
        <label>
          Confidence, %
          <input name="confidence" type="number" min="0" max="100" value={form.confidence} onChange={onChange} />
        </label>
        <label>
          Effort
          <input name="effort" type="number" min="0.5" max="10000" step="0.5" value={form.effort} onChange={onChange} />
        </label>
      </div>

      <label>
        Статус
        <select name="status" value={form.status} onChange={onChange}>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>

      <label>
        Decision note
        <textarea
          name="decisionNote"
          value={form.decisionNote}
          onChange={onChange}
          placeholder="Почему эту идею стоит поднять или опустить в roadmap?"
          rows={3}
          maxLength={500}
        />
      </label>

      <div className="form-footer">
        <span>
          Текущий score: <strong>{formatScore(calculateRice(form))}</strong>
        </span>
        <button className="button primary" type="submit" disabled={!canSubmit}>
          {isEditing ? <Save size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          {isEditing ? 'Сохранить' : 'Добавить'}
        </button>
      </div>
    </form>
  );
}

type BacklogTableProps = {
  filteredItems: BacklogItem[];
  sortedItems: BacklogItem[];
  statusFilter: Status | 'All';
  topPriorityIds: Set<string>;
  onStatusFilterChange: (status: Status | 'All') => void;
  onEdit: (item: BacklogItem) => void;
  onDelete: (id: string) => void;
};

export function BacklogTable({
  filteredItems,
  sortedItems,
  statusFilter,
  topPriorityIds,
  onStatusFilterChange,
  onEdit,
  onDelete,
}: BacklogTableProps) {
  return (
    <section className="panel table-panel">
      <div className="panel-heading table-heading">
        <div>
          <h2>Backlog</h2>
          <p>Автоматически отсортирован по RICE Score от большего к меньшему.</p>
        </div>
        <label className="filter-label">
          <span>Фильтр по статусу</span>
          <select
            className="status-filter"
            value={statusFilter}
            onChange={(event) => onStatusFilterChange(event.target.value as Status | 'All')}
          >
            <option value="All">Все статусы</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="table-scroll" aria-live="polite">
        <table>
          <thead>
            <tr>
              <th scope="col">Приоритет</th>
              <th scope="col">Фича</th>
              <th scope="col">Статус</th>
              <th scope="col">Reach</th>
              <th scope="col">Impact</th>
              <th scope="col">Confidence</th>
              <th scope="col">Effort</th>
              <th scope="col">Score</th>
              <th scope="col">Decision note</th>
              <th scope="col">Действия</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item) => {
              const score = calculateRice(item);
              const absoluteRank = sortedItems.findIndex((candidate) => candidate.id === item.id) + 1;
              const isTopPriority = topPriorityIds.has(item.id);

              return (
                <tr key={item.id} className={isTopPriority ? 'top-priority' : undefined}>
                  <td>
                    <span className="priority-rank">#{absoluteRank}</span>
                  </td>
                  <td className="feature-cell">
                    <strong>{item.title}</strong>
                    <span>{item.description}</span>
                  </td>
                  <td>
                    <span className={`status ${statusClassNames[item.status]}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>{item.reach}</td>
                  <td>{item.impact}</td>
                  <td>{item.confidence}%</td>
                  <td>{item.effort}</td>
                  <td>
                    <strong>{formatScore(score)}</strong>
                  </td>
                  <td className="note-cell">{item.decisionNote || 'Нет заметки'}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="icon-button"
                        type="button"
                        aria-label={`Редактировать ${item.title}`}
                        onClick={() => onEdit(item)}
                      >
                        <Edit3 size={16} aria-hidden="true" />
                      </button>
                      <button
                        className="icon-button danger"
                        type="button"
                        aria-label={`Удалить ${item.title}`}
                        onClick={() => onDelete(item.id)}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredItems.length === 0 && (
          <div className="empty-state">Нет backlog items с таким статусом.</div>
        )}
      </div>
    </section>
  );
}

export function Insights({ topThree }: { topThree: BacklogItem[] }) {
  const maxScore = Math.max(...topThree.map(calculateRice), 1);

  return (
    <section className="insights-grid">
      <article className="panel">
        <div className="panel-heading">
          <div>
            <h2>Как считается RICE</h2>
            <p>Единая формула помогает снизить субъективность приоритизации.</p>
          </div>
          <BarChart3 size={20} aria-hidden="true" />
        </div>
        <p className="formula">(Reach x Impact x Confidence) / Effort = RICE Score</p>
        <p className="muted">
          Confidence вводится в процентах. Чем выше Reach, Impact и Confidence, тем выше приоритет. Чем выше Effort, тем ниже итоговый score.
        </p>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <div>
            <h2>Топ-3 фичи</h2>
            <p>Идеи с самым высоким RICE Score в текущем backlog.</p>
          </div>
        </div>
        <ol className="top-list">
          {topThree.map((item, index) => {
            const score = calculateRice(item);
            const barWidth = `${Math.max((score / maxScore) * 100, 8)}%`;

            return (
              <li className="top-card" key={item.id}>
                <span>#{index + 1}</span>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.decisionNote || item.description}</p>
                  <div className="score-bar" aria-hidden="true">
                    <i style={{ width: barWidth }} />
                  </div>
                </div>
                <b>{formatScore(score)}</b>
              </li>
            );
          })}
        </ol>
      </article>
    </section>
  );
}
