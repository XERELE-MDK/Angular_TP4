import { Component, computed, inject, input, signal } from '@angular/core';
import { Task } from './task/task';
import { NewTask } from './new-task/new-task';
import { TasksService } from './tasks.service';

@Component({
  selector: 'app-tasks',
  imports: [Task, NewTask],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks {
  userId = input.required<string>();
  name = input.required<string>();

  isAddingTask = signal(false);

  private tasksService = inject(TasksService);

  selectedUserTasks = computed(() => this.tasksService.getUserTasks(this.userId()));

  onStartAddTask() {
    this.isAddingTask.set(true);
  }

  onCloseAddTask() {
    this.isAddingTask.set(false);
  }
}
