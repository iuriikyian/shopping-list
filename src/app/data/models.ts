export interface ShoppingItem {
  id: string;
  name: string;
  /** Free-form count or volume, e.g. "2" or "1.5 l". May be empty. */
  quantity: string;
  marked: boolean;
}

export interface ShoppingList {
  id: string;
  name: string;
  /** ISO timestamp. */
  createdAt: string;
  items: ShoppingItem[];
}

export interface TemplateItem {
  name: string;
  quantity: string;
}

export interface ListTemplate {
  id: string;
  name: string;
  /** ISO timestamp. */
  createdAt: string;
  /** ISO timestamp of the last list created from it, or null if never used. */
  lastUsedAt: string | null;
  items: TemplateItem[];
}
