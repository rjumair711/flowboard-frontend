import { useState, useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import Navbar from '../components/Navbar';
import Column from '../components/Column';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { useTaskContext } from '../context/TaskContext';
import { useToast } from '../context/ToastContext';
import { Task, apiUpdateTask, apiDeleteTask, apiCreateTask } from '../utils/api';

type Status = 'todo' | 'inprogress' | 'done';

const COLUMNS: { id: Status; title: string }[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'inprogress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

function generateId(): string {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function BoardPage() {
  const { tasks, dispatch } = useTaskContext();
  const { addToast } = useToast();

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<Status>('todo');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const tasksByStatus = useCallback(
    (status: Status) => tasks.filter(t => t.status === status),
    [tasks]
  );

  function openAddModal(status: Status) {
    setEditingTask(null);
    setDefaultStatus(status);
    setModalOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setDefaultStatus(task.status as Status);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingTask(null);
  }

  async function handleSave(data: Omit<Task, 'id' | 'createdAt'>) {
    if (editingTask) {
      const updated: Task = { ...editingTask, ...data };
      dispatch({ type: 'UPDATE_TASK', task: updated });
      try {
        await apiUpdateTask(editingTask.id, data);
      } catch {
        // optimistic — already updated locally
      }
      addToast('Task updated', 'success');
    } else {
      const newTask: Task = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_TASK', task: newTask });
      try {
        const created = await apiCreateTask(data);
        dispatch({ type: 'UPDATE_TASK', task: { ...newTask, id: created.id } });
      } catch {
        // keep mock id
      }
      addToast('Task created', 'success');
    }
    closeModal();
  }

  async function handleDelete(id: string) {
    dispatch({ type: 'DELETE_TASK', id });
    try {
      await apiDeleteTask(id);
    } catch {
      // optimistic
    }
    addToast('Task deleted', 'info');
  }

  async function handleMove(id: string, status: Status) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const updated = { ...task, status };
    dispatch({ type: 'UPDATE_TASK', task: updated });
    try {
      await apiUpdateTask(id, { status });
    } catch {
      // optimistic
    }
    addToast(`Moved to ${COLUMNS.find(c => c.id === status)?.title}`, 'info');
  }

  function handleDragStart({ active }: DragStartEvent) {
    const task = tasks.find(t => t.id === active.id);
    setActiveTask(task ?? null);
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over) return;
    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTask = tasks.find(t => t.id === activeId);
    if (!activeTask) return;

    // Dropped over a column
    const overColumn = COLUMNS.find(c => c.id === overId);
    if (overColumn && activeTask.status !== overColumn.id) {
      dispatch({ type: 'UPDATE_TASK', task: { ...activeTask, status: overColumn.id as Status } });
      return;
    }

    // Dropped over another task
    const overTask = tasks.find(t => t.id === overId);
    if (!overTask) return;

    if (activeTask.status !== overTask.status) {
      dispatch({ type: 'UPDATE_TASK', task: { ...activeTask, status: overTask.status as Status } });
    }
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveTask(null);
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;
    if (activeId === overId) return;

    const activeTask = tasks.find(t => t.id === activeId);
    const overTask = tasks.find(t => t.id === overId);

    if (!activeTask) return;

    const finalStatus = overTask ? (overTask.status as Status) : (overId as Status);
    const updated = { ...activeTask, status: finalStatus };

    // Reorder within column
    const colTasks = tasks.filter(t => t.status === finalStatus);
    if (overTask && activeTask.status === overTask.status) {
      const oldIndex = colTasks.findIndex(t => t.id === activeId);
      const newIndex = colTasks.findIndex(t => t.id === overId);
      const reordered = arrayMove(colTasks, oldIndex, newIndex);
      const otherTasks = tasks.filter(t => t.status !== finalStatus);
      dispatch({ type: 'SET_TASKS', tasks: [...otherTasks, ...reordered] });
    } else {
      dispatch({ type: 'UPDATE_TASK', task: updated });
    }

    apiUpdateTask(activeId, { status: finalStatus }).catch(() => {});
    addToast(`Moved to ${COLUMNS.find(c => c.id === finalStatus)?.title}`, 'info');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <Navbar />

      <main
        style={{
          flex: 1,
          overflow: 'hidden',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 0,
        }}
      >
        {/* Board title bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 24,
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 18,
                fontWeight: 500,
                color: 'var(--text-primary)',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              Board
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 12,
                color: 'var(--text-muted)',
                margin: '2px 0 0',
              }}
            >
              {tasks.length} task{tasks.length !== 1 ? 's' : ''} across {COLUMNS.length} columns
            </p>
          </div>

          <button
            onClick={() => openAddModal('todo')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              padding: '8px 16px',
              background: 'var(--accent)',
              border: 'none',
              borderRadius: 8,
              color: '#fff',
              fontSize: 13,
              fontFamily: 'var(--font-body)',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.background = 'var(--accent-hover)')}
            onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.background = 'var(--accent)')}
          >
            + New Task
          </button>
        </div>

        {/* Columns */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div
            style={{
              display: 'flex',
              gap: 16,
              flex: 1,
              overflow: 'auto',
              alignItems: 'flex-start',
              paddingBottom: 8,
            }}
            className="scrollbar-thin"
          >
            {COLUMNS.map(col => (
              <div
                key={col.id}
                style={{
                  flex: '1 1 0',
                  minWidth: 260,
                  maxWidth: 400,
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                  className="scrollbar-thin"
                >
                  <Column
                    id={col.id}
                    title={col.title}
                    tasks={tasksByStatus(col.id)}
                    onAddTask={() => openAddModal(col.id)}
                    onEditTask={openEditModal}
                    onDeleteTask={handleDelete}
                    onMoveTask={handleMove}
                  />
                </div>
              </div>
            ))}
          </div>

          <DragOverlay>
            {activeTask && (
              <div className="drag-overlay">
                <TaskCard
                  task={activeTask}
                  index={0}
                  onEdit={() => {}}
                  onDelete={() => {}}
                  onMove={() => {}}
                />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </main>

      {modalOpen && (
        <TaskModal
          task={editingTask}
          defaultStatus={defaultStatus}
          onSave={handleSave}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
