import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../state/auth.jsx";

export default function SetDetail() {
  const { id } = useParams();
  const setId = Number(id);
  const { api } = useAuth();
  const nav = useNavigate();

  const [setObj, setSetObj] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [trackId, setTrackId] = useState("");
  const [error, setError] = useState("");

  function load() {
    api(`/api/sets/${setId}`).then((d) => setSetObj(d)).catch(() => setSetObj(null));
    api(`/api/tracks?per_page=100`).then((d) => setTracks(d.tracks)).catch(() => setTracks([]));
  }

  useEffect(() => {
    load();
  }, [setId]);

  const items = useMemo(() => setObj?.items || [], [setObj]);

  async function addItem(e) {
    e.preventDefault();
    setError("");
    if (!trackId) return;
    try {
      await api(`/api/sets/${setId}/items`, { method: "POST", body: JSON.stringify({ track_id: Number(trackId) }) });
      setTrackId("");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeSet() {
    if (!confirm("Delete this set?")) return;
    await api(`/api/sets/${setId}`, { method: "DELETE" });
    nav("/sets");
  }

  async function removeItem(itemId) {
    await api(`/api/sets/${setId}/items/${itemId}`, { method: "DELETE" });
    load();
  }

  async function move(itemId, dir) {
    const idx = items.findIndex((i) => i.id === itemId);
    if (idx < 0) return;
    const next = [...items];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= next.length) return;
    const temp = next[idx];
    next[idx] = next[swapIdx];
    next[swapIdx] = temp;
    const order = next.map((i) => i.id);
    await api(`/api/sets/${setId}/items/reorder`, { method: "PUT", body: JSON.stringify({ order }) });
    load();
  }

  if (!setObj) {
    return (
      <div style={{ padding: 24 }}>
        <div style={{ marginBottom: 12 }}>Set not found.</div>
        <Link to="/sets">Back</Link>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 900 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>{setObj.name}</h2>
        <button onClick={removeSet}>Delete set</button>
      </div>

      {error && <div style={{ color: "crimson", marginTop: 12 }}>{error}</div>}

      <form onSubmit={addItem} style={{ display: "flex", gap: 10, marginTop: 18 }}>
        <select value={trackId} onChange={(e) => setTrackId(e.target.value)} style={{ flex: 1 }}>
          <option value="">Add a track...</option>
          {tracks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title} - {t.artist}
            </option>
          ))}
        </select>
        <button type="submit">Add</button>
      </form>

      <h3 style={{ marginTop: 22 }}>Set Order</h3>

      {items.length === 0 && <div style={{ opacity: 0.8 }}>No tracks added yet.</div>}

      {items.map((i, idx) => (
        <div key={i.id} style={{ padding: 12, border: "1px solid #eee", marginBottom: 10, display: "grid", gridTemplateColumns: "1fr auto auto auto", gap: 10, alignItems: "center" }}>
          <div>
            <div style={{ fontWeight: 600 }}>{i.track?.title || "Track"}</div>
            <div style={{ opacity: 0.8 }}>{i.track?.artist || ""} {i.track?.energy ? `• ${i.track.energy}` : ""}</div>
          </div>
          <button disabled={idx === 0} onClick={() => move(i.id, -1)}>Up</button>
          <button disabled={idx === items.length - 1} onClick={() => move(i.id, 1)}>Down</button>
          <button onClick={() => removeItem(i.id)}>Remove</button>
        </div>
      ))}
    </div>
  );
}
