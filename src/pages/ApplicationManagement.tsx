import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, CircleDashed, RefreshCw, Save } from "lucide-react";
import { useParams } from "react-router-dom";

import { adminApi, type AppConfiguration, type ConfigAuditEntry, type ConfigVersion, type CurrentConfiguration } from "../api";
import { AdminApiError } from "../apiClient";

const sections: Record<string, { title: string; description: string }> = {
  "feature-flags": { title: "Feature flags", description: "Manage capabilities already implemented by the installed app." },
  "game-configuration": { title: "Game configuration", description: "Choose supported player counts and bot difficulties without changing game rules." },
  "multiplayer-configuration": { title: "Multiplayer configuration", description: "Set operational limits. The backend environment gate remains authoritative." },
  announcements: { title: "Announcements", description: "Publish a short in-app announcement through the shared app configuration." },
  maintenance: { title: "Maintenance", description: "Global maintenance closes online features while offline play remains available." },
  "configuration-history": { title: "Configuration history", description: "Review versions, drafts and audit records. Rollbacks create a new version." },
  "audit-logs": { title: "Audit logs", description: "Review authenticated configuration changes and publication records." },
  advertisements: { title: "Advertisements", description: "Edit advertisement policy through the same published app configuration." },
  releases: { title: "Releases and updates", description: "Native releases, web promotion and OTA publishing require separate deployment workflows." },
};

