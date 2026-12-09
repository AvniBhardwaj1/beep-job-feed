What broke
`normalize_city` missed uppercase aliases, `min_years` read the last range number, and `dedupe` compared raw city and title text.
What I changed
I fixed those shared functions, added `search`, export `web/jobs.json`, and added the Beep light/dark toggle.
Backend
I added `api/app.py`; `/jobs` calls `search` and `/health` returns a small status JSON.
What I threw away
I did not keep a second set of filter rules in JavaScript; the page uses the Python export.
I could not push or deploy: the GitHub CLI token is invalid and this machine could not reach api.github.com.
