import { ShoppingItem, ShoppingList } from './models';
import { listsToText, listToText, parseLists, textFileName } from './plain-text';

const list = (name: string, ...items: Omit<ShoppingItem, 'id'>[]): ShoppingList => ({
  id: name,
  name,
  createdAt: '2026-01-05T12:00:00.000Z',
  items: items.map((item, i) => ({ id: String(i), ...item })),
});

describe('plain text', () => {
  const weekly = list(
    'Weekly',
    { name: 'Milk', quantity: '2 l', marked: true },
    { name: 'Bread', quantity: '', marked: false },
  );

  it('should export title and items between start and end lines', () => {
    expect(listToText(weekly)).toBe(
      '=== SHOPPING LIST: Weekly ===\n[x] 2 l | Milk\n[ ] Bread\n=== END OF LIST ===\n',
    );
  });

  it('should read back what it exports, including awkward names', () => {
    const awkward = list(
      '=== A | B ===',
      { name: 'salt | pepper', quantity: '', marked: false },
      { name: 'salt | pepper', quantity: '1 - 2', marked: false },
      { name: '[x] - odd', quantity: '', marked: false },
      { name: '=== END OF LIST ===', quantity: '', marked: true },
    );
    const { lists, unfinished } = parseLists(listsToText([weekly, awkward, list('Empty')]));
    expect(unfinished).toEqual([]);
    expect(lists).toEqual(
      [weekly, awkward, list('Empty')].map(({ name, items }) => ({
        name,
        items: items.map(({ name, quantity, marked }) => ({ name, quantity, marked })),
      })),
    );
  });

  it('should accept hand-written lists inside other text', () => {
    const text =
      'Hello!\r\n  === shopping list: Party ===\r\n\r\n- 6 | Lemons\r\nIce\r\n[X] Cups\r\n=== end of list ===\r\nBye';
    expect(parseLists(text).lists).toEqual([
      {
        name: 'Party',
        items: [
          { name: 'Lemons', quantity: '6', marked: false },
          { name: 'Ice', quantity: '', marked: false },
          { name: 'Cups', quantity: '', marked: true },
        ],
      },
    ]);
  });

  it('should report lists without an end line', () => {
    const text = '=== SHOPPING LIST: A ===\nMilk\n' + listToText(weekly);
    const { lists, unfinished } = parseLists(text);
    expect(lists.map((l) => l.name)).toEqual(['Weekly']);
    expect(unfinished).toEqual(['A']);
  });

  it('should make safe file names', () => {
    expect(textFileName('Party / Friday!')).toBe('party-friday.txt');
    expect(textFileName('Покупки')).toBe('покупки.txt');
    expect(textFileName('???')).toBe('shopping-list.txt');
  });
});
