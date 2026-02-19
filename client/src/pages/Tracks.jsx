import React, { useEffect, useState } from "react";
import { useAuth } from "../state/auth.jsx";

export default function Tracks() {
  const { api } = useAuth();
  const [tracks, setTracks] = useState([]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ pages: 1, total: 0, per_page: 20 });
  const [form, setForm] = useState({ title: "", artist: "", energy: "" });
  const [error, setError] = useState("");

  function load(nextPage = page, nextQ = q) {
    api(`/api/tracks?page=${nextPage}&per_page=20&q=${encodeURIComponent(nextQ)}`)
      .then((d) => {
        setTracks(d.tracks);
        setMeta({ pages: d.pages, total: d.total, per_page: d.per_page });
        setPage(d.page);
      })
      .catch(() => setTracks([]));
  }

  useEffect(() => {
    load(1, "");
  }, []);

  async function create(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/api/tracks", { method: "POST", body: JSON.stringify(form) });
      setForm({ title: "", artist: "", energy: "" });
      load(1, q);
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!confirm("Delete this track?")) return;
    await api(`/api/tracks/${id}`, { method: "DELETE" });
    load(page, q);
  }

  return (
    <div style={{ padding: 24, maxWidth: 900 }}>
      <h2>Tracks</h2>
      {error && <div style={{ color: "crimson", marginBottom: 12 }}>{error}</div>}

      <form onSubmit={create} style={{ display: "grid", gap: 10, gridTemplateColumns: "2fr 2fr 1fr auto", marginBottom: 18 }}>
        <input placeholder="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
        <input placeholder="Artist" value={form.artist} onChange={(e) => setForm((f) => ({ ...f, artist: e.target.value }))} />
        <input placeholder="Energy (warmup/peak/closer)" value={form.energy} onChange={(e) => setForm((f) => ({ ...f, energy: e.target.value }))} />
        <button type="submit">Add</button>
      </form>

      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <input placeholder="Search title/artist/energy" value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={() => load(1, q)}>Search</button>
        <button onClick={() => { setQ(""); load(1, ""); }}>Clear</button>
      </div>

      <div style={{ opacity: 0.8, marginBottom: 10 }}>
        Total: {meta.total}
      </div>

      {tracks.map((t) => (
        <div key={t.id} style={{ padding: 12, border: "1px solid #eee", marginBottom: 10, display: "flex", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div style={{ fontWeight: 600 }}>{t.title}</div>
            <div style={{ opacity: 0.8 }}>{t.artist} {t.energy ? `• ${t.energy}` : ""}</div>
          </div>
          <button onClick={() => remove(t.id)}>Delete</button>
        </div>
      ))}

      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 12 }}>
        <button disabled={page <= 1} onClick={() => load(page - 1, q)}>Prev</button>
        <div>Page {page} of {meta.pages}</div>
        <button disabled={page >= meta.pages} onClick={() => load(page + 1, q)}>Next</button>
      </div>
    </div>
  );
}
