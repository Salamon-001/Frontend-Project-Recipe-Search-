# SFT6311 Front-end Development — Recipe Finder with Filters

## Project overview

Recipe Finder with Filters is a single-page application for people who want to decide what to cook without browsing unrelated recipe sites. It brings recipe discovery into one place, with name search, category filters, sorting, favorites, theme preferences, and a form for saving personal recipes in the browser.

The Recipes page loads recipes and categories from TheMealDB. Users can search recipe names, narrow results by category, sort names A–Z or Z–A, and save API recipes to favorites. The recipe details page loads a recipe by ID and shows its image, category, region, instructions, and measured ingredients. Favorites and user-created recipes persist in localStorage. A Context API theme provider supports light and dark themes. The add-recipe page validates and saves a user's own recipes locally. Requests show loading, error, and empty-result states; search input is debounced to avoid a request for every keystroke.

## Stack

- React 18
- Vite
- React Router 6
- Vitest (unit tests)
- React Testing Library, user-event and jsdom (component and interaction tests)
- Plain CSS

## Recipe data API

The app uses TheMealDB's free V1 test key (`1`) through `src/api/mealDb.js`:

- `search.php?s=NAME` for initial recipes and name search (an empty name returns the API's available listing)
- `categories.php` for category choices
- `filter.php?c=CATEGORY` for category selection when no search term is entered
- `lookup.php?i=ID` loads the details shown at `/recipes/:id`; missing recipes and failed requests have separate UI states

The free API provides its own catalog and query behavior; this app does not claim to expose every recipe available online. When both a name and category are selected, the category is applied to the name search results in the browser because the name-search endpoint does not accept a category parameter. The app does not use paid endpoints.

## Current routes

| Route | Page |
| --- | --- |
| `/` | Home |
| `/recipes` | Recipes |
| `/recipes/:id` | Recipe details, ingredients, and instructions |
| `/favorites` | Favorites |
| `/add-recipe` | Add a recipe |
| `*` | Not found (404) |

## Current functionality and testing

- Search recipes by name, filter by category and sort results A–Z or Z–A.
- Open a recipe to view its image, category, region, ingredients with measures, and instructions; save it to favorites from the details page.
- Add or remove API recipes from favorites; the favorites list persists in localStorage.
- Switch between light and dark themes; the preference persists in localStorage.
- Add personal recipes with validation, review the saved name/category list and delete entries. These records are stored in the current browser and are not sent to TheMealDB.
- Automated checks run with `npm test`; the current suite has 32 passing tests.

Reusable UI pieces are organized under `src/components/`, page-level route views under `src/pages/`, shared layout under `src/layouts/`, and shared state under `src/context/`. The custom `useLocalStorage` hook is used for both favorites and personal recipes.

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

- **Nurtas**: TheMealDB API integration, recipe loading, search, category/ingredient filters, sorting, and recipe details.
- **Adilet**: React Router and shared layout, favorites, Context API theme/preferences, and the add-recipe form.
- **Both students**: integration, responsive/accessibility review, tests, documentation, and presentation/oral defense preparation.

This remains a preliminary responsibility plan. Both students should make a comparable contribution, visible in the Git history. Items in this plan describe ownership and do not by themselves prove that a requirement is complete; use the implementation, tests and report as evidence.

## Next project stages

Remaining project work includes an ingredient filter, final integration and review, and evidence for every assignment requirement. Before submission, verify the reusable-component count, justify three performance optimizations and one advanced React pattern, run the app at 360/768/1280 px without horizontal scrolling, complete a keyboard and accessibility review (including Lighthouse), and prepare the report and presentation. Keep the README, report and Git history consistent with the features that are actually complete.
