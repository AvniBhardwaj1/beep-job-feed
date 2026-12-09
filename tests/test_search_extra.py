from jobfeed.feed import search


def test_search_normalizes_city_and_does_not_mutate_input():
    jobs = [{"title": "Data Analyst", "company": "Acme", "city": " Pune ", "experience": "0-2 yrs"}]
    assert search(jobs, city="pune") == [{**jobs[0], "city": "Pune"}]
    assert jobs[0]["city"] == " Pune "


def test_search_uses_the_fresher_definition_and_role_substrings():
    jobs = [
        {"title": "Data Analyst", "city": "Pune", "experience": "1-3 years"},
        {"title": "Data Engineer", "city": "Pune", "experience": "2+ years"},
    ]
    assert [job["title"] for job in search(jobs, role_contains="ANALYST")] == ["Data Analyst"]


def test_search_can_include_non_fresher_posts():
    jobs = [{"title": "Data Engineer", "city": "Pune", "experience": "2+ years"}]
    assert search(jobs, fresher_only=False) == jobs
