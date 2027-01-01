import { useRef, useState } from 'react';
import { CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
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
    <aside data-tour="tasks" className="glass w-full max-w-md overflow-hidden rounded-2xl p-4 text-sm lg:max-w-sm">
      <header className="mb-2.5 flex items-center justify-between gap-2">
        <h2 className="font-semibold">Tareas de la sesión</h2>
        <span className="clock text-xs text-slate-400">
          {tasks.filter((t) => t.completed).length}/{tasks.length} completadas
        </span>
      </header>

      {tasks.length === 0 ? (
        <p className="py-4 text-center text-xs opacity-70">
          No hay tareas en la sesión. Agrega tu primera tarea abajo para comenzar.
        </p>
      ) : (
        <ul className="custom-scroll max-h-52 overflow-y-auto px-0.5 py-1 pr-2">
          {tasks.map((task) => (
            <li
              key={task.id}
              className={`mt-2 flex items-center gap-2 rounded-lg border p-2.5 first:mt-0.5 ${
                activeTask?.id === task.id ? 'border-accent' : 'border-[var(--primary-border)]'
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
              <span className="clock text-xs" title="Sesiones completadas / estimadas">
                {task.done}/{task.estimate}
              </span>
              <button type="button" aria-label="Editar" onClick={() => startEditing(task)}>
                <Pencil size={14} />
              </button>
              <button type="button" aria-label="Eliminar" onClick={() => taskActions.remove(task.id)}>
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <hr className="my-3 border-t border-[var(--primary-border)]" />

      <form onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && setDraft(EMPTY)} className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium opacity-85">
            {draft.id ? 'Editar tarea seleccionada' : 'Agregar nueva tarea'}
          </p>
          {draft.id && (
            <button
              type="button"
              onClick={() => setDraft(EMPTY)}
              className="text-xs opacity-75 transition-colors duration-200 hover:text-accent hover:underline hover:opacity-100 underline-offset-4"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <div className="grid grid-cols-[1fr_5.25rem] gap-2">
          <label htmlFor="task-title-input" className="flex flex-col gap-1 text-[11px] opacity-80">
            Nombre de la tarea
            <input
              id="task-title-input"
              ref={titleInputRef}
              className="field w-full"
              placeholder="Ej. Repasar cálculo"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </label>
          <label htmlFor="task-sessions-input" className="flex flex-col gap-1 text-[11px] opacity-80">
            Sesiones
            <input
              id="task-sessions-input"
              className="field clock w-full text-center"
              type="number"
              min="1"
              max="8"
              value={draft.estimate}
              onChange={(e) => setDraft({ ...draft, estimate: e.target.value })}
            />
          </label>
        </div>

        <button type="submit" className="btn btn-accent w-full">
          {draft.id ? 'Guardar cambios' : 'Agregar tarea'}
        </button>
      </form>
    </aside>
  );
}
