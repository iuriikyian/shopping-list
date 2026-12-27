import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { downloadText, listsToText } from '../data/plain-text';
import { ShoppingStore } from '../data/shopping-store';
import { ListLinks } from '../shared/list-links';

@Component({
  selector: 'app-all-lists',
  imports: [ListLinks, RouterLink],
  template: `
    <div class="page-head">
      <h1>All lists</h1>
      @if (lists().length) {
        <button type="button" class="button" (click)="exportAll()">Export all as text</button>
      }
      <a class="button" routerLink="/import">Import</a>
      <a class="button primary" routerLink="/lists/new">New list</a>
    </div>

    @if (lists().length) {
      <app-list-links [lists]="lists()" />
    } @else {
      <p class="empty">No shopping lists yet. Create one to get started.</p>
    }
  `,
})
export class AllLists {
  protected readonly lists = inject(ShoppingStore).lists;

  protected exportAll(): void {
    downloadText('shopping-lists.txt', listsToText(this.lists()));
  }
}
