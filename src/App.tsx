import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { BacklogTable, Header, Insights, ItemForm, SummaryCards } from './components';
import { createBacklogCsv, downloadCsv } from './csv';
import { demoItems } from './demoData';
import { EMPTY_FORM, type BacklogForm, type BacklogItem, type Status } from './domain';
import { sortByRice, summarizeBacklog } from './scoring';
import { loadBacklogItems, saveBacklogItems } from './storage';

const numericFields = new Set(['reach', 'impact', 'confidence', 'effort']);

function toFormState(item: BacklogItem): BacklogForm {
  return {
    title: item.title,
    description: item.description,
    reach: item.reach,
    impact: item.impact,
    confidence: item.confidence,
    effort: item.effort,
    status: item.status,
    decisionNote: item.decisionNote,
  };
}

export function App() {
  const [items, setItems] = useState<BacklogItem[]>(loadBacklogItems);
  const [form, setForm] = useState<BacklogForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<Status | 'All'>('All');

  useEffect(() => {
    saveBacklogItems(items);
  }, [items]);

  const sortedItems = useMemo(() => sortByRice(items), [items]);
  const filteredItems = useMemo(
    () =>
      statusFilter === 'All'
        ? sortedItems
        : sortedItems.filter((item) => item.status === statusFilter),
    [sortedItems, statusFilter],
  );
  const topPriorityIds = useMemo(
    () => new Set(sortedItems.slice(0, 3).map((item) => item.id)),
    [sortedItems],
  );
  const summary = useMemo(() => summarizeBacklog(items), [items]);
  const topThree = sortedItems.slice(0, 3);
  const trimmedTitle = form.title.trim();
  const canSubmit = trimmedTitle.length > 0;

  function updateFormField(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: numericFields.has(name) ? Number(value) : value,
    }));
  }

  function submitItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    if (editingId) {
      setItems((current) =>
        current.map((item) =>
          item.id === editingId ? { ...item, ...form, title: trimmedTitle } : item,
        ),
      );
      setEditingId(null);
    } else {
      setItems((current) => [
        ...current,
        {
          ...form,
          id: crypto.randomUUID(),
          title: trimmedTitle,
        },
      ]);
    }

    setForm(EMPTY_FORM);
  }

  function startEditing(item: BacklogItem) {
    setEditingId(item.id);
    setForm(toFormState(item));
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function deleteItem(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
    if (editingId === id) cancelEditing();
  }

  function resetDemoData() {
    setItems(demoItems);
    cancelEditing();
    setStatusFilter('All');
  }

  function exportCsv() {
    downloadCsv('rice-backlog.csv', createBacklogCsv(sortedItems));
  }

  return (
    <main className="app-shell">
      <Header onResetDemoData={resetDemoData} onExportCsv={exportCsv} />
      <SummaryCards summary={summary} />

      <section className="workspace-grid">
        <ItemForm
          form={form}
          isEditing={editingId !== null}
          canSubmit={canSubmit}
          onChange={updateFormField}
          onSubmit={submitItem}
          onCancelEditing={cancelEditing}
        />
        <BacklogTable
          filteredItems={filteredItems}
          sortedItems={sortedItems}
          statusFilter={statusFilter}
          topPriorityIds={topPriorityIds}
          onStatusFilterChange={setStatusFilter}
          onEdit={startEditing}
          onDelete={deleteItem}
        />
      </section>

      <Insights topThree={topThree} />
    </main>
  );
}
