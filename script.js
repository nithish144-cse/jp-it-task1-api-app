"use strict";

/**
 * World Explorer — Countries API App
 * Fetches country data from the REST Countries API and renders searchable,
 * filterable country cards. Includes loading, error (with retry) and
 * empty states.
 */

const API_URL =
  "https://restcountries.com/v3.1/all?fields=name,capital,region,population,flags,cca3";

// Fallback data sources (used only if the REST Countries API is unavailable).
// In Dec 2026 the REST Countries v3.1 endpoints were deprecated and now
// require a v5 API key, so the app falls back to two free, key-less sources
// and maps them into the same shape the UI expects:
//   - mledoze/countries dataset (name, capital, region, cca2/cca3)
//   - World Bank API (population by ISO3 code)
//   - flagcdn.com (flag images by ISO2 code)
const FALLBACK_COUNTRIES_URL =
  "https://raw.githubusercontent.com/mledoze/countries/master/dist/countries.json";
const FALLBACK_POPULATION_URL =
  "https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&per_page=20000&date=2023";

// DOM references
const gridEl = document.getElementById("countriesGrid");
const loadingEl = document.getElementById("loadingState");
const errorEl = document.getElementById("errorState");
const errorMessageEl = document.getElementById("errorMessage");
const emptyEl = document.getElementById("emptyState");
const retryButton = document.getElementById("retryButton");
const searchInput = document.getElementById("searchInput");
const regionSelect = document.getElementById("regionSelect");
const resultCountEl = document.getElementById("resultCount");

// All countries fetched from the API (kept in memory for fast filtering)
let allCountries = [];

/** Show exactly one of: loading / error / empty / grid */
function showState(state) {
  loadingEl.classList.toggle("hidden", state !== "loading");
  errorEl.classList.toggle("hidden", state !== "error");
  emptyEl.classList.toggle("hidden", state !== "empty");
  gridEl.classList.toggle("hidden", state !== "grid");
}

/** Format a population number with Indian/international digit grouping */
function formatPopulation(population) {
  if (typeof population !== "number") return "N/A";
  return population.toLocaleString("en-IN");
}

/** Build one country card element */
function createCountryCard(country) {
  const name = country.name?.common || "Unknown";
  const capital =
    Array.isArray(country.capital) && country.capital.length > 0
      ? country.capital.join(", ")
      : "N/A";
  const region = country.region || "N/A";
  const population = formatPopulation(country.population);
  const flagUrl = country.flags?.png || country.flags?.svg || "";
  const flagAlt = country.flags?.alt || `Flag of ${name}`;

  const card = document.createElement("article");
  card.className = "card";

  const flag = document.createElement("img");
  flag.className = "card-flag";
  flag.src = flagUrl;
  flag.alt = flagAlt;
  flag.loading = "lazy";

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h2");
  title.textContent = name;

  const capitalLine = document.createElement("p");
  capitalLine.innerHTML = "<strong>Capital:</strong> ";
  capitalLine.append(document.createTextNode(capital));

  const regionLine = document.createElement("p");
  regionLine.innerHTML = "<strong>Region:</strong> ";
  regionLine.append(document.createTextNode(region));

  const populationLine = document.createElement("p");
  populationLine.innerHTML = "<strong>Population:</strong> ";
  populationLine.append(document.createTextNode(population));

  body.append(title, capitalLine, regionLine, populationLine);
  card.append(flag, body);
  return card;
}

/** Render a list of countries into the grid */
function renderCountries(countries) {
  gridEl.replaceChildren();

  if (countries.length === 0) {
    resultCountEl.textContent = "0 countries found";
    showState("empty");
    return;
  }

  const fragment = document.createDocumentFragment();
  countries.forEach((country) => fragment.appendChild(createCountryCard(country)));
  gridEl.appendChild(fragment);

  resultCountEl.textContent =
    countries.length === 1
      ? "1 country found"
      : `${countries.length} countries found`;
  showState("grid");
}

/** Apply the current search text + region filter */
function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const region = regionSelect.value;

  const filtered = allCountries.filter((country) => {
    const matchesName = (country.name?.common || "")
      .toLowerCase()
      .includes(query);
    const matchesRegion = region === "" || country.region === region;
    return matchesName && matchesRegion;
  });

  renderCountries(filtered);
}

/**
 * Fallback loader: builds the same country objects from free key-less
 * sources when the REST Countries API cannot be used.
 */
async function fetchCountriesFallback() {
  const [countriesRes, populationRes] = await Promise.all([
    fetch(FALLBACK_COUNTRIES_URL),
    fetch(FALLBACK_POPULATION_URL),
  ]);

  if (!countriesRes.ok) {
    throw new Error(`Fallback countries request failed: ${countriesRes.status}`);
  }

  const rawCountries = await countriesRes.json();

  // Build a lookup of population by ISO3 code (World Bank data is best-effort)
  const populationByCode = {};
  if (populationRes.ok) {
    const populationData = await populationRes.json();
    const rows = Array.isArray(populationData) ? populationData[1] : null;
    if (Array.isArray(rows)) {
      rows.forEach((row) => {
        if (row.countryiso3code && typeof row.value === "number") {
          populationByCode[row.countryiso3code] = row.value;
        }
      });
    }
  }

  return rawCountries
    .filter((c) => c.name?.common && c.cca3)
    .map((c) => ({
      name: { common: c.name.common },
      capital: Array.isArray(c.capital) ? c.capital : [],
      region: c.region || "N/A",
      population: populationByCode[c.cca3] ?? null,
      flags: {
        png: c.cca2 ? `https://flagcdn.com/w320/${c.cca2.toLowerCase()}.png` : "",
        alt: `Flag of ${c.name.common}`,
      },
      cca3: c.cca3,
    }));
}

/** Fetch all countries from the REST Countries API (with fallback) */
async function fetchCountries() {
  showState("loading");
  resultCountEl.textContent = "";

  try {
    let data = null;

    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const json = await response.json();
      // The deprecated v3.1 API returns an error object instead of an array
      if (!Array.isArray(json)) {
        throw new Error("REST Countries v3.1 is deprecated; using fallback");
      }
      data = json;
    } catch (primaryError) {
      console.warn("Primary API unavailable, using fallback sources:", primaryError);
      data = await fetchCountriesFallback();
    }

    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("No country data received");
    }

    // Sort alphabetically by common name for a tidy initial view
    allCountries = data.sort((a, b) =>
      (a.name?.common || "").localeCompare(b.name?.common || "")
    );

    applyFilters();
  } catch (error) {
    console.error("Failed to load countries:", error);
    errorMessageEl.textContent =
      "We could not load the country data. Please check your internet connection and try again.";
    showState("error");
  }
}

// Events
searchInput.addEventListener("input", applyFilters);
regionSelect.addEventListener("change", applyFilters);
retryButton.addEventListener("click", fetchCountries);

// Initial load
fetchCountries();
