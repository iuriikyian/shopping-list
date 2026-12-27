import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ShoppingItem, ShoppingList } from '../data/models';
import { downloadText, listToText, textFileName } from '../data/plain-text';
import { ShoppingStore } from '../data/shopping-store';

@Component({
  selector: 'app-list-details',
  imports: [DatePipe, NgTemplateOutlet, RouterLink],
  templateUrl: './list-details.html',
  styleUrl: './list-details.scss',
})
export class ListDetails {
  private readonly store = inject(ShoppingStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /** List id from the route. */
  readonly id = input.required<string>();
  /** "shopping" in the query string turns on shopping mode; anything else is edit mode. */
  readonly mode = input<string>();

  protected readonly list = computed(() => this.store.findList(this.id()));
  protected readonly shopping = computed(() => this.mode() === 'shopping');
  /** The list split for shopping mode. Only a view: the stored order does not change. */
  protected readonly unmarkedItems = computed(
    () => this.list()?.items.filter((item) => !item.marked) ?? [],
  );
  protected readonly markedItems = computed(
    () => this.list()?.items.filter((item) => item.marked) ?? [],
  );

  /** Outcome of the last action, shown below the buttons. */
  protected readonly status = signal<'templateSaved' | 'copied' | 'copyFailed' | undefined>(
    undefined,
  );

  protected setMode(mode: 'shopping' | null): void {
    this.status.set(undefined);
    // Kept in the URL, so that a reload while shopping stays in the same mode.
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mode },
      replaceUrl: true,
    });
  }

  protected addItem(event: Event, name: HTMLInputElement, quantity: HTMLInputElement): void {
    event.preventDefault();
    if (!name.value.trim()) {
      return;
    }
    this.store.addItem(this.id(), name.value, quantity.value);
    name.value = '';
    quantity.value = '';
    name.focus();
  }

  protected rename(list: ShoppingList, field: HTMLInputElement): void {
    this.store.renameList(list.id, field.value);
    // An empty name is rejected, so show the stored one again.
    field.value = this.list()?.name ?? '';
  }

  protected renameItem(item: ShoppingItem, field: HTMLInputElement): void {
    this.store.updateItem(this.id(), item.id, { name: field.value });
    field.value = this.list()?.items.find((i) => i.id === item.id)?.name ?? '';
  }

  protected setQuantity(item: ShoppingItem, quantity: string): void {
    this.store.updateItem(this.id(), item.id, { quantity });
  }

  protected setMarked(item: ShoppingItem, marked: boolean): void {
    this.store.updateItem(this.id(), item.id, { marked });
  }

  protected removeItem(item: ShoppingItem): void {
    this.store.removeItem(this.id(), item.id);
  }

  protected saveAsTemplate(): void {
    this.store.createTemplateFromList(this.id());
    this.status.set('templateSaved');
  }

  protected async copyText(list: ShoppingList): Promise<void> {
    try {
      await navigator.clipboard.writeText(listToText(list));
      this.status.set('copied');
    } catch {
      // Denied by the user, or not available because the page is served over plain HTTP.
      this.status.set('copyFailed');
    }
  }

  protected exportText(list: ShoppingList): void {
    downloadText(textFileName(list.name), listToText(list));
  }

  protected deleteList(list: ShoppingList): void {
    if (confirm(`Delete list “${list.name}”?`)) {
      this.store.deleteList(list.id);
      void this.router.navigate(['/lists'], { replaceUrl: true });
    }
  }
}
