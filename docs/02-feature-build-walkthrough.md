# How we built the job feed page and API

## Contents

1. [What we set out to build](#what-we-set-out-to-build)
2. [Big picture](#big-picture)
3. [File map](#file-map)
4. [Search and export](#search-and-export)
5. [API](#api)
6. [Frontend](#frontend)
7. [Local commands](#local-commands)
8. [Live-call change map](#live-call-change-map)
9. [Limits and honesty](#limits-and-honesty)

## What we set out to build

The frontend is our primary track: a mobile-first fresher feed that works from a static JSON file. We also added a small Flask API as an extra backend track because it reuses the same `search()` function and does not put the page at risk. We did not deploy either one because we do not have the owner's hosting or GitHub account.

## Big picture

```text
data/jobs.json -> jobfeed/feed.py -> scripts/export_jobs.py -> web/jobs.json -> web/
                         |
                         +-> search() -> api/app.py -> GET /jobs
```

`fresher_feed()` does the shared cleanup. `scripts/export_jobs.py` writes its result, newest first, to `web/jobs.json`. `web/app.js` only filters that already-cleaned output for browser interaction; it does not re-implement the Python fresher rules. The API separately calls `search()` so city and role behaviour stays in one Python function.

## File map

| Path | What it does | Why it exists | Status |
| --- | --- | --- | --- |
| `jobfeed/feed.py` | Normalizes, dedupes, filters, and searches jobs | Shared source of truth | Changed |
| `tests/test_search_extra.py` | Tests search behaviour | Covers new public helper | Added |
| `scripts/export_jobs.py` | Exports cleaned jobs sorted by date | Gives static web data | Added |
| `web/index.html` | Semantic page structure and controls | Static page shell | Changed |
| `web/style.css` | Beep-inspired visual system and responsive layout | Mobile and desktop presentation | Changed |
| `web/app.js` | Loads, filters, sorts, saves, and renders jobs | Keeps browser logic small | Changed |
| `web/jobs.json` | Generated fresher feed | Page data source | Added/generated |
| `api/app.py` | Flask routes | Extra API track | Added |
| `api/test_api.py` | API route tests | Proves route behaviour | Added |
| `requirements.txt` | Flask pin | Repeatable local API install | Added |
| `README.md`, `NOTES.md`, `PROMPTS.md` | Handoff material | Explain and record work | Changed/added |

## Search and export

`search(jobs, city=None, role_contains=None, fresher_only=True)` is at `jobfeed/feed.py:41`. A missing or blank city does not filter. A padded or lowercase city is normalized. A blank role is ignored. `fresher_only=False` copies all input jobs instead of using `fresher_feed()`. It returns a new list so callers do not lose or reorder their original list.

`tests/test_search_extra.py` proves city normalization without mutation, title substring matching with the existing fresher definition, and the non-fresher escape hatch.

Run the export with:

```sh
.venv/bin/python scripts/export_jobs.py
```

The script loads `data/jobs.json`, calls `fresher_feed`, sorts `posted_on` descending, and writes 164 jobs. One generated record is:

```json
{"id":"J006","title":"Data Analyst","company":"Acme Labs","city":"New Delhi","experience":"0-2 yrs","posted_on":"2026-11-16","url":"https://jobs.example.com/6"}
```

## API

We chose Flask because it is the smaller fit for two routes. `GET /health` returns `{"status":"ok"}`. `GET /jobs?city=Pune&q=analyst` maps `city` and `q` to `search()` and returns `{"count": N, "jobs": [...]}`. `fresher_only=false`, `0`, `no`, and `off` include all jobs. `last_arg()` accepts repeated parameters by using the final value; blank values are ignored. The app sets GET CORS headers and returns an empty JSON result for load or input-type errors instead of a 500.

```sh
.venv/bin/flask --app api.app run
```

`api/test_api.py` covers a normal query, padded/lowercase city, no matches, and `fresher_only=false`. We ran those tests, but did not deploy: there is no platform, config file, or live URL yet.

## Frontend

`web/index.html` uses a header, labelled inputs, buttons, live count regions, a jobs section, and semantic articles created by JavaScript. Search, location, save/cart, filter, and sort controls have accessible labels and visible focus styles.

`web/style.css` uses three sampled EventBeep values: black `#000000`, white `#FFFFFF`, and link accent `#4B63DC`. Headless Chrome reported Albert Sans as a loaded EventBeep font, so we load its free Google Font version. White on the accent measured 5.1:1. The page has a one-column mobile grid, two columns from 768px, dark-mode variable swaps, 180ms motion, and a reduced-motion override.

`web/app.js` is 167 lines. `loadJobs()` fetches `jobs.json`, shows skeletons, builds city autocomplete, and starts the total count-up. `applyFilters()` does browser-only keyword, location, saved, city, and sort selection. `renderChips()`, `renderCard()`, and `renderCards()` build nodes with `textContent`, not raw HTML. `syncUrl()` uses `history.replaceState` to keep filters in the address bar. `readSaved()` and `saveJob()` wrap localStorage in `try/catch`. The input debounce waits 150ms; the first eight cards stagger by 40ms. One delegated click handler handles chip, save, clear, retry, and back-to-top actions.

## Local commands

```sh
python3 -m venv .venv
.venv/bin/python -m pip install pytest
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m pytest -q
.venv/bin/python scripts/export_jobs.py
.venv/bin/flask --app api.app run
python3 -m http.server 8000 --directory web
```

Open `http://localhost:8000` for the page and `http://127.0.0.1:5000/jobs?city=Pune&q=analyst` for the API.

## Live-call change map

| Requested change | Exact place to change |
| --- | --- |
| Add salary filter | `web/app.js` `applyFilters`, then controls in `web/index.html` |
| Add company filter | `search()` and `api/app.py`, then `applyFilters()` |
| Change accent colour | `web/style.css` `--accent` |
| Change fresher definition | `jobfeed/feed.py` `is_fresher` |
| Add Remote badge | `web/app.js` `renderCard` |
| Change animated-card count | `web/app.js` `if (index < 8)` |
| Add API parameter | `api/app.py` `jobs`, then a test in `api/test_api.py` |
| Sort by company | `web/app.js` `applyFilters` and `#sort` options |

## Limits and honesty

We tested the page with local HTTP responses and at 360, 768, and 1280px in headless Chrome. We did not test on a real phone or with a screen reader. The API has no authentication, rate limit, or deployment configuration because the task only asks for a small read-only endpoint. The data has no country or state fields, so the page provides real city/location filtering instead of fake country/state controls. With another day, we would add API deployment, a browser test for the controls, and a real data schema for country/state and salary.

**Glossary.** A debounce waits briefly before reacting to typing. CORS is the browser permission header for a request from another site. `replaceState` changes the current URL without reloading. A static export is JSON written before the page is served.
