import { Component, computed, input, output } from '@angular/core';
import { UserData } from '../models';
import { Card } from '../shared/card/card';

@Component({
  selector: 'app-user',
  imports: [Card],
  templateUrl: './user.html',
  styleUrl: './user.css',
})
export class User {
  user = input.required<UserData>();
  selected = input(false);
  select = output<string>();

  imagePath = computed(() => 'users/' + this.user().avatar);

  onSelectUser() {
    this.select.emit(this.user().id);
  }
}
