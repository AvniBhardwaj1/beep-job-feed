What broke
`normalize_city` missed uppercase aliases, `min_years` read the last range number, and `dedupe` compared raw city and title text.
What I changed
I fixed those shared functions in `jobfeed/feed.py`, added `search`, and export `web/jobs.json` with `scripts/export_jobs.py`.
What I threw away
I did not keep a second set of filter rules in JavaScript; the page uses the Python export.
I could not deploy or push because that needs the owner's hosting and GitHub account.
