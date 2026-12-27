import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { App } from './app';
import { routes } from './app.routes';
import { ShoppingStore } from './data/shopping-store';

describe('App', () => {
  let store: ShoppingStore;
  let router: Router;
  let versionUpdates: Subject<VersionEvent>;
  let page: HTMLElement;
  let settle: () => Promise<void>;

  beforeEach(() => {
    localStorage.clear();
    versionUpdates = new Subject();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        { provide: SwUpdate, useValue: { versionUpdates } },
      ],
    });
    store = TestBed.inject(ShoppingStore);
    router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    page = fixture.nativeElement;
    settle = () => fixture.whenStable();
  });

  const open = async (url: string) => {
    await router.navigateByUrl(url);
    await settle();
  };
  const type = (selector: string, value: string, event = 'input') => {
    const field = page.querySelector<HTMLInputElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event(event));
  };
  const submit = async () => {
    page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await settle();
  };

  it('should show only the latest five lists and templates on the home page', async () => {
    for (let i = 1; i <= 6; i++) {
      store.createTemplateFromList(store.createList(`List ${i}`).id);
    }
    await open('/');
    expect(page.querySelectorAll('app-list-links li')).toHaveLength(5);
    expect(page.querySelectorAll('app-template-links li')).toHaveLength(5);

    await open('/lists');
    expect(page.querySelectorAll('app-list-links li')).toHaveLength(6);
  });

  it('should create a list from scratch and open it', async () => {
    await open('/lists/new');
    type('input[name=name]', 'Party');
    await submit();

    expect(router.url).toBe(`/lists/${store.lists()[0].id}`);
    expect(page.querySelector('h1')!.textContent).toBe('Party');
  });

  it('should create a list from the template in the URL', async () => {
    const source = store.createList('Weekly', [{ name: 'Milk', quantity: '2 l' }]);
    const template = store.createTemplateFromList(source.id)!;
    store.deleteList(source.id);

    await open(`/lists/new?template=${template.id}`);
    expect(page.querySelector('select')!.value).toBe(`template:${template.id}`);
    await submit();

    expect(store.lists()[0]).toMatchObject({ name: 'Weekly', items: [{ name: 'Milk' }] });
    expect(store.findTemplate(template.id)!.lastUsedAt).not.toBeNull();
  });

  it('should add, mark, edit and remove items', async () => {
    const { id } = store.createList('Weekly');
    await open(`/lists/${id}`);
    type('.add-item input[name=name]', 'Milk');
    type('.add-item input[name=quantity]', '2 l');
    await submit();
    expect(store.findList(id)!.items).toMatchObject([{ name: 'Milk', quantity: '2 l' }]);
    expect(page.querySelector<HTMLInputElement>('.add-item input[name=name]')!.value).toBe('');

    page.querySelector<HTMLInputElement>('.item input[type=checkbox]')!.click();
    await settle();
    expect(store.findList(id)!.items[0].marked).toBe(true);
    expect(page.querySelector('.item.marked')).not.toBeNull();

    type('.item .name', '  ', 'change');
    expect(page.querySelector<HTMLInputElement>('.item .name')!.value).toBe('Milk');

    page.querySelector<HTMLButtonElement>('.item button')!.click();
    await settle();
    expect(store.findList(id)!.items).toEqual([]);
  });

  it('should split items by mark in shopping mode without changing the list', async () => {
    const { id } = store.createList('Weekly', [
      { name: 'Milk', quantity: '2 l' },
      { name: 'Bread', quantity: '' },
    ]);
    const names = (section: string) =>
      [...page.querySelectorAll(`${section} .name`)].map((e) => e.textContent);
    await open(`/lists/${id}`);
    [...page.querySelectorAll<HTMLButtonElement>('.modes button')]
      .find((button) => button.textContent!.trim() === 'Shopping')!
      .click();
    await settle();
    expect(router.url).toBe(`/lists/${id}?mode=shopping`);
    expect(names('.to-buy')).toEqual(['Milk', 'Bread']);
    expect(page.querySelector('.checked')).toBeNull();

    page.querySelector<HTMLInputElement>('.to-buy input')!.click();
    await settle();
    expect(names('.to-buy')).toEqual(['Bread']);
    expect(names('.checked')).toEqual(['Milk']);
    expect(store.findList(id)!.items).toMatchObject([
      { name: 'Milk', marked: true },
      { name: 'Bread', marked: false },
    ]);

    page.querySelector<HTMLInputElement>('.checked input')!.click();
    await settle();
    expect(names('.to-buy')).toEqual(['Milk', 'Bread']);
  });

  it('should offer nothing but checkboxes and the mode switch in shopping mode', async () => {
    const { id } = store.createList('Weekly', [{ name: 'Milk', quantity: '' }]);
    await open(`/lists/${id}?mode=shopping`);
    expect(
      page.querySelectorAll('main input:not([type=checkbox]), main form, main a'),
    ).toHaveLength(0);
    expect(page.querySelectorAll('main button')).toHaveLength(2);
  });

  const paste = async (text: string) => {
    const field = page.querySelector('textarea')!;
    field.value = text;
    field.dispatchEvent(new Event('input'));
    await settle();
  };
  const imported = '=== SHOPPING LIST: Party ===\n[x] 6 | Lemons\n[ ] Ice\n=== END OF LIST ===';

  it('should import a new list from text', async () => {
    await open('/import');
    await paste(`Hi, please buy this:\n${imported}\nThanks!`);
    await submit();

    expect(router.url).toBe(`/lists/${store.lists()[0].id}`);
    expect(store.lists()[0]).toMatchObject({
      name: 'Party',
      items: [
        { name: 'Lemons', quantity: '6', marked: true },
        { name: 'Ice', quantity: '', marked: false },
      ],
    });
  });

  it('should import into the existing list from the URL', async () => {
    const { id } = store.createList('Weekly', [{ name: 'Milk', quantity: '' }]);
    await open(`/import?into=${id}`);
    await paste(imported);
    await submit();

    expect(store.lists()).toHaveLength(1);
    expect(store.findList(id)!.name).toBe('Weekly');
    expect(store.findList(id)!.items.map((i) => i.name)).toEqual(['Milk', 'Lemons', 'Ice']);
  });

  it('should refuse to import text without a list or with a cut-off list', async () => {
    await open('/import');
    const button = page.querySelector<HTMLButtonElement>('button[type=submit]')!;
    await paste('just some text');
    expect(button.disabled).toBe(true);
    expect(page.querySelector('[role=alert]')!.textContent).toContain('No shopping list found');

    await paste(imported.replace('=== END OF LIST ===', ''));
    expect(button.disabled).toBe(true);
    expect(page.querySelector('[role=alert]')!.textContent).toContain('no end line');
  });

  it('should offer a reload only when a new version is ready', async () => {
    await open('/');
    versionUpdates.next({ type: 'VERSION_DETECTED', version: { hash: 'b' } });
    await settle();
    expect(page.querySelector('.notice')).toBeNull();

    versionUpdates.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'a' },
      latestVersion: { hash: 'b' },
    });
    await settle();
    expect(page.querySelector('.notice')!.textContent).toContain('A new version is available');
  });

  it('should explain when a list does not exist and redirect unknown pages home', async () => {
    await open('/lists/missing');
    expect(page.querySelector('h1')!.textContent).toBe('List not found');
    await open('/nowhere');
    expect(router.url).toBe('/');
  });
});
