# Beep fresher job feed

[Bug-fix walkthrough](docs/01-bug-fix-walkthrough.md) · [Feature walkthrough](docs/02-feature-build-walkthrough.md)

The frontend is the primary track. The Flask API is a small extra track; the frontend always reads generated `web/jobs.json`, so it does not depend on the API.

Run locally:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install pytest
.venv/bin/python -m pytest -q
.venv/bin/python scripts/export_jobs.py
python3 -m http.server 8000 --directory web
```

Open `http://localhost:8000`. The page reads the generated `web/jobs.json`.

Run the API in a second terminal:

```sh
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/flask --app api.app run
```

Try `http://127.0.0.1:5000/health` or `http://127.0.0.1:5000/jobs?city=Pune&q=analyst`. Public frontend and API URLs are not available yet because deployment needs the owner's hosting account.
