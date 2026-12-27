import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { ListTemplate, ShoppingItem, ShoppingList, TemplateItem } from './models';

export const STORAGE_KEY = 'shopping-list.data';
export const DEFAULT_LIST_NAME = 'Shopping list';

interface StoredData {
  lists: ShoppingList[];
  templates: ListTemplate[];
}

/** Single source of truth for lists and templates, kept in local storage. */
@Injectable({ providedIn: 'root' })
export class ShoppingStore {
  private readonly data = signal<StoredData>(readStorage());
  private readonly saveFailedState = signal(false);

  /** True when the last change could not be written to local storage. */
  readonly saveFailed = this.saveFailedState.asReadonly();

  /** All lists, newest first. */
  readonly lists = computed(() =>
    [...this.data().lists].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );

  /** All templates, most recently used first; unused ones rank by creation date. */
  readonly templates = computed(() =>
    [...this.data().templates].sort((a, b) =>
      (b.lastUsedAt ?? b.createdAt).localeCompare(a.lastUsedAt ?? a.createdAt),
    ),
  );

  constructor() {
    // Pick up changes made in other tabs, so that this one does not overwrite them.
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        this.data.set(readStorage());
      }
    };
    window.addEventListener('storage', onStorage);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('storage', onStorage));
  }

  findList(id: string): ShoppingList | undefined {
    return this.data().lists.find((list) => list.id === id);
  }

  findTemplate(id: string): ListTemplate | undefined {
    return this.data().templates.find((template) => template.id === id);
  }

  createList(name: string, items: readonly TemplateItem[] = []): ShoppingList {
    const list: ShoppingList = {
      id: newId(),
      name: name.trim() || DEFAULT_LIST_NAME,
      createdAt: new Date().toISOString(),
      items: items.map((item) => newItem(item.name, item.quantity)),
    };
    this.update((data) => ({ ...data, lists: [list, ...data.lists] }));
    return list;
  }

  /** Creates a list from a template and records the template as used. */
  createListFromTemplate(templateId: string, name = ''): ShoppingList | undefined {
    const template = this.findTemplate(templateId);
    if (!template) {
      return undefined;
    }
    const list = this.createList(name.trim() || template.name, template.items);
    this.update((data) => ({
      ...data,
      templates: data.templates.map((t) =>
        t.id === templateId ? { ...t, lastUsedAt: list.createdAt } : t,
      ),
    }));
    return list;
  }

  /** Copies the items of another list, all unmarked. */
  createListFromList(listId: string, name = ''): ShoppingList | undefined {
    const source = this.findList(listId);
    return source && this.createList(name.trim() || source.name, source.items);
  }

  renameList(id: string, name: string): void {
    this.updateList(id, (list) => ({ ...list, name: name.trim() || list.name }));
  }

  deleteList(id: string): void {
    this.update((data) => ({ ...data, lists: data.lists.filter((list) => list.id !== id) }));
  }

  addItem(listId: string, name: string, quantity = ''): void {
    if (name.trim()) {
      this.updateList(listId, (list) => ({
        ...list,
        items: [...list.items, newItem(name, quantity)],
      }));
    }
  }

  /** Appends several items, keeping their marks. */
  addItems(listId: string, items: readonly Omit<ShoppingItem, 'id'>[]): void {
    this.updateList(listId, (list) => ({
      ...list,
      items: [
        ...list.items,
        ...items.map((item) => ({ ...newItem(item.name, item.quantity), marked: item.marked })),
      ],
    }));
  }

  updateItem(listId: string, itemId: string, changes: Partial<Omit<ShoppingItem, 'id'>>): void {
    this.updateList(listId, (list) => ({
      ...list,
      items: list.items.map((item) => {
        if (item.id !== itemId) {
          return item;
        }
        const updated = { ...item, ...changes };
        return {
          ...updated,
          name: updated.name.trim() || item.name,
          quantity: updated.quantity.trim(),
        };
      }),
    }));
  }

  removeItem(listId: string, itemId: string): void {
    this.updateList(listId, (list) => ({
      ...list,
      items: list.items.filter((item) => item.id !== itemId),
    }));
  }

  createTemplateFromList(listId: string): ListTemplate | undefined {
    const list = this.findList(listId);
    if (!list) {
      return undefined;
    }
    const template: ListTemplate = {
      id: newId(),
      name: list.name,
      createdAt: new Date().toISOString(),
      lastUsedAt: null,
      items: list.items.map(({ name, quantity }) => ({ name, quantity })),
    };
    this.update((data) => ({ ...data, templates: [template, ...data.templates] }));
    return template;
  }

  deleteTemplate(id: string): void {
    this.update((data) => ({ ...data, templates: data.templates.filter((t) => t.id !== id) }));
  }

  private updateList(id: string, change: (list: ShoppingList) => ShoppingList): void {
    this.update((data) => ({
      ...data,
      lists: data.lists.map((list) => (list.id === id ? change(list) : list)),
    }));
  }

  private update(change: (data: StoredData) => StoredData): void {
    this.data.update(change);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data()));
      this.saveFailedState.set(false);
    } catch {
      this.saveFailedState.set(true);
    }
  }
}

function readStorage(): StoredData {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<StoredData>;
    return {
      lists: Array.isArray(stored.lists) ? stored.lists : [],
      templates: Array.isArray(stored.templates) ? stored.templates : [],
    };
  } catch {
    return { lists: [], templates: [] };
  }
}

function newItem(name: string, quantity: string): ShoppingItem {
  return { id: newId(), name: name.trim(), quantity: quantity.trim(), marked: false };
}

/** Not crypto.randomUUID(), which is missing when the app is served over plain HTTP. */
function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}
