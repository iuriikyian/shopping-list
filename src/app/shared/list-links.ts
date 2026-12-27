import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ShoppingList } from '../data/models';

/** Shopping lists as links, with creation date and progress. */
@Component({
  selector: 'app-list-links',
  imports: [DatePipe, RouterLink],
  template: `
    <ul class="rows">
      @for (list of lists(); track list.id) {
        <li class="row">
          <a class="row-main" [routerLink]="['/lists', list.id]">
            <span class="row-title">{{ list.name }}</span>
            <span class="muted">{{ list.createdAt | date: 'mediumDate' }}</span>
          </a>
          <span class="muted">{{ markedCount(list) }} / {{ list.items.length }} done</span>
        </li>
      }
    </ul>
  `,
})
export class ListLinks {
  readonly lists = input.required<readonly ShoppingList[]>();

  protected markedCount(list: ShoppingList): number {
    return list.items.filter((item) => item.marked).length;
  }
}
