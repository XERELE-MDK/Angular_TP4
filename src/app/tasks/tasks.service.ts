import { Service, signal } from '@angular/core';
import { NewTaskData, TaskData } from '../models';

const STORAGE_KEY = 'SimpleTask.debug.tasks';

const DUMMY_TASKS: TaskData[] = [
  { id: 't1', userId: 'u1', title: 'Maîtriser Angular',
    summary: "Apprendre les bases et les fonctionnalités avancées d'Angular.", dueDate: '2026-12-31' },
  { id: 't2', userId: 'u3', title: 'Prototype de la boutique',
    summary: 'Construire un premier prototype du site e-commerce.', dueDate: '2027-01-15' },
  { id: 't3', userId: 'u3', title: 'Modèle de facture',
    summary: 'Préparer un modèle de facture réutilisable pour les clients.', dueDate: '2027-02-01' },
];

@Service()
export class TasksService {
  private tasks = signal<TaskData[]>(this.load());

  getUserTasks(userId: string) {
    return this.tasks().filter((task) => task.userId === userId);
  }

  addTask(data: NewTaskData, userId: string) {
    const task: TaskData = {
      id: crypto.randomUUID(),
      userId,
      title: data.title,
      summary: data.summary,
      dueDate: data.date,
    };
    this.tasks.update((tasks) => [task, ...tasks]);
    this.save();
  }

  removeTask(id: string) {
    const index = this.tasks().findIndex((task) => task.id === id);
    this.tasks().splice(index, 1);
    this.save();
  }

  private load(): TaskData[] {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : DUMMY_TASKS;
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tasks()));
  }
}
