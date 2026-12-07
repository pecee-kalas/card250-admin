import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { adminApi } from "../api";
import type { Match } from "../api";
import ResourceState from "../components/ResourceState";
import { useApiResource } from "../hooks/useApiResource";

const PAGE_SIZE = 50;

export default function Matches() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [playerCount, setPlayerCount] = useState("all");
  const [mode, setMode] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const navigate = useNavigate();
  const state = useApiResource(
    (signal) => adminApi.matches(
      { limit: PAGE_SIZE, offset: page * PAGE_SIZE },
      { signal },
    ),
    [page],
  );

  const filters = useMemo(() => {
    if (state.status !== "success") return { modes: [], difficulties: [] };
    return {
      modes: [...new Set(state.data.map((match) => match.mode))].sort(),
      difficulties: [...new Set(
        state.data.map((match) => match.botDifficulty).filter((value): value is string => Boolean(value)),
      )].sort(),
    };
  }, [state]);

  const filtered = state.status === "success"
    ? state.data.filter((match) => {
        const needle = search.trim().toLowerCase();
        return (
          (!needle || `${match.matchId} ${match.gameId} ${match.mode}`.toLowerCase().includes(needle))
          && (playerCount === "all" || String(match.playerCount) === playerCount)
          && (mode === "all" || match.mode === mode)
          && (difficulty === "all" || match.botDifficulty === difficulty)
        );
      })
    : [];

  function resetFilters() {
    setSearch("");
    setPlayerCount("all");
    setMode("all");
    setDifficulty("all");
  }

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">GAMING</p>
          <h1>Matches</h1>
          <p>Completed match records received by the backend.</p>
        </div>
        <span className="availability-pill">Newest first · page {page + 1}</span>
      </header>

      <section className="filter-toolbar">
        <label className="search-control">
          <Search size={16} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search match or game ID on this page"
            aria-label="Search current match page"
          />
        </label>
        <label className="compact-select">
          <span>Players</span>
          <select value={playerCount} onChange={(event) => setPlayerCount(event.target.value)}>
            <option value="all">All counts</option>
            <option value="4">4 players</option>
            <option value="6">6 players</option>
          </select>
        </label>
        <label className="compact-select">
          <span>Mode</span>
          <select value={mode} onChange={(event) => setMode(event.target.value)}>
            <option value="all">All modes</option>
            {filters.modes.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="compact-select">
          <span>Bot difficulty</span>
          <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
            <option value="all">All</option>
            {filters.difficulties.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <button className="text-button" type="button" onClick={resetFilters}>Reset</button>
      </section>
      <p className="table-caption">
        Filters apply to this server page. Match search, date, status, player and installation filtering require backend support.
      </p>

      <ResourceState state={state}>
        {(matches) => (
          <>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Match / recorded</th>
                    <th>Mode · players</th>
                    <th>Humans / bots</th>
                    <th>Difficulty</th>
                    <th>Bidder · bid</th>
                    <th>Contract</th>
                    <th>Score · result</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((match) => (
                    <MatchRow
                      key={match.matchId}
                      match={match}
                      onOpen={() => navigate(`/matches/${encodeURIComponent(match.matchId)}`)}
                    />
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={8} className="table-empty">
                        {matches.length === 0
                          ? "No match records have been synchronized."
                          : "No matches on this page match the current filters."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <span>
                {matches.length ? `Showing ${page * PAGE_SIZE + 1}–${page * PAGE_SIZE + matches.length}` : "No records"}
                {matches.length === PAGE_SIZE && " · more may be available"}
              </span>
              <div>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={page === 0}
                  onClick={() => setPage((value) => Math.max(0, value - 1))}
                >
                  <ChevronLeft size={15} /> Previous
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={matches.length < PAGE_SIZE}
                  onClick={() => setPage((value) => value + 1)}
                >
                  Next <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </ResourceState>
    </>
  );
}

function MatchRow({ match, onOpen }: { match: Match; onOpen: () => void }) {
  return (
    <tr className="clickable-row" onClick={onOpen} onKeyDown={(event) => {
      if (event.key === "Enter" || event.key === " ") onOpen();
    }} tabIndex={0}>
      <td>
        <strong className="primary-cell">{match.matchId}</strong>
        <span className="secondary-cell">{new Date(match.createdAt).toLocaleString()}</span>
      </td>
      <td>{match.mode} <span className="secondary-inline">· {match.playerCount}</span></td>
      <td>{match.humanCount} / {match.botCount}</td>
      <td>{match.botDifficulty ?? "—"}</td>
      <td>{match.bidder} · {match.winningBid}</td>
      <td>
        <span className={`status-tag ${match.contractSucceeded ? "tag-success" : match.contractSucceeded === false ? "tag-danger" : "tag-neutral"}`}>
          {match.contractSucceeded === undefined || match.contractSucceeded === null
            ? "Not reported"
            : match.contractSucceeded ? "Made" : "Set"}
        </span>
      </td>
      <td>{match.playerPoints}–{match.opponentPoints} <span className="secondary-inline">{match.result}</span></td>
      <td>{formatDuration(match.durationSeconds)}</td>
    </tr>
  );
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return minutes ? `${minutes}m ${remainder}s` : `${remainder}s`;
}
