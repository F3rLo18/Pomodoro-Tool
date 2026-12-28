import { useRef, useState } from 'react';
import { Check, CheckCircle2, Circle, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../../shared/context/AppContext';

const EMPTY = { id: null, title: '', estimate: 2 };

export default function TaskPanel() {
  const { tasks, activeTask, taskActions } = useApp();
  const [draft, setDraft] = useState(EMPTY);
  const titleInputRef = useRef(null);

  const startEditing = (task) => {
    setDraft({ id: task.id, title: task.title, estimate: task.estimate });
    titleInputRef.current?.focus();
  };

  const submit = (e) => {
    e.preventDefault();
    const title = draft.title.trim();
    if (!title) return;
    const estimate = Math.min(8, Math.max(1, Number(draft.estimate) || 1));
    if (draft.id) taskActions.update(draft.id, { title, estimate });
    else taskActions.add(title, estimate);
    setDraft(EMPTY);
  };

  return (
    <aside className="glass w-full max-w-sm rounded-2xl p-4">
      <header className="mb-3 flex justify-between">
        <h2 className="font-semibold">Tareas de la sesión</h2>
        <span className="clock text-xs text-slate-400">
          {tasks.filter((t) => t.completed).length}/{tasks.length} completadas
        </span>
      </header>

      <form onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && setDraft(EMPTY)} className="mb-4 flex gap-2">
        <input
          ref={titleInputRef}
          className="field min-w-0 flex-1"
          aria-label={draft.id ? 'Editar tarea' : 'Nueva tarea'}
          placeholder="Ej. Repasar apuntes de cálculo"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
        <input
          className="field w-16"
          type="number"
          min="1"
          max="8"
          aria-label="Ciclos"
          value={draft.estimate}
          onChange={(e) => setDraft({ ...draft, estimate: e.target.value })}
        />
        <button className="field" aria-label={draft.id ? 'Actualizar tarea' : 'Guardar tarea'}>
          {draft.id ? <Check size={16} /> : <Plus size={16} />}
        </button>
      </form>

      {tasks.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-400">Agrega tu primera tarea para empezar la sesión.</p>
      )}

      <ul className="mt-4 max-h-72 overflow-y-auto px-1 pt-1 pb-1">
        {tasks.map((task) => (
          <li
            key={task.id}
            className={`mt-2.5 flex items-center gap-2 rounded-lg border p-2.5 ${
              activeTask?.id === task.id ? 'border-accent' : 'border-white/5'
            } ${draft.id === task.id ? 'bg-white/10' : ''}`}
          >
            <button
              type="button"
              aria-label="Marcar como completada"
              onClick={() => taskActions.update(task.id, { completed: !task.completed })}
            >
              {task.completed ? <CheckCircle2 size={18} className="text-accent" /> : <Circle size={18} />}
            </button>
            <button
              type="button"
              className="min-w-0 flex-1 text-left text-sm"
              disabled={task.completed}
              onClick={() => taskActions.select(task.id)}
            >
              <span className={`block truncate ${task.completed ? 'line-through opacity-50' : ''}`}>{task.title}</span>
              {activeTask?.id === task.id && <span className="text-xs text-accent">Tarea activa</span>}
            </button>
            <span className="clock text-xs">{task.done}/{task.estimate}</span>
            <button type="button" aria-label="Editar" onClick={() => startEditing(task)}>
              <Pencil size={14} />
            </button>
            <button type="button" aria-label="Eliminar" onClick={() => taskActions.remove(task.id)}>
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
