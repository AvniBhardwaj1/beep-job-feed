# Beep fresher job feed

`jobfeed/feed.py` cleans the fictional jobs data and exposes `fresher_feed` and `search`.

Run locally:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install pytest
.venv/bin/python -m pytest -q
.venv/bin/python scripts/export_jobs.py
python3 -m http.server 8000 --directory web
```

Open `http://localhost:8000`. The page reads the generated `web/jobs.json`.
