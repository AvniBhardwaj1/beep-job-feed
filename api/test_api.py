from api.app import create_app


def client():
    return create_app().test_client()


def test_normal_query_uses_search_results():
    response = client().get("/jobs?city=Pune&q=analyst")
    data = response.get_json()
    assert response.status_code == 200
    assert data["count"] == len(data["jobs"])
    assert data["count"] > 0
    assert all(job["city"] == "Pune" and "analyst" in job["title"].lower() for job in data["jobs"])


def test_city_is_trimmed_and_case_insensitive():
    response = client().get("/jobs?city=%20pUnE%20")
    assert response.status_code == 200
    assert all(job["city"] == "Pune" for job in response.get_json()["jobs"])


def test_unknown_city_returns_no_matches():
    assert client().get("/jobs?city=Nowhere").get_json() == {"count": 0, "jobs": []}


def test_fresher_only_false_includes_more_jobs():
    fresh = client().get("/jobs?city=Pune").get_json()["count"]
    all_jobs = client().get("/jobs?city=Pune&fresher_only=false").get_json()["count"]
    assert all_jobs > fresh
