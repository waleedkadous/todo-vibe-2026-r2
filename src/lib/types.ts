export type Priority = 'low' | 'medium' | 'high';
export type Status = 'pending' | 'completed';

export interface Todo {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null; // ISO date string
  status: Status;
  createdAt: string; // ISO datetime string
  updatedAt: string; // ISO datetime string
}

export interface TodoFilters {
  status: Status | 'all';
  priority: Priority | 'all';
}

export interface NLAction {
  type: 'create' | 'update' | 'delete' | 'query' | 'message';
  todoId?: string;
  data?: Partial<Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>>;
  filters?: Partial<TodoFilters> & { search?: string; dueBefore?: string; dueAfter?: string };
  message?: string;
  matchBy?: { title?: string; description?: string };
}
