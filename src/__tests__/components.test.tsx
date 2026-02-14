import { render, screen, fireEvent } from '@testing-library/react';
import TodoForm from '@/components/TodoForm';
import TodoItem from '@/components/TodoItem';
import TodoFilters from '@/components/TodoFilters';
import { Todo, TodoFilters as FiltersType } from '@/lib/types';

describe('TodoForm', () => {
  test('renders add button when closed', () => {
    render(<TodoForm onSubmit={() => {}} />);
    expect(screen.getByText('+ Add Todo')).toBeInTheDocument();
  });

  test('opens form on button click', () => {
    render(<TodoForm onSubmit={() => {}} />);
    fireEvent.click(screen.getByText('+ Add Todo'));
    expect(screen.getByPlaceholderText('What needs to be done?')).toBeInTheDocument();
  });

  test('calls onSubmit with form data', () => {
    const onSubmit = jest.fn();
    render(<TodoForm onSubmit={onSubmit} />);
    fireEvent.click(screen.getByText('+ Add Todo'));

    const input = screen.getByPlaceholderText('What needs to be done?');
    fireEvent.change(input, { target: { value: 'New todo' } });
    fireEvent.click(screen.getByText('Add Todo'));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'New todo', priority: 'medium' })
    );
  });

  test('does not submit with empty title', () => {
    const onSubmit = jest.fn();
    render(<TodoForm onSubmit={onSubmit} />);
    fireEvent.click(screen.getByText('+ Add Todo'));
    expect(screen.getByText('Add Todo')).toBeDisabled();
  });
});

describe('TodoItem', () => {
  const baseTodo: Todo = {
    id: '1',
    title: 'Test todo',
    description: 'A test description',
    priority: 'high',
    dueDate: '2025-12-31',
    status: 'pending',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  };

  test('renders todo title and description', () => {
    render(<TodoItem todo={baseTodo} onUpdate={() => {}} onDelete={() => {}} />);
    expect(screen.getByText('Test todo')).toBeInTheDocument();
    expect(screen.getByText('A test description')).toBeInTheDocument();
  });

  test('renders priority badge', () => {
    render(<TodoItem todo={baseTodo} onUpdate={() => {}} onDelete={() => {}} />);
    expect(screen.getByText('high')).toBeInTheDocument();
  });

  test('toggles status on checkbox click', () => {
    const onUpdate = jest.fn();
    render(<TodoItem todo={baseTodo} onUpdate={onUpdate} onDelete={() => {}} />);
    fireEvent.click(screen.getByLabelText('Mark as completed'));
    expect(onUpdate).toHaveBeenCalledWith('1', { status: 'completed' });
  });

  test('calls onDelete when delete button clicked', () => {
    const onDelete = jest.fn();
    render(<TodoItem todo={baseTodo} onUpdate={() => {}} onDelete={onDelete} />);
    fireEvent.click(screen.getByLabelText('Delete todo'));
    expect(onDelete).toHaveBeenCalledWith('1');
  });

  test('enters edit mode', () => {
    render(<TodoItem todo={baseTodo} onUpdate={() => {}} onDelete={() => {}} />);
    fireEvent.click(screen.getByLabelText('Edit todo'));
    expect(screen.getByDisplayValue('Test todo')).toBeInTheDocument();
  });
});

describe('TodoFilters', () => {
  const defaultFilters: FiltersType = { status: 'all', priority: 'all' };
  const counts = { total: 5, pending: 3, completed: 2 };

  test('renders filter buttons', () => {
    render(<TodoFilters filters={defaultFilters} onChange={() => {}} counts={counts} />);
    expect(screen.getByText('all (5)')).toBeInTheDocument();
    expect(screen.getByText('pending (3)')).toBeInTheDocument();
    expect(screen.getByText('completed (2)')).toBeInTheDocument();
  });

  test('calls onChange when filter clicked', () => {
    const onChange = jest.fn();
    render(<TodoFilters filters={defaultFilters} onChange={onChange} counts={counts} />);
    fireEvent.click(screen.getByText('pending (3)'));
    expect(onChange).toHaveBeenCalledWith({ status: 'pending', priority: 'all' });
  });

  test('calls onChange for priority filter', () => {
    const onChange = jest.fn();
    render(<TodoFilters filters={defaultFilters} onChange={onChange} counts={counts} />);
    fireEvent.click(screen.getByText('high'));
    expect(onChange).toHaveBeenCalledWith({ status: 'all', priority: 'high' });
  });
});
