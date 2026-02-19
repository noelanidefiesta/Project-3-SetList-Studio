import React, { useEffect, useState } from "react";
import { useAuth } from "../state/auth.jsx";

export default function Gigs() {
  const { api } = useAuth();
  const [gigs, setGigs] = useState([]);
  const [form, setForm] = useState({ title: "", venue: "", gig_date: "" });
  const [error, setError] = useState("");

  function load() {
    api("/api/gigs").then((d) => setGigs(d.gigs)).catch(() => setGigs([]));
  }

  useEffect(() => {
    load();
  }, []);

  async function create(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/api/gigs", { method: "POST", body: JSON.stringify(form) });
      setForm({ title: "", venue: "", gig_date: "" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!confirm("Delete this gig?")) return;
    await api(`/api/gigs/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div style={{ padding: 24, maxWidth: 800 }}>
      <h2>Gigs</h2>
      {error && <div style={{ color: "crimson", marginBottom: 12 }}>{error}</div>}
      <form onSubmit={create} style={{ display: "grid", gap: 10, gridTemplateColumns: "2fr 2fr 1fr auto", marginBottom: 18 }}>
        <input placeholder="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
        <input placeholder="Venue" value={form.venue} onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))} />
        <input placeholder="YYYY-MM-DD" value={form.gig_date} onChange={(e) => setForm((f) => ({ ...f, gig_date: e.target.value }))} />
        <button type="submit">Add</button>
      </form>

      {gigs.map((g) => (
        <div key={g.id} style={{ padding: 12, border: "1px solid #eee", marginBottom: 10, display: "flex", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div style={{ fontWeight: 600 }}>{g.title}</div>
            <div style={{ opacity: 0.8 }}>{g.venue || "No venue"} {g.gig_date ? `• ${g.gig_date}` : ""}</div>
          </div>
          <button onClick={() => remove(g.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
