import { useState } from "react";
import {
  Activity,
  Database,
  Gamepad2,
  Smartphone,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { adminApi } from "../api";
import type { Overview as OverviewData } from "../api";
import ResourceState from "../components/ResourceState";
import StatCard from "../components/StatCard";
import { useApiResource } from "../hooks/useApiResource";

export default function Overview() {
  const [activityWindow, setActivityWindow] = useState<"24h" | "7d">("24h");
  const state = useApiResource(
    (signal) => adminApi.overview({ signal }),
    [],
  );

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">CARD250 · OPERATIONS</p>
          <h1>Executive overview</h1>
          <p>Stored activity reported to the backend.</p>
        </div>
        <label className="select-control">
          <span>Activity window</span>
          <select
            value={activityWindow}
            onChange={(event) =>
              setActivityWindow(event.target.value as "24h" | "7d")
            }
          >
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
          </select>
        </label>
      </header>

      <ResourceState state={state}>
        {(data) => <OverviewMetrics data={data} activityWindow={activityWindow} />}
      </ResourceState>
    </>
  );
}

function OverviewMetrics({
  data,
  activityWindow,
}: {
  data: OverviewData;
  activityWindow: "24h" | "7d";
}) {
  const activeMatches = activityWindow === "24h" ? data.matches24h : data.matches7d;

  return (
    <>
      <div className="metric-context">
        <span className="live-dot" />
        Latest backend snapshot
        <span className="context-divider" />
        Online player presence is not reported
      </div>
      <section className="stats-grid">
        <StatCard
          title="Profiles recorded"
          value={data.profiles}
          description="Profiles received by sync"
          icon={<Users size={18} />}
        />
        <StatCard
          title="Device installations"
          value={data.installations}
          description="Registered app installations"
          icon={<Smartphone size={18} />}
        />
        <StatCard
          title="Matches stored"
          value={data.matches}
          description="All-time match records"
          icon={<Gamepad2 size={18} />}
        />
        <StatCard
          title={`Matches · ${activityWindow === "24h" ? "24 hours" : "7 days"}`}
          value={activeMatches}
          description="Based on match record creation time"
          icon={<Activity size={18} />}
        />
        <StatCard
          title="Game events"
          value={data.events}
          description="Stored event timeline entries"
          icon={<Database size={18} />}
        />
        <StatCard
          title="Processed deliveries"
          value={data.processedSyncRecords}
          description="Successfully processed outbox records"
          icon={<Database size={18} />}
        />
      </section>

      <section className="overview-lower-grid">
        <article className="panel coverage-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">DATA COVERAGE</p>
              <h2>What this snapshot represents</h2>
            </div>
            <span className="availability-pill">Backend reported</span>
          </div>
          <div className="coverage-list">
            <div>
              <span>Profiles vs. installations</span>
              <p>Separate counts; an installation is not necessarily a unique player.</p>
            </div>
            <div>
              <span>Offline gameplay</span>
              <p>Appears only after the client synchronizes its records.</p>
            </div>
            <div>
              <span>Live activity & trends</span>
              <p>Not included in current API responses; no estimates are shown.</p>
            </div>
          </div>
        </article>
        <article className="panel quick-links-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">OPERATIONS</p>
              <h2>Review current records</h2>
            </div>
          </div>
          <Link to="/matches" className="quick-link">
            <span><Gamepad2 size={17} /> Match records</span>
            <strong>{data.matches.toLocaleString()}</strong>
          </Link>
          <Link to="/sync" className="quick-link">
            <span><Database size={17} /> Recent sync outcomes</span>
            <span className="arrow-mark">View <b>→</b></span>
          </Link>
          <Link to="/system" className="quick-link">
            <span><Activity size={17} /> System reachability</span>
            <span className="arrow-mark">View <b>→</b></span>
          </Link>
        </article>
      </section>
    </>
  );
}
