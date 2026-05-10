import { Plus, LayoutList } from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task } from '../utils/api';
import TaskCard from './TaskCard';

type Status = 'todo' | 'inprogress' | 'done';

const COLUMN_ACCENT: Record<Status, string> = {
  todo: '#9B9A99',
  inprogress: '#6366F1',
  done: '#22C55E',
};

interface ColumnProps {
  id: Status;
  title: string;
  tasks: Task[];
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onMoveTask: (id: string, status: Status) => void;
}

export default function Column({
  id,
  title,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onMoveTask,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const accent = COLUMN_ACCENT[id];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        flex: 1,
        maxWidth: 380,
      }}
    >
      {/* Column header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
          padding: '0 2px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: accent,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              fontWeight: 500,
              color: 'var(--text-secondary)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {title}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              color: accent,
              background: `${accent}18`,
              border: `1px solid ${accent}30`,
              padding: '1px 7px',
              borderRadius: 20,
              fontWeight: 500,
            }}
          >
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        style={{
          flex: 1,
          background: isOver ? `${accent}06` : 'rgba(255,255,255,0.015)',
          border: `1px solid ${isOver ? accent + '50' : 'var(--border-subtle)'}`,
          borderRadius: 12,
          padding: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          transition: 'border-color 0.15s, background 0.15s',
          minHeight: 120,
        }}
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '32px 16px',
                borderRadius: 8,
                border: '1.5px dashed rgba(255,255,255,0.06)',
                gap: 8,
              }}
            >
              <LayoutList size={20} color="var(--text-muted)" strokeWidth={1.5} />
              <span
                style={{
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)',
                  textAlign: 'center',
                  letterSpacing: '0.02em',
                }}
              >
                No tasks yet
              </span>
            </div>
          ) : (
            tasks.map((task, i) => (
              <TaskCard
                key={task.id}
                task={task}
                index={i}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onMove={onMoveTask}
              />
            ))
          )}
        </SortableContext>
      </div>

      {/* Add task button */}
      <button
        onClick={onAddTask}
        style={{
          marginTop: 8,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          width: '100%',
          padding: '8px 12px',
          background: 'none',
          border: '1px dashed rgba(255,255,255,0.07)',
          borderRadius: 8,
          cursor: 'pointer',
          color: 'var(--text-muted)',
          fontSize: 12,
          fontFamily: 'var(--font-mono)',
          transition: 'all 0.15s',
          letterSpacing: '0.02em',
        }}
        onMouseEnter={e => {
          const btn = e.currentTarget as HTMLButtonElement;
          btn.style.borderColor = `${accent}50`;
          btn.style.color = accent;
          btn.style.background = `${accent}08`;
        }}
        onMouseLeave={e => {
          const btn = e.currentTarget as HTMLButtonElement;
          btn.style.borderColor = 'rgba(255,255,255,0.07)';
          btn.style.color = 'var(--text-muted)';
          btn.style.background = 'none';
        }}
      >
        <Plus size={14} />
        Add Task
      </button>
    </div>
  );
}
