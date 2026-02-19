def signup(client, username="Lani", email="lani@example.com", password="password1"):
    return client.post("/api/signup", json={"username": username, "email": email, "password": password})

def login(client, email="lani@example.com", password="password1"):
    return client.post("/api/login", json={"email": email, "password": password})

def logout(client):
    return client.delete("/api/logout")

def test_signup_login_logout_flow(client):
    r = client.get("/api/me")
    assert r.status_code == 401

    r = signup(client)
    assert r.status_code == 201
    data = r.get_json()
    assert data["email"] == "lani@example.com"

    r = client.get("/api/me")
    assert r.status_code == 200

    r = logout(client)
    assert r.status_code == 204

    r = client.get("/api/me")
    assert r.status_code == 401

    r = login(client)
    assert r.status_code == 200

def test_user_cannot_access_other_users_data(client):
    r = signup(client, username="User1", email="u1@example.com", password="password1")
    assert r.status_code == 201
    r = client.post("/api/gigs", json={"title": "Gig One"})
    assert r.status_code == 201
    gig_id = r.get_json()["id"]

    logout(client)

    r = signup(client, username="User2", email="u2@example.com", password="password2")
    assert r.status_code == 201

    r = client.get(f"/api/gigs/{gig_id}")
    assert r.status_code == 404

    r = client.patch(f"/api/gigs/{gig_id}", json={"title": "Hacked"})
    assert r.status_code == 404

    r = client.delete(f"/api/gigs/{gig_id}")
    assert r.status_code == 404

def test_tracks_pagination_and_search(client):
    signup(client)
    for i in range(35):
        client.post("/api/tracks", json={"title": f"Song {i}", "artist": "Noelani", "energy": "warmup" if i % 2 == 0 else "peak"})
    r = client.get("/api/tracks?page=1&per_page=20")
    assert r.status_code == 200
    data = r.get_json()
    assert data["page"] == 1
    assert data["per_page"] == 20
    assert data["total"] == 35
    assert len(data["tracks"]) == 20

    r = client.get("/api/tracks?page=2&per_page=20")
    data2 = r.get_json()
    assert len(data2["tracks"]) == 15

    r = client.get("/api/tracks?q=peak&per_page=100")
    d = r.get_json()
    assert d["total"] == 17 or d["total"] == 18

def test_sets_and_items_flow(client):
    signup(client)
    t1 = client.post("/api/tracks", json={"title": "Warmup Song", "artist": "A", "energy": "warmup"}).get_json()
    t2 = client.post("/api/tracks", json={"title": "Peak Song", "artist": "B", "energy": "peak"}).get_json()

    s = client.post("/api/sets", json={"name": "Friday Set"}).get_json()
    set_id = s["id"]

    i1 = client.post(f"/api/sets/{set_id}/items", json={"track_id": t1["id"]}).get_json()
    i2 = client.post(f"/api/sets/{set_id}/items", json={"track_id": t2["id"]}).get_json()

    r = client.get(f"/api/sets/{set_id}")
    assert r.status_code == 200
    sd = r.get_json()
    assert len(sd["items"]) == 2
    assert sd["items"][0]["position"] == 0
    assert sd["items"][1]["position"] == 1

    r = client.put(f"/api/sets/{set_id}/items/reorder", json={"order": [i2["id"], i1["id"]]})
    assert r.status_code == 200
    items = r.get_json()["items"]
    assert items[0]["id"] == i2["id"]
    assert items[0]["position"] == 0
