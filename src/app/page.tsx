'use client';

import { useState, useCallback } from 'react';
import { TodoFilters as FiltersType, Todo } from '@/lib/types';
import { useTodos } from '@/lib/store';
import { findTodoByTitle, filterTodos } from '@/lib/todos';
import TodoForm from '@/components/TodoForm';
import TodoFilters from '@/components/TodoFilters';
import TodoItem from '@/components/TodoItem';
import ChatInterface from '@/components/ChatInterface';

export default function Home() {
  const [filters, setFilters] = useState<FiltersType>({
    status: 'all',
    priority: 'all',
  });

  const { todos, allTodos, add, update, remove, emitChange } = useTodos(filters);

  const counts = {
    total: allTodos.length,
    pending: allTodos.filter((t) => t.status === 'pending').length,
    completed: allTodos.filter((t) => t.status === 'completed').length,
  };

  const handleChatAction = useCallback(
    (action: {
      type: string;
      todoId?: string;
      data?: Partial<Todo>;
      filters?: Record<string, string>;
      matchBy?: { title?: string };
    }) => {
      switch (action.type) {
        case 'create':
          if (action.data?.title) {
            add({
              title: action.data.title,
              description: action.data.description,
              priority: action.data.priority,
              dueDate: action.data.dueDate,
            });
          }
          break;

        case 'update': {
          let targetId = action.todoId;
          if (!targetId && action.matchBy?.title) {
            const match = findTodoByTitle(action.matchBy.title);
            if (match) targetId = match.id;
          }
          if (targetId && action.data) {
            update(targetId, action.data);
          }
          break;
        }

        case 'delete': {
          let deleteId = action.todoId;
          if (!deleteId && action.matchBy?.title) {
            const match = findTodoByTitle(action.matchBy.title);
            if (match) deleteId = match.id;
          }
          if (deleteId) {
            remove(deleteId);
          }
          break;
        }

        case 'query':
          if (action.filters) {
            const newFilters: FiltersType = {
              status: (action.filters.status as FiltersType['status']) ?? 'all',
              priority: (action.filters.priority as FiltersType['priority']) ?? 'all',
            };
            setFilters(newFilters);
          }
          break;
      }
    },
    [add, update, remove]
  );

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Todo Vibe</h1>
        <p className="text-gray-500 mt-1">Manage your tasks with natural language</p>
      </header>

      <div className="space-y-4">
        <TodoForm onSubmit={add} />

        <TodoFilters filters={filters} onChange={setFilters} counts={counts} />

        <div className="space-y-2">
          {todos.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              {allTodos.length === 0
                ? 'No todos yet. Add one above or use the chat assistant!'
                : 'No todos match the current filters.'}
            </div>
          ) : (
            todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onUpdate={update}
                onDelete={remove}
              />
            ))
          )}
        </div>
      </div>

      <ChatInterface todos={allTodos} onAction={handleChatAction} />
    </main>
  );
}
