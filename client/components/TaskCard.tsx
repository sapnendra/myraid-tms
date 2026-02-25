'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { tasksApi } from '@/lib/api';
import type { Task } from '@/lib/types';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: () => void;
}

const STATUS_CONFIG = {
  pending: { label: 'Pending', className: 'status-pending' },
  'in-progress': { label: 'In Progress', className: 'status-in-progress' },
  completed: { label: 'Completed', className: 'status-completed' },
} as const;

export default function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const statusCfg = STATUS_CONFIG[task.status];

  const handleDelete = async () => {
    if (!confirm('Delete this task? This action cannot be undone.')) return;
    setIsDeleting(true);
    try {
      await tasksApi.delete(task._id);
      toast.success('Task deleted.');
      onDelete();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete task.';
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const formattedDate = new Date(task.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <article className="card group flex flex-col gap-3 hover:border-surface-hover hover:shadow-glow transition-all duration-200 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-heading font-semibold text-ink-primary text-sm leading-snug line-clamp-2 flex-1">
          {task.title}
        </h3>
        <span className={statusCfg.className}>{statusCfg.label}</span>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-ink-secondary text-sm leading-relaxed line-clamp-3">{task.description}</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-3 border-t border-surface-border">
        <time dateTime={task.createdAt} className="text-ink-muted text-xs">
          {formattedDate}
        </time>

        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            aria-label="Edit task"
            className="p-1.5 rounded-lg hover:bg-surface-hover text-ink-secondary hover:text-ink-primary transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            aria-label="Delete task"
            className="p-1.5 rounded-lg hover:bg-red-500/10 text-ink-secondary hover:text-red-400 transition-colors"
          >
            {isDeleting ? (
              <span className="w-3.5 h-3.5 block rounded-full border-2 border-red-400/30 border-t-red-400 animate-spin" />
            ) : (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
