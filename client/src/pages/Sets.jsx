import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../state/auth.jsx";

export default function Sets() {
  const { api } = useAuth();
  const [sets, setSets] = useState([]);
  const [form, setForm] = useState({ name: "" });
  const [error, setError] = useState("");

  function load() {
    api("/api/sets").then((d) => setSets(d.sets)).catch(() => setSets([]));
  }

  useEffect(() => {
    load();
  }, []);

  async function create(e) {
    e.preventDefault();
    setError("");
    try {
      const s = await api("/api/sets", { method: "POST", body: JSON.stringify(form) });
      setForm({ name: "" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!confirm("Delete this set?")) return;
    await api(`/api/sets/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div style={{ padding: 24, maxWidth: 800 }}>
      <h2>Sets</h2>
      {error && <div style={{ color: "crimson", marginBottom: 12 }}>{error}</div>}

      <form onSubmit={create} style={{ display: "flex", gap: 10, marginBottom: 18 }}>
        <input placeholder="Set name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} style={{ flex: 1 }} />
        <button type="submit">Add</button>
      </form>

      {sets.map((s) => (
        <div key={s.id} style={{ padding: 12, border: "1px solid #eee", marginBottom: 10, display: "flex", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div style={{ fontWeight: 600 }}>{s.name}</div>
            <Link to={`/sets/${s.id}`}>Open</Link>
          </div>
          <button onClick={() => remove(s.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
