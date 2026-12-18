import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TasksService } from '../tasks.service';

@Component({
  selector: 'app-new-task',
  imports: [FormsModule],
  templateUrl: './new-task.html',
  styleUrl: './new-task.css',
})
export class NewTask {
  userId = input.required<string>();
  close = output<void>();

  enteredTitle = signal('');
  enteredSummary = signal('');
  enteredDate = signal('');

  private tasksService = inject(TasksService);

  onCancel() {
    this.close.emit();
  }

  onSubmit() {
    if (this.enteredTitle().trim() === '') {
      return;
    }
    this.tasksService.addTask(
      { title: this.enteredTitle(), summary: this.enteredSummary(), date: this.enteredDate() },
      this.userId(),
    );
    this.close.emit();
  }
}
