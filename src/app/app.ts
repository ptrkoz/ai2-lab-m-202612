import { Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterOutlet,  RouterLink, RouterLinkActive } from '@angular/router';
import {Task} from './task';
import {Tasks} from './tasks';

@Component({
  selector: 'app-root',
  imports:  [RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule, MatToolbarModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App {
  protected readonly title = signal('lab-l');
}
