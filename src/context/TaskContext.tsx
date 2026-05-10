import { createContext, useContext, useReducer, ReactNode } from 'react';
import { Task } from '../utils/api';

export const MOCK_USERS = ['Alice Johnson', 'Bob Smith', 'Carol White', 'You (RJ)'];

const MOCK_TASKS: Task[] = [
  {
    id: 'mock-1',
    title: 'Redesign onboarding flow',
    description: 'Update the user onboarding to match new brand guidelines.',
    assignee: 'Alice Johnson',
    dueDate: '2026-05-15',
    priority: 'high',
    status: 'todo',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-2',
    title: 'Write Q2 client report',
    description: 'Compile performance metrics and insights for Q2.',
    assignee: 'Bob Smith',
    dueDate: '2026-05-20',
    priority: 'medium',
    status: 'todo',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-3',
    title: 'API integration for payments',
    description: 'Connect Stripe to the billing module.',
    assignee: 'Carol White',
    dueDate: '2026-05-12',
    priority: 'high',
    status: 'inprogress',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-4',
    title: 'Set up CI/CD pipeline',
    description: 'Configure GitHub Actions for staging deployments.',
    assignee: 'You (RJ)',
    dueDate: '2026-05-18',
    priority: 'medium',
    status: 'inprogress',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-5',
    title: 'Brand asset audit',
    description: 'Audit existing brand assets and archive outdated files.',
    assignee: 'Alice Johnson',
    dueDate: '2026-05-08',
    priority: 'low',
    status: 'done',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-6',
    title: 'Kickoff call with Novo client',
    description: 'Introductory call to align on project scope and timeline.',
    assignee: 'Bob Smith',
    dueDate: '2026-05-05',
    priority: 'medium',
    status: 'done',
    createdAt: new Date().toISOString(),
  },
];

interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

type TaskAction =
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_TASKS'; tasks: Task[] }
  | { type: 'ADD_TASK'; task: Task }
  | { type: 'UPDATE_TASK'; task: Task }
  | { type: 'DELETE_TASK'; id: string }
  | { type: 'SET_ERROR'; error: string | null };

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.loading };
    case 'SET_TASKS':
      return { ...state, tasks: action.tasks, loading: false, error: null };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.task] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t => (t.id === action.task.id ? action.task : t)),
      };
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.id) };
    case 'SET_ERROR':
      return { ...state, error: action.error, loading: false };
    default:
      return state;
  }
}

interface TaskContextValue {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  dispatch: React.Dispatch<TaskAction>;
}

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, {
    tasks: MOCK_TASKS,
    loading: false,
    error: null,
  });

  return (
    <TaskContext.Provider value={{ ...state, dispatch }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used within TaskProvider');
  return ctx;
}
