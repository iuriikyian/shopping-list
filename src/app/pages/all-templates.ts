import { Component, inject } from '@angular/core';
import { ListTemplate } from '../data/models';
import { ShoppingStore } from '../data/shopping-store';
import { TemplateLinks } from '../shared/template-links';

@Component({
  selector: 'app-all-templates',
  imports: [TemplateLinks],
  template: `
    <div class="page-head"><h1>Templates</h1></div>

    @if (templates().length) {
      <app-template-links [templates]="templates()" deletable (deleted)="remove($event)" />
    } @else {
      <p class="empty">No templates yet. Open a list and choose “Save as template”.</p>
    }
  `,
})
export class AllTemplates {
  private readonly store = inject(ShoppingStore);
  protected readonly templates = this.store.templates;

  protected remove(template: ListTemplate): void {
    if (confirm(`Delete template “${template.name}”?`)) {
      this.store.deleteTemplate(template.id);
    }
  }
}
