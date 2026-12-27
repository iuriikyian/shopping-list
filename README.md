# ShoppingList

Shopping list to manage personal shopping lists.
The app works locally in browser and after installation does not require internet connection.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Deploying to GitHub Pages

The app is published to the `gh-pages` branch of this repository's `origin` remote. Add it once:

```bash
git remote add origin https://github.com/iuriikyian/shopping-list.git
```

Then build and publish:

```bash
npm run build:dist      # build for https://iuriikyian.github.io/shopping-list/ into dist/github-pages
npm run deploy:github   # push that build to GitHub
```

Run them in this order: `deploy:github` publishes the last `build:dist` output and does not build.

Once, after the first deployment, open the repository's Settings > Pages and select
"Deploy from a branch", branch `gh-pages`, folder `/ (root)`.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
