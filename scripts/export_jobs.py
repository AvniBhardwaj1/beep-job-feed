"""Export the fixed Python fresher feed for the static page."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from jobfeed.feed import fresher_feed, load  # noqa: E402


def main():
    jobs = fresher_feed(load(ROOT / "data/jobs.json"))
    jobs.sort(key=lambda job: str(job.get("posted_on") or ""), reverse=True)
    (ROOT / "web").mkdir(exist_ok=True)
    with (ROOT / "web/jobs.json").open("w") as file:
        json.dump(jobs, file, indent=2)


if __name__ == "__main__":
    main()
