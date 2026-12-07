import { useEffect, useState } from "react";
import { adminApi, type FeedbackItem } from "../api";

export default function Feedback() {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const refresh = async () => { setLoading(true); setError(""); try { setItems((await adminApi.feedback(filter || undefined)).items); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load feedback"); } finally { setLoading(false); } };
  useEffect(() => { void refresh(); }, [filter]);
  const update = async (item: FeedbackItem, status: FeedbackItem["status"]) => {
    const resolution = status === "resolved" ? window.prompt("Resolution note (optional)", item.resolution ?? "") : item.resolution;
    if (resolution === null) return;
    try { await adminApi.updateFeedback(item.feedbackId, { status, resolution }); await refresh(); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update feedback"); }
  };
  return <><header className="page-header"><div><p className="eyebrow">PLAYER INPUT</p><h1>Feedback</h1><p>Submissions are linked by stable installation and profile IDs.</p></div><button className="button" onClick={() => void refresh()}>Refresh</button></header>
    <section className="panel"><label>Status <select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">All</option><option value="new">New</option><option value="in_review">In review</option><option value="resolved">Resolved</option></select></label>{error && <p role="alert">{error}</p>}{loading && <p>Loading…</p>}
      <div className="config-history">{items.map((item) => <article key={item.feedbackId}><strong>{item.category} · {item.rating ? `${item.rating}/5` : "No rating"} · {item.status}</strong><span>{item.description}</span><small>Installation {item.installationId} · Profile {item.localProfileId ?? "none"} · Guest {item.guestId ?? "none"} · Game {item.gameId ?? "none"} · {item.platform} {item.appVersion} · {new Date(item.submittedAt).toLocaleString()}</small>{item.resolution && <p>Resolution: {item.resolution}</p>}<div><button onClick={() => void update(item, "new")}>New</button> <button onClick={() => void update(item, "in_review")}>In review</button> <button onClick={() => void update(item, "resolved")}>Resolve</button></div></article>)}</div>{!loading && !items.length && <p>No feedback found.</p>}</section></>;
}
