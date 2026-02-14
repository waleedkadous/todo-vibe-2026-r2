import { Todo, Priority, Status } from './types';

const STORAGE_KEY = 'todo-vibe-todos';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

export function getAllTodos(): Todo[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  return JSON.parse(raw) as Todo[];
}

function saveTodos(todos: Todo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

export function createTodo(data: {
  title: string;
  description?: string;
  priority?: Priority;
  dueDate?: string | null;
}): Todo {
  const now = new Date().toISOString();
  const todo: Todo = {
    id: generateId(),
    title: data.title,
    description: data.description ?? '',
    priority: data.priority ?? 'medium',
    dueDate: data.dueDate ?? null,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };
  const todos = getAllTodos();
  todos.push(todo);
  saveTodos(todos);
  return todo;
}

export function updateTodo(
  id: string,
  data: Partial<Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>>
): Todo | null {
  const todos = getAllTodos();
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) return null;
  todos[index] = {
    ...todos[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  saveTodos(todos);
  return todos[index];
}

export function deleteTodo(id: string): boolean {
  const todos = getAllTodos();
  const filtered = todos.filter((t) => t.id !== id);
  if (filtered.length === todos.length) return false;
  saveTodos(filtered);
  return true;
}

export function filterTodos(
  todos: Todo[],
  filters: {
    status?: Status | 'all';
    priority?: Priority | 'all';
    search?: string;
    dueBefore?: string;
    dueAfter?: string;
  }
): Todo[] {
  return todos.filter((todo) => {
    if (filters.status && filters.status !== 'all' && todo.status !== filters.status) {
      return false;
    }
    if (filters.priority && filters.priority !== 'all' && todo.priority !== filters.priority) {
      return false;
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (
        !todo.title.toLowerCase().includes(q) &&
        !todo.description.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    if (filters.dueBefore && todo.dueDate) {
      if (todo.dueDate > filters.dueBefore) return false;
    }
    if (filters.dueAfter && todo.dueDate) {
      if (todo.dueDate < filters.dueAfter) return false;
    }
    return true;
  });
}

export function findTodoByTitle(title: string): Todo | undefined {
  const todos = getAllTodos();
  const lower = title.toLowerCase();
  return todos.find((t) => t.title.toLowerCase().includes(lower));
}
