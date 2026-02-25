'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import TaskCard from '@/components/TaskCard';
import TaskModal from '@/components/TaskModal';
import Pagination from '@/components/Pagination';
import SearchInput from '@/components/SearchInput';
import StatusFilter from '@/components/StatusFilter';
import { TaskCardSkeleton } from '@/components/Skeleton';
import { useTasks } from '@/hooks/useTasks';
import { Task } from '@/lib/types';

export default function DashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const {
    tasks,
    isLoading,
    error,
    page,
    setPage,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    totalPages,
    totalItems,
    refetch,
  } = useTasks();

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSuccess = () => {
    handleCloseModal();
    refetch();
  };

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-heading font-bold text-ink-primary">My Tasks</h1>
            <p className="text-ink-secondary text-sm mt-1">
              {totalItems > 0 ? `${totalItems} task${totalItems !== 1 ? 's' : ''} total` : 'No tasks yet'}
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-primary shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Task
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <SearchInput value={search} onChange={setSearch} />
          <StatusFilter value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1); }} />
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <TaskCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-24">
            <p className="text-red-400">{error}</p>
            <button onClick={refetch} className="btn-secondary mt-4">Retry</button>
          </div>
        ) : tasks.length === 0 ? (
          <EmptyState
            hasFilters={!!search || !!statusFilter}
            onClear={() => { setSearch(''); setStatusFilter(''); }}
            onCreate={() => setIsModalOpen(true)}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={handleEdit}
                  onDelete={refetch}
                />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="mt-8">
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            )}
          </>
        )}
      </main>

      {isModalOpen && (
        <TaskModal
          task={editingTask}
          onClose={handleCloseModal}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}

/* ─── Empty state component ──────────────────────────────────────────────── */
function EmptyState({
  hasFilters,
  onClear,
  onCreate,
}: {
  hasFilters: boolean;
  onClear: () => void;
  onCreate: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-surface-card border border-surface-border flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-ink-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </div>
      <h3 className="font-heading font-semibold text-ink-primary mb-1">
        {hasFilters ? 'No tasks match your filters' : 'No tasks yet'}
      </h3>
      <p className="text-ink-secondary text-sm text-center max-w-xs">
        {hasFilters
          ? 'Try adjusting your search or status filter.'
          : 'Create your first task to get started.'}
      </p>
      <div className="flex gap-3 mt-5">
        {hasFilters && (
          <button onClick={onClear} className="btn-secondary">
            Clear filters
          </button>
        )}
        <button onClick={onCreate} className="btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Task
        </button>
      </div>
    </div>
  );
}
