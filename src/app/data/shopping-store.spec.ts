import { TestBed } from '@angular/core/testing';
import { ShoppingStore, STORAGE_KEY } from './shopping-store';

describe('ShoppingStore', () => {
  let store: ShoppingStore;

  const reload = () => {
    TestBed.resetTestingModule();
    store = TestBed.inject(ShoppingStore);
  };

  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-01-01T10:00:00Z') });
    localStorage.clear();
    store = TestBed.inject(ShoppingStore);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should restore lists, items and templates from local storage', () => {
    const { id } = store.createList(' Weekly ');
    store.addItem(id, ' Milk ', ' 2 l ');
    store.updateItem(id, store.findList(id)!.items[0].id, { marked: true });
    store.createTemplateFromList(id);
    reload();

    expect(store.lists()).toHaveLength(1);
    expect(store.findList(id)).toMatchObject({
      name: 'Weekly',
      createdAt: '2026-01-01T10:00:00.000Z',
      items: [{ name: 'Milk', quantity: '2 l', marked: true }],
    });
    expect(store.templates()[0].items).toEqual([{ name: 'Milk', quantity: '2 l' }]);
  });

  it('should start empty when stored data is unreadable', () => {
    localStorage.setItem(STORAGE_KEY, '{broken');
    reload();
    expect(store.lists()).toEqual([]);
  });

  it('should ignore blank item names and keep the old name on blank renames', () => {
    const { id } = store.createList('Weekly');
    store.addItem(id, '  ');
    expect(store.findList(id)!.items).toEqual([]);

    store.addItem(id, 'Milk');
    store.updateItem(id, store.findList(id)!.items[0].id, { name: ' ' });
    store.renameList(id, ' ');
    expect(store.findList(id)).toMatchObject({ name: 'Weekly', items: [{ name: 'Milk' }] });
  });

  it('should append several items and keep their marks', () => {
    const { id } = store.createList('Weekly', [{ name: 'Milk', quantity: '' }]);
    store.addItems(id, [{ name: 'Bread', quantity: '2', marked: true }]);
    expect(store.findList(id)!.items).toMatchObject([
      { name: 'Milk', marked: false },
      { name: 'Bread', quantity: '2', marked: true },
    ]);
  });

  it('should copy another list with all items unmarked', () => {
    const source = store.createList('Weekly', [{ name: 'Milk', quantity: '1' }]);
    store.updateItem(source.id, source.items[0].id, { marked: true });

    const copy = store.createListFromList(source.id, 'Next week')!;
    expect(copy).toMatchObject({ name: 'Next week', items: [{ name: 'Milk', marked: false }] });
    expect(copy.items[0].id).not.toBe(source.items[0].id);
  });

  it('should sort lists newest first and templates by last use', () => {
    const a = store.createList('A');
    const templateA = store.createTemplateFromList(a.id)!;
    vi.advanceTimersByTime(1000);
    const b = store.createList('B');
    store.createTemplateFromList(b.id);
    expect(store.lists().map((l) => l.name)).toEqual(['B', 'A']);
    expect(store.templates().map((t) => t.name)).toEqual(['B', 'A']);

    vi.advanceTimersByTime(1000);
    store.createListFromTemplate(templateA.id);
    expect(store.templates().map((t) => t.name)).toEqual(['A', 'B']);
  });

  it('should pick up changes from another tab', () => {
    store.createList('Weekly');
    localStorage.clear();
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    expect(store.lists()).toEqual([]);
  });

  it('should report when saving fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    store.createList('Weekly');
    expect(store.saveFailed()).toBe(true);
    expect(store.lists()).toHaveLength(1);
  });
});
