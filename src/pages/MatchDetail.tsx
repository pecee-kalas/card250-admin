import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { adminApi } from "../api";
import type { MatchDetail as MatchDetailData, MatchNotFound } from "../api";
import ResourceState from "../components/ResourceState";
import StatCard from "../components/StatCard";
import { useApiResource } from "../hooks/useApiResource";

export default function MatchDetail() {
  const { id } = useParams();
  const state = useApiResource(
    (signal) => id
      ? adminApi.match(id, { signal })
      : Promise.reject(new Error("Match ID is missing from this URL.")),
    [id],
  );

  return (
    <>
      <header className="page-header">
        <div>
          <Link className="back-link" to="/matches"><ArrowLeft size={15} /> Matches</Link>
          <p className="eyebrow">GAMING · MATCH DETAIL</p>
          <h1>Match record</h1>
        </div>
      </header>

      <ResourceState state={state}>
        {(response) => <MatchDetails response={response} />}
      </ResourceState>
    </>
  );
}

function MatchDetails({
  response,
}: {
  response: MatchDetailData | MatchNotFound;
}) {
  if ("error" in response) {
    return (
      <div className="resource-error" role="alert">
        {response.error}
      </div>
    );
  }
  const { match, participants, events } = response;

  return (
    <>
      <section className="match-identity panel">
        <div>
          <span className="eyebrow">MATCH ID</span>
          <strong>{match.matchId}</strong>
          <span className="secondary-cell">Game {match.gameId}</span>
        </div>
        <div className="match-recorded">
          <span className="eyebrow">RECORDED</span>
          <strong>{formatDate(match.createdAt)}</strong>
        </div>
      </section>

      <section className="stats-grid match-stats">
        <StatCard title="Players" value={match.playerCount} description={match.mode} icon={<span className="metric-letter">P</span>} />
        <StatCard title="Winning bid" value={match.winningBid} description={`Bidder value ${match.bidder}`} icon={<span className="metric-letter">B</span>} />
        <StatCard title="Trump" value={match.trumpSuit ?? "Not reported"} description="Suit selected for this match" icon={<span className="metric-letter">T</span>} />
        <StatCard title="Player score" value={`${match.playerPoints}–${match.opponentPoints}`} description="Personal / opponent points" icon={<span className="metric-letter">S</span>} />
      </section>

      <section className="detail-section">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">PARTICIPANTS</p>
            <h2>Player results</h2>
          </div>
          <span className="availability-pill">{participants.length} records</span>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr><th>Seat</th><th>Player</th><th>Type</th><th>Role</th><th>Personal points</th><th>Tricks</th><th>Result</th></tr>
            </thead>
            <tbody>
              {participants.map((participant) => (
                <tr key={participant.participantId}>
                  <td>{participant.seat}</td>
                  <td>{participant.displayName}</td>
                  <td>{participant.playerType}</td>
                  <td>{participant.role}</td>
                  <td>{participant.points}</td>
                  <td>{participant.tricksWon}</td>
                  <td>{participant.result}</td>
                </tr>
              ))}
              {participants.length === 0 && <tr><td colSpan={7} className="table-empty">No participant records returned.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="table-caption">
          Personal captured points are shown per participant. Team contract points and completion time are not returned by the current detail endpoint.
        </p>
      </section>

      <section className="detail-section">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">RECORDED EVENTS</p>
            <h2>Event timeline</h2>
          </div>
          <span className="availability-pill">{events.length} events</span>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Sequence</th><th>Time</th><th>Event type</th><th>Actor seat</th></tr></thead>
            <tbody>
              {events.map((event) => (
                <tr key={`${event.sequence}-${event.type}`}>
                  <td>{event.sequence}</td>
                  <td>{formatDate(event.occurredAt)}</td>
                  <td>{event.type}</td>
                  <td>{event.actorSeat ?? "—"}</td>
                </tr>
              ))}
              {events.length === 0 && <tr><td colSpan={4} className="table-empty">No event timeline entries were returned.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="table-caption">
          Raw event payloads and private snapshots are not provided by the API and are not displayed here.
        </p>
      </section>
    </>
  );
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}
