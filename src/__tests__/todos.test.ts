import { getAllTodos, createTodo, updateTodo, deleteTodo, filterTodos, findTodoByTitle } from '@/lib/todos';
import { Todo } from '@/lib/types';

// Mock localStorage
const store: Record<string, string> = {};

beforeAll(() => {
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => {
        store[key] = value;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
      clear: () => {
        Object.keys(store).forEach((key) => delete store[key]);
      },
    },
    writable: true,
  });
});

beforeEach(() => {
  Object.keys(store).forEach((key) => delete store[key]);
});

describe('Todo CRUD operations', () => {
  test('getAllTodos returns empty array when no todos exist', () => {
    expect(getAllTodos()).toEqual([]);
  });

  test('createTodo creates a todo with defaults', () => {
    const todo = createTodo({ title: 'Test todo' });
    expect(todo.title).toBe('Test todo');
    expect(todo.description).toBe('');
    expect(todo.priority).toBe('medium');
    expect(todo.status).toBe('pending');
    expect(todo.dueDate).toBeNull();
    expect(todo.id).toBeTruthy();
    expect(todo.createdAt).toBeTruthy();
  });

  test('createTodo saves to localStorage', () => {
    createTodo({ title: 'Saved todo' });
    const todos = getAllTodos();
    expect(todos).toHaveLength(1);
    expect(todos[0].title).toBe('Saved todo');
  });

  test('createTodo respects provided fields', () => {
    const todo = createTodo({
      title: 'Custom todo',
      description: 'A description',
      priority: 'high',
      dueDate: '2025-12-31',
    });
    expect(todo.description).toBe('A description');
    expect(todo.priority).toBe('high');
    expect(todo.dueDate).toBe('2025-12-31');
  });

  test('updateTodo modifies a todo', () => {
    const todo = createTodo({ title: 'Original' });
    const updated = updateTodo(todo.id, { title: 'Updated', status: 'completed' });
    expect(updated).not.toBeNull();
    expect(updated!.title).toBe('Updated');
    expect(updated!.status).toBe('completed');
    expect(updated!.updatedAt).toBeTruthy();
  });

  test('updateTodo returns null for non-existent id', () => {
    expect(updateTodo('nonexistent', { title: 'Nope' })).toBeNull();
  });

  test('deleteTodo removes a todo', () => {
    const todo = createTodo({ title: 'To delete' });
    expect(deleteTodo(todo.id)).toBe(true);
    expect(getAllTodos()).toHaveLength(0);
  });

  test('deleteTodo returns false for non-existent id', () => {
    expect(deleteTodo('nonexistent')).toBe(false);
  });
});

describe('filterTodos', () => {
  let todos: Todo[];

  beforeEach(() => {
    Object.keys(store).forEach((key) => delete store[key]);
    createTodo({ title: 'Buy groceries', priority: 'high', dueDate: '2025-01-15' });
    createTodo({ title: 'Read book', priority: 'low' });
    const t = createTodo({ title: 'Exercise', priority: 'medium', dueDate: '2025-01-20' });
    updateTodo(t.id, { status: 'completed' });
    todos = getAllTodos();
  });

  test('filters by status', () => {
    const pending = filterTodos(todos, { status: 'pending' });
    expect(pending).toHaveLength(2);

    const completed = filterTodos(todos, { status: 'completed' });
    expect(completed).toHaveLength(1);
    expect(completed[0].title).toBe('Exercise');
  });

  test('filters by priority', () => {
    const high = filterTodos(todos, { priority: 'high' });
    expect(high).toHaveLength(1);
    expect(high[0].title).toBe('Buy groceries');
  });

  test('filters by search term', () => {
    const results = filterTodos(todos, { search: 'book' });
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Read book');
  });

  test('filters by dueBefore', () => {
    // Only todos WITH a dueDate set pass the dueBefore filter
    const todosWithDates = todos.filter(t => t.dueDate);
    const results = filterTodos(todosWithDates, { dueBefore: '2025-01-18' });
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Buy groceries');
  });

  test('returns all with no filters', () => {
    expect(filterTodos(todos, {})).toHaveLength(3);
  });

  test('combines filters', () => {
    const results = filterTodos(todos, { status: 'pending', priority: 'high' });
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Buy groceries');
  });
});

describe('findTodoByTitle', () => {
  beforeEach(() => {
    Object.keys(store).forEach((key) => delete store[key]);
    createTodo({ title: 'Buy groceries' });
    createTodo({ title: 'Read a book' });
  });

  test('finds todo by partial title match', () => {
    const found = findTodoByTitle('groceries');
    expect(found).toBeTruthy();
    expect(found!.title).toBe('Buy groceries');
  });

  test('is case insensitive', () => {
    const found = findTodoByTitle('BOOK');
    expect(found).toBeTruthy();
    expect(found!.title).toBe('Read a book');
  });

  test('returns undefined for no match', () => {
    expect(findTodoByTitle('nonexistent')).toBeUndefined();
  });
});
