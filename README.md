# World Explorer — Countries API App

A responsive web application that fetches live country data from the
[REST Countries API](https://restcountries.com) and displays it as clean,
searchable country cards.

**Live Demo:** _To be added after deployment on GitHub Pages_
(e.g. `https://<github-username>.github.io/jp-it-task1-api-app/`)

## Overview

World Explorer loads data for all countries from the REST Countries API and
presents each country as a card showing its flag, name, capital, region and
population. Users can instantly search countries by name and filter them by
region. The app handles real-world UI states: a loading spinner while data is
being fetched, an error message with a **Retry** button if the request fails,
and an empty state when no country matches the search/filter.

## Features

- Fetches live data from `https://restcountries.com/v3.1/all`
- Country cards with flag, name, capital, region and population
- Live search by country name (case-insensitive)
- Filter by region: Africa, Americas, Asia, Europe, Oceania
- Loading spinner while the API request is in progress
- Error state with a working **Retry** button
- Empty state when no results match
- Result count ("250 countries found")
- Fully responsive layout (mobile, tablet and desktop)
- Population formatted with digit grouping (e.g. 1,40,00,00,000 style grouping via `en-IN`)
- Countries sorted alphabetically by name

## Tech Used

- **HTML5** — semantic structure (`header`, `main`, `section`, `footer`, `article`)
- **CSS3** — Flexbox + CSS Grid, CSS variables, media queries, spinner animation
- **JavaScript (ES6+)** — `fetch` API with `async/await`, DOM manipulation,
  event listeners, array filtering/sorting
- **REST Countries API v3.1** — public JSON API (no key required)

## How to Run

No build step or installation is needed.

1. Clone the repository:
   ```bash
   git clone https://github.com/<github-username>/jp-it-task1-api-app.git
   cd jp-it-task1-api-app
   ```
2. Open `index.html` in any modern browser — **or** serve it locally for the
   best experience:
   ```bash
   # Python 3
   python -m http.server 8000
   # then open http://localhost:8000
   ```
3. Type a country name in the search box or pick a region to filter the cards.

> Note: An internet connection is required because the data is fetched live
> from the REST Countries API.

## Project Structure

```
jp-it-task1-api-app/
├── index.html   # Page structure: header, controls, states, grid
├── style.css    # All styling: layout, cards, spinner, responsive rules
├── script.js    # API fetch, rendering, search/filter logic, state handling
└── README.md    # This file
```

## How It Works

1. On page load, `script.js` calls the REST Countries API with only the
   fields it needs (`name, capital, region, population, flags, cca3`) to keep
   the response small and fast.
2. The response is sorted alphabetically and stored in memory.
3. Cards are rendered into a responsive CSS grid.
4. Typing in the search box or changing the region dropdown filters the
   in-memory list instantly — no extra network requests.
5. If the fetch fails (network error or non-200 status), an error panel with
   a **Retry** button is shown.

### Note on the REST Countries API deprecation

In December 2026, the REST Countries **v3.1** endpoints were deprecated by
the provider (they now return a `countries.version_deprecated` error and
require a v5 API key). To keep this demo fully working without any API key,
the app automatically falls back to free public sources when the primary API
is unavailable:

- **mledoze/countries** dataset — country names, capitals, regions, ISO codes
- **World Bank API** — population figures by ISO3 country code
- **flagcdn.com** — flag images

The fallback data is mapped into the exact same shape as the REST Countries
response, so the UI behaves identically either way. If a valid REST
Countries v5 API key becomes available, only the `API_URL` and response
mapping in `script.js` need to change.

## Screenshots

> _Screenshots to be added here after deployment._
>
> Suggested shots: (1) home view with country cards, (2) search in action,
> (3) region filter applied, (4) mobile view.

## Author

**Nithish V** — 3rd-year B.E. Computer Science student,
Sri Ramakrishna Engineering College (SREC), Coimbatore.

- GitHub: https://github.com/nithish144-cse
- LinkedIn: https://www.linkedin.com/in/nithish44
- Email: nithish.2401144@srec.ac.in

## License

This project was built as part of an internship assignment. Feel free to use
it for learning purposes.
