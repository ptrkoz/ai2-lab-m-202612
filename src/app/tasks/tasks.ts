import {DatePipe} from '@angular/common';
import {Component, OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {provideNativeDateAdapter} from '@angular/material/core';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {forkJoin} from 'rxjs';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';

@Component({
  selector: 'app-tasks',
  imports: [
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})

export class Tasks implements OnInit {
  tasks: Task[] = [];
  newTask: Task = {};
  addError = false;
  changeError = false;
  archiveError = false;
  archiving = false;
  updatingTasks = new Set<Task>();
  constructor (
    private tasksService: TasksService,
    ) {}

  ngOnInit() : void {
    this.tasksService.index().subscribe((tasks) => {
      this.tasks = tasks.filter(task => !task.archived);
  });
  }

  canAddTask(): boolean {
    return !!this.newTask.title?.trim();
  }

  addTask(): void {
    const title = this.newTask.title?.trim();
    if (!title) return;

    this.addError = false;
    this.tasksService.post({...this.newTask, title}).subscribe({
      next: (task) => {
        this.tasks.push(task);
        this.newTask = {};
      },
      error: () => this.addError = true,
    });
  }

  handleChange(task: Task): void {
    this.changeError = false;
    this.updatingTasks.add(task);
    this.tasksService.put(task).subscribe({
      next: () => this.updatingTasks.delete(task),
      error: () => {
        task.completed = !task.completed;
        this.updatingTasks.delete(task);
        this.changeError = true;
      },
    });
  }

  canArchiveCompleted(): boolean {
    return !this.archiving && this.updatingTasks.size === 0 && this.tasks.some(task => task.completed && !task.archived);
  }

  archiveCompleted(): void {
    if (!this.canArchiveCompleted()) return;

    const completed = this.tasks.filter(task => task.completed && !task.archived);

    this.archiveError = false;
    this.archiving = true;
    forkJoin(completed.map(task => this.tasksService.put({...task, archived: true}))).subscribe({
      next: () => {
        this.archiving = false;
        this.ngOnInit();
      },
      error: () => {
        this.archiving = false;
        this.archiveError = true;
        this.ngOnInit();
      },
    });
  }
}
