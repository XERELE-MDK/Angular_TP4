import { Component, DestroyRef, inject } from '@angular/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-header',
  imports: [DatePipe],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  now = new Date();

  constructor() {
    const id = setInterval(() => (this.now = new Date()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}
