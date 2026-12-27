import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ShoppingStore } from '../data/shopping-store';
import { ListLinks } from '../shared/list-links';
import { TemplateLinks } from '../shared/template-links';

export const LATEST_LISTS_COUNT = 5;
export const LATEST_TEMPLATES_COUNT = 5;

@Component({
  selector: 'app-home',
  imports: [ListLinks, RouterLink, TemplateLinks],
  templateUrl: './home.html',
})
export class Home {
  private readonly store = inject(ShoppingStore);

  protected readonly latestLists = computed(() => this.store.lists().slice(0, LATEST_LISTS_COUNT));
  protected readonly latestTemplates = computed(() =>
    this.store.templates().slice(0, LATEST_TEMPLATES_COUNT),
  );
}
