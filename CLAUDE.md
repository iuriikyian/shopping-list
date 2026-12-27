# CLAUDE.md

Shopping list app built with Angular 22. It allows to create and use personal shopping lists. A shopping list can be created from othe shopping list as template.

Shopping list has next content:

- name
- creation date
- list of items

Shopping List item contains info:

- name
- status (marked/not marked)
- count/volume

The information is kept in local storage and can be exported as plain text, to a file or the clipboard. Such text can be imported as a new list or into an existing one. The format is described in `src/app/data/plain-text.ts`.

Home page containes latest N shopping lists, list of all awailable can be opened on a separate page. A the bottom the list of latest M used shopping list templates. User can create shopping list from scratch or use a template. From existing shopping list can be created template.

A shopping list opens in edit mode and can be switched to shopping mode (`?mode=shopping`). Shopping mode shows unmarked items at the top and marked items in a second list below. It is only a view: the stored order does not change, and only the marks can be changed there.

## Technology

## Environment

`node`, `npm` and `ng` come from a conda environment, not the system path. Do not install Angular CLI globally.

- The environment name is in `../environment.yml` (`shopping-list.angular.env`).
- The scripts `01-create-env.sh`, `02-run-env.sh` and `03-remove-env.sh` are in the parent directory and must be run from there. `02-run-env.sh` opens an interactive shell.
- If `ng` is not found, use `conda run -n shopping-list.angular.env ng ...`.

## Commands

Run from this directory:

```bash
npm run start                    # dev server at http://localhost:4200/
npm run build                    # production build into dist/
npm run test:no-watch            # all unit tests, single run
ng test --watch=false --include app/app.spec.ts       # one spec file
npm run build:dist               # build for GitHub Pages into dist/github-pages
npm run deploy:github            # publish the last build:dist output (pushes to GitHub)
npx prettier --check src         # check formatting (--write to fix)
```

No linter or e2e framework is configured.

## Structure

- `src/main.ts`: bootstraps the standalone `App` component (no NgModules)
- `src/app/app.ts`, `app.html`, `app.scss`: root component
- `src/app/app.config.ts`: application-wide providers
- `src/app/app.routes.ts`: route definitions
- `src/app/data/`: models, `ShoppingStore` (all state, saved to local storage), plain-text export and import
- `src/app/pages/`: one component per route
- `src/app/shared/`: components used by several pages
- `src/styles.scss`: global styles
- `public/`: static assets, including the web app manifest and icons
- `ngsw-config.json`: what the service worker caches. It runs only in production builds, not under `ng serve`

## Conventions

- Standalone components, with signals for state.
- File and class names have no `Component` suffix: `app.ts` exports `App`.
- Component selectors use the `app-` prefix; styles are SCSS.
- Unit tests use Vitest (global `describe`/`it`/`expect`) with `TestBed`, in `*.spec.ts` files next to the source.
- Prettier: single quotes, 100-column lines, 2-space indent.
