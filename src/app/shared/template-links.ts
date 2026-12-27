import { booleanAttribute, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ListTemplate } from '../data/models';

/** Templates with a link to start a list from each, and optionally a delete button. */
@Component({
  selector: 'app-template-links',
  imports: [RouterLink],
  template: `
    <ul class="rows">
      @for (template of templates(); track template.id) {
        <li class="row">
          <div class="row-main">
            <span class="row-title">{{ template.name }}</span>
            <span class="muted">{{ summary(template) }}</span>
          </div>
          <a
            class="button"
            routerLink="/lists/new"
            [queryParams]="{ template: template.id }"
            [attr.aria-label]="'Use template ' + template.name"
            >Use</a
          >
          @if (deletable()) {
            <button
              type="button"
              class="button danger"
              [attr.aria-label]="'Delete template ' + template.name"
              (click)="deleted.emit(template)"
            >
              Delete
            </button>
          }
        </li>
      }
    </ul>
  `,
})
export class TemplateLinks {
  readonly templates = input.required<readonly ListTemplate[]>();
  readonly deletable = input(false, { transform: booleanAttribute });
  readonly deleted = output<ListTemplate>();

  protected summary(template: ListTemplate): string {
    return template.items.map((item) => item.name).join(', ') || 'No items';
  }
}
