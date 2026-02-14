'use client';

import { TodoFilters as Filters } from '@/lib/types';

interface TodoFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  counts: { total: number; pending: number; completed: number };
}

export default function TodoFilters({ filters, onChange, counts }: TodoFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-500">Status:</span>
        <div className="flex rounded-lg overflow-hidden border border-gray-300">
          {(['all', 'pending', 'completed'] as const).map((s) => (
            <button
              key={s}
              onClick={() => onChange({ ...filters, status: s })}
              className={`px-3 py-1.5 text-sm capitalize transition-colors ${
                filters.status === s
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {s}
              {s === 'all' && ` (${counts.total})`}
              {s === 'pending' && ` (${counts.pending})`}
              {s === 'completed' && ` (${counts.completed})`}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-500">Priority:</span>
        <div className="flex rounded-lg overflow-hidden border border-gray-300">
          {(['all', 'low', 'medium', 'high'] as const).map((p) => (
            <button
              key={p}
              onClick={() => onChange({ ...filters, priority: p })}
              className={`px-3 py-1.5 text-sm capitalize transition-colors ${
                filters.priority === p
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
