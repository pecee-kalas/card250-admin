import { useState } from "react";
import { Activity, CheckCircle2, RefreshCw, XCircle } from "lucide-react";
import { adminApi } from "../api";
import ResourceState from "../components/ResourceState";
import { useApiResource } from "../hooks/useApiResource";

type Probe = { label: string; status: string; detail: string };

export default function SystemHealth() {
  const [refreshKey, setRefreshKey] = useState(0);
  const state = useApiResource(
    async (signal) => {
      const [api, database] = await Promise.allSettled([
        adminApi.apiHealth({ signal }),
        adminApi.databaseHealth({ signal }),
      ]);
      const probes: Probe[] = [
        api.status === "fulfilled"
          ? {
              label: "FastAPI",
              status: "healthy",
              detail: `${api.value.service} · ${api.value.status}`,
            }
          : {
              label: "FastAPI",
              status: "unavailable",
              detail: api.reason instanceof Error ? api.reason.message : "Probe failed",
            },
        database.status === "fulfilled"
          ? {
              label: "PostgreSQL connectivity",
              status: database.value.status === "ok" ? "healthy" : "degraded",
              detail: `Database probe returned ${database.value.status}`,
            }
          : {
              label: "PostgreSQL connectivity",
              status: "unavailable",
              detail: database.reason instanceof Error ? database.reason.message : "Probe failed",
            },
      ];
      return probes;
    },
    [refreshKey],
  );

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">OPERATIONS</p>
          <h1>System health</h1>
          <p>Current reachability from the dashboard to the API probes.</p>
        </div>
        <button
          className="button button-secondary"
          type="button"
          onClick={() => setRefreshKey((value) => value + 1)}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </header>

      <ResourceState state={state}>
        {(probes) => (
          <>
            <section className="health-grid">
              {probes.map((probe) => {
                const healthy = probe.status === "healthy";
                const Icon = healthy ? CheckCircle2 : XCircle;
                return (
                  <article className="health-card" key={probe.label}>
                    <div className={`health-icon ${healthy ? "is-healthy" : "is-unhealthy"}`}>
                      <Icon size={19} />
                    </div>
                    <div className="health-content">
                      <div className="health-card-heading">
                        <h2>{probe.label}</h2>
                        <span className={`health-status ${healthy ? "is-healthy" : "is-unhealthy"}`}>
                          {probe.status}
                        </span>
                      </div>
                      <p>{probe.detail}</p>
                    </div>
                  </article>
                );
              })}
            </section>
            <section className="panel health-note">
              <Activity size={17} />
              <p>
                These are point-in-time reachability checks only. Host metrics,
                service uptime, Redis, Nginx, request rates and protected
                operational health APIs are not currently exposed.
              </p>
            </section>
          </>
        )}
      </ResourceState>
    </>
  );
}
