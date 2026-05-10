import { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, Pencil, Trash2, ArrowRight, Calendar } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '../utils/api';
import Avatar from './Avatar';
import PriorityBadge from './PriorityBadge';

type Status = 'todo' | 'inprogress' | 'done';

const STATUS_LABELS: Record<Status, string> = {
  todo: 'To Do',
  inprogress: 'In Progress',
  done: 'Done',
};

interface TaskCardProps {
  task: Task;
  index: number;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, status: Status) => void;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isOverdue(dateStr: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(dateStr + 'T00:00:00') < today;
}

export default function TaskCard({ task, index, onEdit, onDelete, onMove }: TaskCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [moveSubmenuOpen, setMoveSubmenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setMoveSubmenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const otherStatuses = (['todo', 'inprogress', 'done'] as Status[]).filter(
    s => s !== task.status
  );

  const overdue = task.status !== 'done' && isOverdue(task.dueDate);

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        animationDelay: `${index * 60}ms`,
        animationFillMode: 'both',
      }}
      className="card-enter"
    >
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-card)',
          borderRadius: 10,
          padding: '12px 14px',
          cursor: 'grab',
          backdropFilter: 'blur(12px)',
          position: 'relative',
          transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.16)';
          (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 20px rgba(0,0,0,0.35)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-card)';
          (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
        }}
        {...attributes}
        {...listeners}
      >
        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}>
          <span
            style={{
              flex: 1,
              fontSize: 13,
              fontWeight: 500,
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-body)',
              lineHeight: 1.45,
              paddingRight: 4,
            }}
          >
            {task.title}
          </span>

          {/* Three-dot menu */}
          <div ref={menuRef} style={{ position: 'relative', flexShrink: 0 }}>
            <button
              onPointerDown={e => e.stopPropagation()}
              onClick={e => {
                e.stopPropagation();
                setMenuOpen(v => !v);
                setMoveSubmenuOpen(false);
              }}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-muted)',
                padding: '2px 4px',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                transition: 'color 0.1s',
              }}
              onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)')}
              onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)')}
            >
              <MoreHorizontal size={15} />
            </button>

            {menuOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '100%',
                  marginTop: 4,
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-card)',
                  borderRadius: 8,
                  minWidth: 150,
                  zIndex: 50,
                  boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
                  overflow: 'hidden',
                }}
              >
                <button
                  onPointerDown={e => e.stopPropagation()}
                  onClick={e => {
                    e.stopPropagation();
                    setMenuOpen(false);
                    onEdit(task);
                  }}
                  style={menuItemStyle}
                  onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)')}
                  onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.background = 'none')}
                >
                  <Pencil size={12} />
                  Edit
                </button>

                {/* Move submenu trigger */}
                <div style={{ position: 'relative' }}>
                  <button
                    onPointerDown={e => e.stopPropagation()}
                    onClick={e => {
                      e.stopPropagation();
                      setMoveSubmenuOpen(v => !v);
                    }}
                    style={{ ...menuItemStyle, justifyContent: 'space-between' }}
                    onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)')}
                    onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.background = 'none')}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <ArrowRight size={12} />
                      Move to
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>›</span>
                  </button>

                  {moveSubmenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        left: '100%',
                        top: 0,
                        marginLeft: 4,
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-card)',
                        borderRadius: 8,
                        minWidth: 130,
                        zIndex: 51,
                        boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
                        overflow: 'hidden',
                      }}
                    >
                      {otherStatuses.map(s => (
                        <button
                          key={s}
                          onPointerDown={e => e.stopPropagation()}
                          onClick={e => {
                            e.stopPropagation();
                            setMenuOpen(false);
                            setMoveSubmenuOpen(false);
                            onMove(task.id, s);
                          }}
                          style={menuItemStyle}
                          onMouseEnter={ev => ((ev.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)')}
                          onMouseLeave={ev => ((ev.currentTarget as HTMLButtonElement).style.background = 'none')}
                        >
                          {STATUS_LABELS[s]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 0' }} />
                <button
                  onPointerDown={e => e.stopPropagation()}
                  onClick={e => {
                    e.stopPropagation();
                    setMenuOpen(false);
                    onDelete(task.id);
                  }}
                  style={{ ...menuItemStyle, color: '#EF4444' }}
                  onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.08)')}
                  onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.background = 'none')}
                >
                  <Trash2 size={12} />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Avatar name={task.assignee} size="sm" />
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              {task.assignee.split(' ')[0]}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <PriorityBadge priority={task.priority} />
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 3,
                fontSize: 10,
                fontFamily: 'var(--font-mono)',
                color: overdue ? '#EF4444' : 'var(--text-muted)',
              }}
            >
              <Calendar size={10} />
              {formatDate(task.dueDate)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const menuItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  width: '100%',
  padding: '8px 12px',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  color: 'var(--text-secondary)',
  fontSize: 12,
  fontFamily: 'var(--font-body)',
  textAlign: 'left',
  transition: 'background 0.1s',
};
