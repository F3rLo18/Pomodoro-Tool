import { useLocalStorage } from '../../../shared/hooks/useLocalStorage';

export function useTasks() {
  const [tasks, setTasks] = useLocalStorage('tasks', []);
  const [activeId, setActiveId] = useLocalStorage('activeTask', null);
  const activeTask = tasks.find((t) => t.id === activeId && !t.completed) ?? null;

  const incrementActiveTaskDone = () => {
    if (!activeTask) return;
    setTasks((list) => list.map((t) => (t.id === activeTask.id ? { ...t, done: t.done + 1 } : t)));
  };

  const taskActions = {
    add: (title, estimate) => {
      const task = { id: crypto.randomUUID(), title, estimate, done: 0, completed: false };
      setTasks((list) => [...list, task]);
      if (!activeTask) setActiveId(task.id);
    },
    update: (id, changes) => setTasks((list) => list.map((t) => (t.id === id ? { ...t, ...changes } : t))),
    remove: (id) => setTasks((list) => list.filter((t) => t.id !== id)),
    select: setActiveId,
  };

  return { tasks, activeTask, taskActions, incrementActiveTaskDone };
}
