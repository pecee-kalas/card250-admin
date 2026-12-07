import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Search } from "lucide-react";
import { adminApi, type SyncRecord } from "../api";
import ResourceState from "../components/ResourceState";
import { useApiResource } from "../hooks/useApiResource";

const STATUS_LABELS: Record<string, string> = {
  synced: "Synchronized",
  retryable_failure: "Retryable failure",
  permanent_conflict: "Permanent conflict",
  reconciled_logical_duplicate: "Reconciled duplicate",
  reconciled_sequence_conflict: "Reconciled sequence conflict",
};

export default function Sync() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [entityFilter, setEntityFilter] = useState("all");
  const state = useApiResource(
    (signal) => adminApi.sync(500, { signal }),
    [],
  );
  const filters = useMemo(() => {
    if (state.status !== "success") return { statuses: [], entities: [] };
    return {
      statuses: [...new Set(state.data.map((record) => record.status))].sort(),
      entities: [...new Set(state.data.map((record) => record.entityType))].sort(),
    };
  }, [state]);

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">DATA INTEGRITY</p>
          <h1>Synchronization</h1>
          <p>Recent server-recorded delivery outcomes, including permanent conflicts and reconciliations.</p>
        </div>
        <span className="availability-pill">Latest 500 outcomes</span>
      </header>

      <ResourceState state={state}>
        {(rows) => <SyncRecords
          rows={rows}
          search={search}
          statusFilter={statusFilter}
          entityFilter={entityFilter}
          statuses={filters.statuses}
          entities={filters.entities}
          onSearch={setSearch}
          onStatus={setStatusFilter}
          onEntity={setEntityFilter}
        />}
      </ResourceState>
    </>
  );
}

function SyncRecords({
  rows,
  search,
  statusFilter,
  entityFilter,
  statuses,
  entities,
  onSearch,
  onStatus,
  onEntity,
}: {
  rows: SyncRecord[];
  search: string;
  statusFilter: string;
  entityFilter: string;
  statuses: string[];
  entities: string[];
  onSearch: (value: string) => void;
  onStatus: (value: string) => void;
  onEntity: (value: string) => void;
}) {
  const filtered = rows.filter((row) => {
    const needle = search.trim().toLowerCase();
    const text = [
      row.outboxId,
      row.entityId,
      row.entityType,
      row.reason ?? "",
      row.canonicalEventId ?? "",
      row.conflictingEventId ?? "",
    ].join(" ").toLowerCase();
    return (!needle || text.includes(needle))
      && (statusFilter === "all" || row.status === statusFilter)
      && (entityFilter === "all" || row.entityType === entityFilter);
  });
  const successful = rows.filter((row) => row.status === "synced").length;
  const failures = rows.filter((row) => row.status === "retryable_failure" || row.status === "permanent_conflict").length;
  const reconciled = rows.filter((row) => row.status.startsWith("reconciled_")).length;
  const other = rows.length - successful - failures - reconciled;

  return (
    <>
      <section className="sync-summary">
        <div className="sync-summary-item">
          <span className="sync-summary-icon"><CheckCircle2 size={17} /></span>
          <div><strong>{successful}</strong><span>Successful in sample</span></div>
        </div>
        <div className="sync-summary-item">
          <span className="sync-summary-icon warning"><AlertTriangle size={17} /></span>
          <div><strong>{failures}</strong><span>Recorded failures</span></div>
        </div>
        <div className="sync-summary-item">
          <span className="sync-summary-icon"><CheckCircle2 size={17} /></span>
          <div><strong>{reconciled}</strong><span>Audited reconciliations</span></div>
        </div>
        <div className="sync-summary-item">
          <span className="sync-summary-icon"><AlertTriangle size={17} /></span>
          <div><strong>{other}</strong><span>Other / unknown outcome</span></div>
        </div>
        <p>Counts describe these latest records only—not batch success rate or all-time attempts.</p>
      </section>

      <section className="filter-toolbar">
        <label className="search-control">
          <Search size={16} />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search IDs or sanitized reason"
            aria-label="Search synchronization records"
          />
        </label>
        <label className="compact-select">
          <span>Outcome</span>
          <select value={statusFilter} onChange={(event) => onStatus(event.target.value)}>
            <option value="all">All outcomes</option>
            {statuses.map((status) => <option value={status} key={status}>{statusLabel(status)}</option>)}
          </select>
        </label>
        <label className="compact-select">
          <span>Entity</span>
          <select value={entityFilter} onChange={(event) => onEntity(event.target.value)}>
            <option value="all">All entities</option>
            {entities.map((entity) => <option value={entity} key={entity}>{entity}</option>)}
          </select>
        </label>
      </section>
      <p className="table-caption">
        The current API omits installation ID, platform, operation, attempt count, exception, SQLSTATE and constraint name. No records are altered or acknowledged here.
      </p>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Updated</th>
              <th>Outcome</th>
              <th>Entity</th>
              <th>Entity ID</th>
              <th>Outbox ID</th>
              <th>Reconciliation references</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => <SyncRow key={row.outboxId} row={row} />)}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="table-empty">
                  {rows.length ? "No outcomes match these filters." : "No synchronization outcomes have been recorded."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function SyncRow({ row }: { row: SyncRecord }) {
  const isFailure = row.status === "retryable_failure" || row.status === "permanent_conflict";
  return (
    <tr>
      <td>{formatDate(row.processedAt)}</td>
      <td>
        <span className={`status-tag ${isFailure ? "tag-danger" : row.status === "synced" ? "tag-success" : "tag-neutral"}`}>
          {statusLabel(row.status)}
        </span>
        {row.reason && <span className="secondary-cell">{row.reason}</span>}
      </td>
      <td>{row.entityType}</td>
      <td><code>{row.entityId}</code></td>
      <td><code>{row.outboxId}</code></td>
      <td className="reconciliation-cell">
        {row.canonicalEventId && <span>Canonical <code>{row.canonicalEventId}</code></span>}
        {row.conflictingEventId && <span>Sequence occupant <code>{row.conflictingEventId}</code></span>}
        {!row.canonicalEventId && !row.conflictingEventId && "—"}
      </td>
    </tr>
  );
}

function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status.replaceAll("_", " ");
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}
