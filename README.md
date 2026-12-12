# SFT6311 Front-end Development — Recipe Finder with Filters

## Project overview

Recipe Finder with Filters is a single-page application concept for people who want to decide what to cook without browsing unrelated recipe sites. It will bring recipe discovery into one place, with planned search and filters to help users find meals that match their needs.

The app now loads recipes and categories from TheMealDB on the Recipes page. Users can search recipe names, narrow results by category, and sort names A–Z or Z–A. Requests show loading, error, and empty-result states. Search input is debounced to avoid a request for every keystroke.

## Stack

- React 18
- Vite
- React Router 6
- Vitest (unit tests)
- CSS

## Recipe data API

The app uses TheMealDB's free V1 test key (`1`) through `src/api/mealDb.js`:

- `search.php?s=NAME` for initial recipes and name search (an empty name returns the API's available listing)
- `categories.php` for category choices
- `filter.php?c=CATEGORY` for category selection when no search term is entered
- `lookup.php?i=ID` is exposed by the API module for the planned details work; the details route remains a placeholder in this stage

The free API provides its own catalog and query behavior; this app does not claim to expose every recipe available online. When both a name and category are selected, the category is applied to the name search results in the browser because the name-search endpoint does not accept a category parameter. The app does not use paid endpoints.

## Current routes

| Route | Page |
| --- | --- |
| `/` | Home |
| `/recipes` | Recipes |
| `/recipes/:id` | Recipe details (currently displays the route ID) |
| `/favorites` | Favorites |
| `/add-recipe` | Add a recipe |
| `*` | Not found (404) |

## Install and run

Requirements: Node.js 18 or newer and npm.

```bash
npm install
npm run dev
```

Vite prints the local URL in the terminal. To create a production build, run:

```bash
npm run build
```

Run the current unit tests with:

```bash
npm test
```

## Team responsibilities

This is a preliminary division of work. Both students should make a comparable contribution, visible in the Git history.

- **[Student 1 name]**: TheMealDB API integration, recipe loading, search, category/ingredient filters, sorting, and recipe details.
- **[Student 2 name]**: React Router and shared layout, favorites, Context API theme/preferences, and the add-recipe form.
- **Both students**: integration, responsive/accessibility review, tests, documentation, and presentation/oral defense preparation.

This is a preliminary plan: initial API loading, name search, category selection, and sorting are now implemented. The remaining items above are planned and should not be treated as completed.

## Next project stages

Continue with full recipe details, ingredient filters, favorites, theme/preferences, and a validated add-recipe form. The full assignment also calls for at least 8 reusable components, a custom hook, three justified performance optimizations, an advanced React pattern, at least 8 automated tests, responsive and accessible behavior, Git workflow evidence, and a final report/presentation. Track progress against the official assignment before submission.
