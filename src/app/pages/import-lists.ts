import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { parseLists } from '../data/plain-text';
import { DEFAULT_LIST_NAME, ShoppingStore } from '../data/shopping-store';

/** Imports exported text as new lists or into an existing list. */
@Component({
  selector: 'app-import-lists',
  imports: [DatePipe, FormsModule, RouterLink],
  templateUrl: './import-lists.html',
})
export class ImportLists {
  private readonly store = inject(ShoppingStore);
  private readonly router = inject(Router);

  /** Id of the list to import into, from the query string. */
  readonly into = input<string>();

  protected readonly defaultName = DEFAULT_LIST_NAME;
  protected readonly lists = this.store.lists;
  protected readonly text = signal('');
  protected readonly readError = signal('');

  /** Id of the list to import into, or "" to create new lists. */
  protected readonly target = linkedSignal(() => {
    const id = this.into();
    return id && this.store.findList(id) ? id : '';
  });

  private readonly parsed = computed(() => parseLists(this.text()));
  protected readonly found = computed(() => this.parsed().lists);

  protected readonly problem = computed(() => {
    const { lists, unfinished } = this.parsed();
    if (!this.text().trim()) {
      return '';
    }
    if (unfinished.length) {
      return `“${unfinished[0]}” has no end line. The text may be cut off, so copy it again.`;
    }
    if (!lists.length) {
      return 'No shopping list found in this text.';
    }
    if (this.target() && lists.every((list) => !list.items.length)) {
      return 'There are no items to add.';
    }
    return '';
  });

  protected readonly canImport = computed(() => this.found().length > 0 && !this.problem());

  protected setText(text: string): void {
    this.readError.set('');
    this.text.set(text);
  }

  protected async paste(): Promise<void> {
    try {
      this.setText(await navigator.clipboard.readText());
    } catch {
      this.readError.set(
        'The browser did not allow reading the clipboard. Paste into the field instead.',
      );
    }
  }

  protected async openFile(field: HTMLInputElement): Promise<void> {
    const file = field.files?.[0];
    if (!file) {
      return;
    }
    try {
      this.setText(await file.text());
    } catch {
      this.readError.set('The file could not be read.');
    }
    // Allow choosing the same file again.
    field.value = '';
  }

  protected import(): void {
    if (!this.canImport()) {
      return;
    }
    const lists = this.found();
    let openId = this.target();
    if (openId) {
      this.store.addItems(
        openId,
        lists.flatMap((list) => list.items),
      );
    } else {
      // Newest lists come first, so create them in reverse to keep the order of the text.
      for (const list of [...lists].reverse()) {
        openId = this.store.createList(list.name).id;
        this.store.addItems(openId, list.items);
      }
    }
    const showList = this.target() || lists.length === 1;
    void this.router.navigate(showList ? ['/lists', openId] : ['/lists'], { replaceUrl: true });
  }
}
