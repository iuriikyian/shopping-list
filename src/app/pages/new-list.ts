import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DEFAULT_LIST_NAME, ShoppingStore } from '../data/shopping-store';

/** Creates a list from scratch, from a template or from another list. */
@Component({
  selector: 'app-new-list',
  imports: [DatePipe, FormsModule, RouterLink],
  templateUrl: './new-list.html',
})
export class NewList {
  private readonly store = inject(ShoppingStore);
  private readonly router = inject(Router);

  /** Template id from the query string. */
  readonly template = input<string>();
  /** Source list id from the query string. */
  readonly from = input<string>();

  protected readonly templates = this.store.templates;
  protected readonly lists = this.store.lists;
  protected readonly name = signal('');

  /** Selected option: "" (blank), "template:<id>" or "list:<id>". */
  protected readonly source = linkedSignal(() => {
    const templateId = this.template();
    const listId = this.from();
    if (templateId && this.store.findTemplate(templateId)) {
      return `template:${templateId}`;
    }
    return listId && this.store.findList(listId) ? `list:${listId}` : '';
  });

  private readonly selected = computed(() => {
    const [kind, id] = this.source().split(':');
    if (kind === 'template') {
      return this.store.findTemplate(id);
    }
    return kind === 'list' ? this.store.findList(id) : undefined;
  });

  protected readonly defaultName = computed(() => this.selected()?.name ?? DEFAULT_LIST_NAME);
  protected readonly items = computed(() => this.selected()?.items ?? []);

  protected create(): void {
    const [kind, id] = this.source().split(':');
    const name = this.name();
    const list =
      (kind === 'template' && this.store.createListFromTemplate(id, name)) ||
      (kind === 'list' && this.store.createListFromList(id, name)) ||
      this.store.createList(name);
    // Replace the form in history, so that Back does not return to it.
    void this.router.navigate(['/lists', list.id], { replaceUrl: true });
  }
}
