import { ShoppingItem, ShoppingList } from './models';

/*
 * Text format, for both export and import. Text outside the start and end lines is ignored.
 *
 *   === SHOPPING LIST: Weekly shop ===
 *   [x] 2 l | Milk
 *   [ ] Bread
 *   === END OF LIST ===
 */
const START_LINE = /^===\s*SHOPPING LIST:(.*)===$/i;
const END_LINE = /^===\s*END OF LIST\s*===$/i;

export type ParsedItem = Omit<ShoppingItem, 'id'>;

export interface ParsedList {
  name: string;
  items: ParsedItem[];
}

export interface ParseResult {
  lists: ParsedList[];
  /** Names of lists without an end line, which suggests that the text was cut off. */
  unfinished: string[];
}

export function listToText(list: ShoppingList): string {
  return [
    `=== SHOPPING LIST: ${oneLine(list.name)} ===`,
    ...list.items.map(itemToLine),
    '=== END OF LIST ===',
    '',
  ].join('\n');
}

export function listsToText(lists: readonly ShoppingList[]): string {
  return lists.map(listToText).join('\n');
}

/** Finds all lists in a text. */
export function parseLists(text: string): ParseResult {
  const result: ParseResult = { lists: [], unfinished: [] };
  let current: ParsedList | undefined;

  for (const line of text.split(/\r\n|\r|\n/).map(oneLine)) {
    const start = START_LINE.exec(line);
    if (start) {
      if (current) {
        result.unfinished.push(current.name);
      }
      current = { name: start[1].trim(), items: [] };
    } else if (current && END_LINE.test(line)) {
      result.lists.push(current);
      current = undefined;
    } else if (current) {
      const item = lineToItem(line);
      if (item) {
        current.items.push(item);
      }
    }
  }
  if (current) {
    result.unfinished.push(current.name);
  }
  return result;
}

function itemToLine(item: ShoppingItem): string {
  const name = oneLine(item.name);
  // The first "|" separates quantity and name, so the quantity itself must not contain one.
  const quantity = oneLine(item.quantity).replaceAll('|', '/');
  const separator = quantity || name.includes('|') ? `${quantity} | `.trimStart() : '';
  return `[${item.marked ? 'x' : ' '}] ${separator}${name}`;
}

/** The checkbox and the quantity are optional, to accept lists written by hand. */
function lineToItem(line: string): ParsedItem | undefined {
  const [, mark, content] = /^(?:\[([ x]?)\]|[-*•](?= ))?(.*)$/i.exec(line)!;
  const separator = content.indexOf('|');
  const name = content.slice(separator + 1).trim();
  const quantity = separator < 0 ? '' : content.slice(0, separator).trim();
  return name ? { name, quantity, marked: mark?.toLowerCase() === 'x' } : undefined;
}

function oneLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** Turns a list name into a safe .txt file name. */
export function textFileName(name: string): string {
  const base = name
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return `${base || 'shopping-list'}.txt`;
}

export function downloadText(fileName: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url));
}
