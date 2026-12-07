import { useMemo, useState } from "react";
import { Search, Smartphone } from "lucide-react";
import { adminApi } from "../api";
import ResourceState from "../components/ResourceState";
import { useApiResource } from "../hooks/useApiResource";

export default function Installations() {
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState("all");
  const state = useApiResource(
    (signal) => adminApi.installations(500, { signal }),
    [],
  );
  const platforms = useMemo(
    () => state.status === "success"
      ? [...new Set(state.data.map((item) => item.platform))].sort()
      : [],
    [state],
  );

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">USERS</p>
          <h1>Installations</h1>
          <p>Application installations known to the synchronization service.</p>
        </div>
        <span className="availability-pill"><Smartphone size={14} /> Latest 500 maximum</span>
      </header>

      <section className="filter-toolbar">
        <label className="search-control">
          <Search size={16} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search installation ID or version"
            aria-label="Search installations"
          />
        </label>
        <label className="compact-select">
          <span>Platform</span>
          <select value={platform} onChange={(event) => setPlatform(event.target.value)}>
            <option value="all">All platforms</option>
            {platforms.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </section>
      <p className="table-caption">
        The API returns the latest installations without a total count or offset. Activity and sync failure state are not available per installation.
      </p>

      <ResourceState state={state} empty={(rows) => rows.length === 0}>
        {(rows) => {
          const visible = rows.filter((row) => {
            const needle = search.trim().toLowerCase();
            return (platform === "all" || row.platform === platform)
              && (!needle || `${row.installationId} ${row.appVersion} ${row.buildNumber ?? ""}`.toLowerCase().includes(needle));
          });
          return (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Installation</th>
                    <th>Platform</th>
                    <th>Application</th>
                    <th>First seen</th>
                    <th>Last seen</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((row) => (
                    <tr key={row.installationId}>
                      <td><code title={row.installationId}>{shortId(row.installationId)}</code></td>
                      <td><span className="status-tag tag-neutral">{row.platform}</span></td>
                      <td>{row.appVersion}<span className="secondary-inline"> · build {row.buildNumber ?? "—"}</span></td>
                      <td>{formatDate(row.createdAt)}</td>
                      <td>{formatDate(row.lastSeenAt)}</td>
                    </tr>
                  ))}
                  {visible.length === 0 && (
                    <tr><td className="table-empty" colSpan={5}>No installations match this filter.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          );
        }}
      </ResourceState>
    </>
  );
}

function shortId(value: string): string {
  return value.length > 18 ? `${value.slice(0, 8)}…${value.slice(-7)}` : value;
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}