export default function ApplicationManagement() {
  const { section = "feature-flags" } = useParams();
  const page = sections[section];
  const [current, setCurrent] = useState<CurrentConfiguration | null>(null);
  const [effective, setEffective] = useState<Awaited<ReturnType<typeof adminApi.effectiveConfiguration>> | null>(null);
  const [draft, setDraft] = useState<ConfigVersion | null>(null);
  const [versions, setVersions] = useState<ConfigVersion[]>([]);
  const [audit, setAudit] = useState<ConfigAuditEntry[]>([]);
  const [providerReadiness, setProviderReadiness] = useState<{ id: string; ready: boolean; reason?: string; mode?: string }[]>([]);
  const [adMetrics, setAdMetrics] = useState<Record<string, unknown> | null>(null);
  const [config, setConfig] = useState<AppConfiguration | null>(null);
  const [webReleases, setWebReleases] = useState<Awaited<ReturnType<typeof adminApi.webReleases>> | null>(null);
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [adTab, setAdTab] = useState("overview");

  const reload = useCallback(async () => {
    setBusy(true); setError("");
    try {
      const [published, effectiveStatus, history, changes, providers, metrics] = await Promise.all([
        adminApi.currentConfiguration(), adminApi.effectiveConfiguration(), adminApi.configurationVersions(), adminApi.configurationAudit(),
        adminApi.adProviderReadiness(), adminApi.adOverview(),
      ]);
      setCurrent(published); setEffective(effectiveStatus); setVersions(history.items); setAudit(changes);
      if (section === "releases") setWebReleases(await adminApi.webReleases());
      setProviderReadiness(providers.providers); setAdMetrics(metrics);
      const latestDraft = history.items.find((item) => item.status === "draft") ?? null;
      setDraft(latestDraft); setConfig(structuredClone(latestDraft?.payload ?? published.configuration));
      if (!latestDraft) setDescription("");
      setNotice("");
    } catch (reason) {
      setError(reason instanceof AdminApiError ? reason.message : "Could not load remote configuration.");
    } finally { setBusy(false); }
  }, [section]);

  useEffect(() => { const timer = window.setTimeout(() => { void reload(); }, 0); return () => window.clearTimeout(timer); }, [reload]);

  const update = (change: (value: AppConfiguration) => void) => setConfig((value) => {
    if (!value) return value;
    const next = structuredClone(value); change(next); return next;
  });

  async function saveDraft() {
    if (!config || !current || !description.trim()) { setError("Add a change description before saving a draft."); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const saved = draft
        ? await adminApi.updateConfigurationDraft(draft.versionId, { expectedRevision: draft.revision, changeDescription: description.trim(), payload: config })
        : await adminApi.createConfigurationDraft({ expectedPublishedVersion: current.publishedVersion || null, changeDescription: description.trim(), payload: config });
      setDraft(saved); setConfig(saved.payload); setNotice(`Draft ${saved.version} saved at revision ${saved.revision}.`);
      await reload();
    } catch (reason) {
      setError(reason instanceof AdminApiError && reason.status === 409 ? "Configuration changed elsewhere. Reload the latest version before editing." : reason instanceof Error ? reason.message : "Could not save draft.");
    } finally { setBusy(false); }
  }

  async function validateDraft() {
    if (!draft) { setError("Save a draft before validating it."); return; }
    setBusy(true); setError(""); setNotice("");
    try { const result = await adminApi.validateConfigurationDraft(draft.versionId); setNotice(result.valid ? `Draft ${draft.version} passed server validation.` : "Server validation returned errors."); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Validation failed."); }
    finally { setBusy(false); }
  }

  async function publishDraft() {
    if (!draft || !current) { setError("Save a draft before publishing it."); return; }
    if (!window.confirm(`Publish configuration version ${draft.version} to ${current.environment}?`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await adminApi.publishConfigurationDraft(draft.versionId, { expectedRevision: draft.revision, expectedPublishedVersion: current.publishedVersion || null });
      setNotice(`Published version ${result.publishedVersion}. Clients refresh within ${result.propagationMaxSeconds} seconds when online.`);
      await reload();
    } catch (reason) {
      setError(reason instanceof AdminApiError && reason.status === 409 ? "Publication conflict. Reload the current configuration and review the draft." : reason instanceof Error ? reason.message : "Could not publish configuration.");
    } finally { setBusy(false); }
  }

  async function rollbackTo(version: ConfigVersion) {
    if (!version.publicationId || !current) { setError("This version has no publication record to roll back to."); return; }
    if (!window.confirm(`Create a new version by rolling back to published version ${version.version}?`)) return;
    const reason = window.prompt("Describe why this rollback is needed:");
    if (!reason?.trim()) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await adminApi.rollbackConfiguration({ sourcePublicationId: version.publicationId,
        expectedPublishedVersion: current.publishedVersion || null, changeDescription: reason.trim() });
      setNotice(`Rollback published as new version ${result.publishedVersion}.`); await reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Rollback failed."); }
    finally { setBusy(false); }
  }

  const dataView = useMemo(() => section === "configuration-history" || section === "audit-logs", [section]);
  if (!page) return <section className="panel"><h1>Unknown application management section</h1></section>;

  return <>
    {section === "advertisements" ? (
      <header className="page-header ad-page-header">
        <div><h1>Advertisements</h1><p>Manage monetization across platforms</p></div>
        <button className="icon-button ad-refresh-button" type="button" onClick={() => void reload()} disabled={busy} aria-label="Refresh advertisements"><RefreshCw size={15} /></button>
      </header>
    ) : (
      <header className="page-header"><div><p className="eyebrow">APPLICATION MANAGEMENT</p><h1>{page.title}</h1><p>{page.description}</p></div><button className="button" type="button" onClick={() => void reload()} disabled={busy}><RefreshCw size={15} /> Refresh</button></header>
    )}
    {error && <div className="config-message config-error" role="alert"><AlertCircle size={16} />{error}</div>}
    {notice && <div className="config-message config-success" role="status"><CheckCircle2 size={16} />{notice}</div>}
    {busy && !current ? <section className="panel">Loading configuration…</section> : null}
    {current && section !== "advertisements" && <section className="panel config-summary"><span>Environment <strong>{current.environment}</strong></span><span>Published version <strong>{current.publishedVersion}</strong></span><span>Published at <strong>{current.publication?.publishedAt ? new Date(current.publication.publishedAt).toLocaleString() : "Never"}</strong></span><span>Draft <strong>{draft ? `${draft.version} · r${draft.revision}` : "None"}</strong></span></section>}
    {dataView ? <section className="panel"><h2>{section === "audit-logs" ? "Recent audit history" : "Configuration versions"}</h2>{section === "audit-logs" ? <div className="config-history">{audit.map((item) => <article key={item.auditId}><strong>{item.action}</strong><span>{item.description}</span><small>{item.actor} · {new Date(item.occurredAt).toLocaleString()}</small><code>{item.changedKeys.join(", ") || "No changed keys"}</code></article>)}</div> : <div className="config-history">{versions.map((item) => <article key={item.versionId}><strong>Version {item.version} · {item.status}</strong><span>{item.changeDescription}</span><small>Revision {item.revision} · {new Date(item.createdAt).toLocaleString()}</small>{item.publishedAt && <small>Published {new Date(item.publishedAt).toLocaleString()}</small>}{item.publicationId && <button className="text-button" type="button" disabled={busy || item.version === current?.publishedVersion} onClick={() => void rollbackTo(item)}>Rollback to this published version</button>}</article>)}</div>}{!versions.length && !audit.length && <p>No configuration history has been recorded.</p>}</section> : null}
    {section === "releases" && <section className="panel"><h2>Web releases</h2><p>Build and promotion are operator actions. This view reads staged and active bundles from the server; it cannot publish a release.</p>{webReleases?.items.length ? <div className="config-history">{webReleases.items.map((item) => <article key={item.releaseId}><strong>{item.releaseId} · {item.status}</strong><span>Version {item.version ?? "unknown"} · {item.builtAt ? new Date(item.builtAt).toLocaleString() : "build time unavailable"}</span><small>{item.source ?? "source unavailable"}</small></article>)}</div> : <div className="config-message"><CircleDashed size={16} /> No staged web releases are visible to this API.</div>}<h2>OTA and native releases</h2><p>Development, staging and production channels are configured in eas.json. No EAS publishing service or store account is connected to this dashboard.</p></section>}
    {section === "advertisements" && <>
      <nav className="ad-tabs" aria-label="Advertisement sections">
        {[
          ["overview", "Overview"],
          ["placements", "Placements"],
          ["policy", "Policy"],
          ["providers", "Providers"],
        ].map(([key, label]) => (
          <button key={key} type="button" className={adTab === key ? "active" : ""} onClick={() => setAdTab(key)}>{label}</button>
        ))}
      </nav>

      {adTab === "overview" && (
        <div className="ad-overview-grid">
          <div className="ad-metrics-grid">
            {[
              ["Impressions", adMetrics?.impressions == null ? "—" : String(adMetrics.impressions)],
              ["Estimated revenue", "—"],
              ["Fill rate", adMetrics?.fillRate == null ? "—" : `${(Number(adMetrics.fillRate) * 100).toFixed(1)}%`],
              ["eCPM", "—"],
            ].map(([label, value]) => (
              <article className="ad-overview-card" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
                <small>{value === "—" ? "Awaiting data" : "Last 7 days"}</small>
              </article>
            ))}
          </div>

          <aside className="ad-overview-side">
            <section className="ad-panel">
              <h2>Provider readiness</h2>
              <div className="ad-provider-status">
                {providerReadiness.length ? providerReadiness.map((provider) => (
                  <div key={provider.id}><span>{provider.id === "admob" ? "Android AdMob" : provider.id === "h5_games_ads" ? "Web ads" : provider.id}</span><span>{provider.ready ? "Ready" : "Pending"}</span></div>
                )) : (
                  <>
                    <div><span>Android AdMob</span><span>Pending</span></div>
                    <div><span>Web ads</span><span>Pending</span></div>
                  </>
                )}
              </div>
            </section>

            <section className="ad-panel ad-published-panel">
              <h2>Published configuration</h2>
              <p>Advertisement policy and deployment status</p>
              <div className="ad-live-status">
                <span>Live advertisements</span>
                <button type="button" className="ad-status-action" disabled aria-label="Live advertisements disabled">
                  <ChevronDown size={17} />
                  <span>Disabled</span>
                </button>
              </div>
            </section>
          </aside>
        </div>
      )}

      {adTab === "placements" && config && (
        <section className="ad-content-panel">
          <h2>Placement catalog</h2>
          <div className="ad-placements">
            {Object.entries(config.advertisements.placements).map(([key, placement]) => (
              <div className="ad-placement-row" key={key}>
                <Toggle label={`${key.replaceAll("_", " ")} · ${placement.format}`} checked={placement.enabled} onChange={(v) => update((x) => { x.advertisements.placements[key].enabled = v; })} />
              </div>
            ))}
          </div>
        </section>
      )}

      {adTab === "policy" && config && (
        <section className="ad-content-panel">
          <h2>Delivery policy</h2>
          <Toggle label="Global advertisements" checked={config.advertisements.enabled} onChange={(v) => update((x) => { x.advertisements.enabled = v; })} />
          <Toggle label="Test mode" checked={config.advertisements.testMode} onChange={(v) => update((x) => { x.advertisements.testMode = v; })} />
          <NumberField label="Rollout percentage" value={config.advertisements.rolloutPercentage} min={0} max={100} onChange={(v) => update((x) => { x.advertisements.rolloutPercentage = v; })} />
          <NumberField label="Completed games between interstitials" value={config.advertisements.frequency.gamesBetweenInterstitials} min={1} max={100} onChange={(v) => update((x) => { x.advertisements.frequency.gamesBetweenInterstitials = v; })} />
          <NumberField label="Minimum interval (seconds)" value={config.advertisements.frequency.minimumIntervalSeconds} min={30} max={86400} onChange={(v) => update((x) => { x.advertisements.frequency.minimumIntervalSeconds = v; })} />
          <NumberField label="Maximum interstitials per session" value={config.advertisements.frequency.maxInterstitialsPerSession} min={0} max={20} onChange={(v) => update((x) => { x.advertisements.frequency.maxInterstitialsPerSession = v; })} />
          <NumberField label="Maximum interstitials per day" value={config.advertisements.frequency.maxInterstitialsPerDay} min={0} max={100} onChange={(v) => update((x) => { x.advertisements.frequency.maxInterstitialsPerDay = v; })} />
          <Toggle label="Protect the first game" checked={config.advertisements.frequency.protectFirstGame} onChange={(v) => update((x) => { x.advertisements.frequency.protectFirstGame = v; })} />
          <label className="config-text-field">Change description<input maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Why is this policy changing?" /></label>
          <div className="config-actions"><button className="button" type="button" onClick={() => void saveDraft()} disabled={busy || !description.trim()}><Save size={15} /> Save draft</button><button className="button" type="button" onClick={() => void validateDraft()} disabled={busy || !draft}>Validate</button><button className="button button-primary" type="button" onClick={() => void publishDraft()} disabled={busy || !draft}>Review and publish…</button></div>
        </section>
      )}

      {adTab === "providers" && (
        <section className="ad-content-panel">
          <h2>Provider readiness</h2>
          <div className="ad-provider-grid">
            {providerReadiness.length ? providerReadiness.map((provider) => (
              <article key={provider.id}><strong>{provider.id}</strong><span>{provider.ready ? "Ready" : "Pending"}</span><small>{provider.reason ?? provider.mode ?? "Readiness status has not been reported."}</small></article>
            )) : (
              <>
                <article><strong>Android AdMob</strong><span>Pending</span><small>Configuration and approval status not reported.</small></article>
                <article><strong>Web ads</strong><span>Pending</span><small>Configuration and approval status not reported.</small></article>
              </>
            )}
          </div>
        </section>
      )}
    </>}
    {!dataView && section !== "releases" && config && <>
      {section === "feature-flags" && effective && <section className="panel config-fields"><h2>Effective service status</h2>{Object.entries(effective.features).map(([key, value]) => <div className="config-help" key={key}><strong>{key}</strong>: published {value.published ? "enabled" : "disabled"}; backend {value.effectiveOnBackend ? "available" : "unavailable"}{value.reason ? ` (${value.reason.replaceAll("_", " ")})` : ""}. Client state: {value.clientEffectiveState}.</div>)}<p>Client connectivity and installed build compatibility are not reported to this service.</p></section>}
      {section === "feature-flags" && <section className="panel config-fields"><h2>Application capabilities</h2>
        <Toggle label="Pass and Play" checked={config.gameplay.passAndPlay} onChange={(v) => update((x) => { x.gameplay.passAndPlay = v; })} />
        <Toggle label="Local bot games" checked={config.gameplay.localBots} onChange={(v) => update((x) => { x.gameplay.localBots = v; })} />
        <Toggle label="Online multiplayer" checked={config.gameplay.onlineMultiplayer} onChange={(v) => update((x) => { x.gameplay.onlineMultiplayer = v; if (!v) { x.gameplay.privateRooms = false; x.gameplay.publicMatchmaking = false; } })} />
        <Toggle label="Private rooms" checked={config.gameplay.privateRooms} onChange={(v) => update((x) => { x.gameplay.onlineMultiplayer = v || x.gameplay.onlineMultiplayer; x.gameplay.privateRooms = v; })} />
        <p className="config-help">Public matchmaking: {config.gameplay.publicMatchmaking ? "published enabled" : "published disabled"}; backend matchmaking is not implemented. This setting is read-only here.</p>
        <p className="config-help">Online quick messages: {config.gameplay.quickMessages ? "published enabled" : "published disabled"}; no online server consumer exists. This setting is read-only here.</p>
        <Toggle label="Tutorials" checked={config.gameplay.tutorials} onChange={(v) => update((x) => { x.gameplay.tutorials = v; })} />
        <p className="config-help">Remote availability is combined with server environment safeguards. Publishing does not enable multiplayer where the backend flag is off.</p>
      </section>}
      {section === "multiplayer-configuration" && <section className="panel config-fields"><h2>Multiplayer operational limits</h2>
        <NumberField label="New room expiration (seconds)" value={config.multiplayer.roomExpirationSeconds} min={60} max={86400} onChange={(v) => update((x) => { x.multiplayer.roomExpirationSeconds = v; })} />
        <Toggle label="Allow four-player rooms" checked={config.multiplayer.supportedRoomSizes.includes(4)} onChange={(v) => update((x) => { const next: (4 | 6)[] = x.multiplayer.supportedRoomSizes.filter((n) => n !== 4); if (v) next.push(4); if (next.length) x.multiplayer.supportedRoomSizes = next.sort(); })} />
        <Toggle label="Allow six-player rooms" checked={config.multiplayer.supportedRoomSizes.includes(6)} onChange={(v) => update((x) => { const next: (4 | 6)[] = x.multiplayer.supportedRoomSizes.filter((n) => n !== 6); if (v) next.push(6); if (next.length) x.multiplayer.supportedRoomSizes = next.sort(); })} />
        <p>These settings apply when a new room is created. Existing rooms retain their expiration and player count.</p>
        <p>Turn timeout, reconnection grace, bot takeover, bot fill and quick-message cooldown remain read-only because the room service does not enforce them.</p>
      </section>}
      {(section === "maintenance" || section === "game-configuration" || section === "announcements") && <section className="panel config-fields"><h2>{page.title}</h2>
        {section === "maintenance" && <Toggle label="Global maintenance" checked={config.application.globalMaintenance} onChange={(v) => update((x) => { x.application.globalMaintenance = v; })} />}
        {section === "game-configuration" && <><Toggle label="Synchronization enabled" checked={config.application.synchronizationEnabled} onChange={(v) => update((x) => { x.application.synchronizationEnabled = v; })} /><p>Core rules and scoring are intentionally not remotely editable.</p></>}
        {section === "announcements" && <label className="config-text-field">In-app announcement<textarea maxLength={500} value={config.application.announcement ?? ""} onChange={(event) => update((x) => { x.application.announcement = event.target.value || null; })} /></label>}
      </section>}
      <section className="panel config-editor"><label className="config-text-field">Change description<input maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Why is this configuration changing?" /></label>
        <div className="config-actions"><button className="button" type="button" onClick={() => void saveDraft()} disabled={busy || !description.trim()}><Save size={15} /> Save draft</button><button className="button" type="button" onClick={() => void validateDraft()} disabled={busy || !draft}>Validate</button><button className="button button-primary" type="button" onClick={() => void publishDraft()} disabled={busy || !draft}>Review and publish…</button></div>
        <p className="config-help">The editor saves a backend draft, checks its revision, validates server-side, then asks for publication confirmation. The backend controls client-visible configuration.</p>
      </section>
    </>}
  </>;
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="config-toggle"><span>{label}</span><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /></label>;
}

function NumberField({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return <label className="config-number"><span>{label} <small>({min}–{max})</small></span><input type="number" min={min} max={max} value={value} onChange={(event) => onChange(Math.max(min, Math.min(max, Number(event.target.value) || min)))} /></label>;
}
