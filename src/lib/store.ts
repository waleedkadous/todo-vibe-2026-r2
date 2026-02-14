import { useCallback, useSyncExternalStore } from 'react';
import { Todo, TodoFilters } from './types';
import { getAllTodos, createTodo, updateTodo, deleteTodo, filterTodos } from './todos';

type Listener = () => void;

const listeners = new Set<Listener>();

function emitChange() {
  listeners.forEach((l) => l());
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): Todo[] {
  return getAllTodos();
}

function getServerSnapshot(): Todo[] {
  return [];
}

export function useTodos(filters?: TodoFilters) {
  const todos = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const filtered =
    filters && (filters.status !== 'all' || filters.priority !== 'all')
      ? filterTodos(todos, filters)
      : todos;

  const add = useCallback(
    (data: Parameters<typeof createTodo>[0]) => {
      createTodo(data);
      emitChange();
    },
    []
  );

  const update = useCallback(
    (id: string, data: Parameters<typeof updateTodo>[1]) => {
      updateTodo(id, data);
      emitChange();
    },
    []
  );

  const remove = useCallback(
    (id: string) => {
      deleteTodo(id);
      emitChange();
    },
    []
  );

  return { todos: filtered, allTodos: todos, add, update, remove, emitChange };
}
