import {
  AlertTriangle,
  BarChart3,
  CircleDashed,
  ShieldAlert,
} from "lucide-react";

const telemetryMetrics = [
  "Advertisement requests",
  "Impressions",
  "Clicks",
  "Fill rate",
  "Click-through rate",
  "Advertisement failures",
];

const providerMetrics = [
  "Estimated revenue",
  "eCPM",
  "Revenue per active user",
];

const placements = [
  ["Home banner", "Home", "Banner"],
  ["Setup banner", "Setup", "Banner"],
  ["Online lobby banner", "Online lobby", "Banner"],
  ["History banner", "History", "Banner"],
  ["Statistics banner", "Statistics", "Banner"],
  ["Post-match interstitial", "Post-match", "Interstitial"],
  ["Rewarded optional", "Optional reward", "Rewarded"],
];

const filters = [
  ["Date range", "Last 7 days"],
  ["Platform", "All platforms"],
  ["Provider", "All providers"],
  ["Placement", "All placements"],
  ["Format", "All formats"],
  ["Application version", "All versions"],
];

export default function Advertisements() {
  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">APPLICATION MANAGEMENT · MONETIZATION</p>
          <h1>Advertisements</h1>
          <p>Telemetry and provider-reported financial data require separate authenticated integrations.</p>
        </div>
        <span className="availability-pill"><CircleDashed size={14} /> Backend APIs unavailable</span>
      </header>

      <section className="filter-toolbar ads-filter-toolbar" aria-label="Advertisement analytics filters">
        {filters.map(([label, defaultValue]) => (
          <label className="ads-filter" key={label}>
            <span>{label}</span>
            <select aria-label={label} disabled defaultValue="">
              <option value="">{defaultValue}</option>
            </select>
          </label>
        ))}
        <p>Filters will be applied when the backend analytics query is available.</p>
      </section>

      <div className="ads-metric-section">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">APPLICATION TELEMETRY</p>
            <h2>Delivery and engagement</h2>
          </div>
          <span className="availability-pill"><CircleDashed size={13} /> No telemetry endpoint</span>
        </div>
        <MetricGrid metrics={telemetryMetrics} />
      </div>

      <div className="ads-metric-section">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">PROVIDER-REPORTED FINANCIAL DATA</p>
            <h2>Revenue reporting</h2>
          </div>
          <span className="availability-pill"><CircleDashed size={13} /> No reporting integration</span>
        </div>
        <MetricGrid metrics={providerMetrics} />
        <p className="ads-source-note">
          Financial values are not estimated from app telemetry. They will remain unavailable
          until a provider reporting integration returns attributed data.
        </p>
      </div>

      <section className="panel ads-settings-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">GLOBAL SETTINGS</p>
            <h2>Advertisement delivery configuration</h2>
          </div>
          <span className="availability-pill"><CircleDashed size={13} /> No published configuration</span>
        </div>
        <div className="ads-config-grid">
          {[
            ["Global advertisements", "Enable or disable ad delivery"],
            ["Android", "Platform availability"],
            ["Web", "Platform availability"],
            ["iOS", "Platform availability"],
            ["Provider", "Backend-managed provider selection"],
            ["Test mode", "Provider test configuration"],
            ["Rollout percentage", "Server-validated rollout"],
            ["Minimum compatible version", "Client compatibility floor"],
          ].map(([label, detail]) => (
            <div className="ads-config-row" key={label}>
              <div><strong>{label}</strong><span>{detail}</span></div>
              <span className="status-tag tag-neutral">Unavailable</span>
            </div>
          ))}
        </div>
        <div className="ads-publish-status">
          <span>Published version <strong>Unavailable</strong></span>
          <span>Updated at <strong>Unavailable</strong></span>
          <span>Publication status <strong>Unavailable</strong></span>
          <span>Propagation status <strong>Not reported</strong></span>
          <span>Provider readiness <strong>Not reported</strong></span>
        </div>
        <div className="ads-kill-switch">
          <div className="ads-warning-icon"><ShieldAlert size={18} /></div>
          <div>
            <strong>Emergency advertisement kill switch</strong>
            <p>Unavailable until a confirmed, audited backend kill-switch action is implemented.</p>
          </div>
          <button className="button button-danger" disabled type="button">Disable all ads</button>
        </div>
        <p className="ads-source-note">
          Settings are not editable here: production changes must use a backend draft, validation,
          explicit publication confirmation and audit trail.
        </p>
      </section>

      <section className="panel ads-placement-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">PLACEMENT MANAGEMENT</p>
            <h2>Supported placement catalog</h2>
          </div>
          <span className="availability-pill"><CircleDashed size={13} /> Live placement data unavailable</span>
        </div>
        <p className="table-caption">
          Requested placement slots are listed for integration planning. Enabled state, platform,
          provider, unit IDs, impressions, revenue and update timestamps are not available.
        </p>
        <div className="table-container">
          <table className="data-table ads-placement-table">
            <thead>
              <tr>
                <th>Placement name</th>
                <th>Screen</th>
                <th>Format</th>
                <th>Platform</th>
                <th>Enabled</th>
                <th>Provider</th>
                <th>Ad-unit ID</th>
                <th>Impressions</th>
                <th>Estimated revenue</th>
                <th>Last updated</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {placements.map(([name, screen, format]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{screen}</td>
                  <td>{format}</td>
                  <td>Unavailable</td>
                  <td>Unavailable</td>
                  <td>Unavailable</td>
                  <td>Unavailable</td>
                  <td>Unavailable</td>
                  <td>Unavailable</td>
                  <td>Unavailable</td>
                  <td><button className="text-button" disabled type="button">Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ads-gameplay-warning">
          <AlertTriangle size={16} />
          <span>Ad placements must never interrupt active gameplay. Interstitials are limited to post-match boundaries.</span>
        </div>
      </section>

      <section className="ads-two-column">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">USER EXPERIENCE</p>
              <h2>Frequency controls</h2>
            </div>
            <span className="availability-pill"><CircleDashed size={13} /> Safe ranges unavailable</span>
          </div>
          <div className="ads-frequency-list">
            {[
              "Completed games between interstitials",
              "Minimum time between interstitials",
              "Maximum interstitials per session",
              "Maximum interstitials per day",
              "First-game advertisement protection",
              "Minimum session duration, if supported",
              "Rollout percentage",
            ].map((item) => (
              <div key={item}><span>{item}</span><strong>Unavailable</strong></div>
            ))}
          </div>
          <p className="ads-policy-preview">
            Policy preview unavailable. The backend must provide validated frequency limits. A
            provider may have no ad available, so eligibility does not guarantee an impression.
          </p>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">VISUAL PLACEMENT PREVIEWS</p>
              <h2>Illustrative mock components</h2>
            </div>
            <span className="availability-pill">Preview only</span>
          </div>
          <p className="table-caption">These are neutral placeholders, not live or paid advertisements.</p>
          <div className="ads-preview-stack">
            <div className="ad-preview ad-preview-banner"><span>Banner slot preview</span><strong>Home · Banner</strong></div>
            <div className="ad-preview ad-preview-interstitial"><span>Boundary preview</span><strong>Post-match · Interstitial</strong><small>Shown only after a completed match</small></div>
            <div className="ad-preview ad-preview-reward"><span>Optional preview</span><strong>Rewarded · User initiated</strong></div>
          </div>
        </section>
      </section>

      <section className="panel ads-analytics-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">ANALYTICS</p>
            <h2>Performance breakdowns</h2>
          </div>
          <button className="button button-secondary" disabled type="button">Export CSV</button>
        </div>
        <div className="ads-chart-grid">
          {[
            "Revenue over time · provider reported",
            "Impressions over time · app telemetry",
            "Platform comparison",
            "Placement performance",
            "Format comparison",
            "Fill rate",
            "Failure breakdown",
          ].map((chart) => (
            <div className="ads-chart-placeholder" key={chart}>
              <BarChart3 size={17} />
              <strong>{chart}</strong>
              <span>Unavailable · no backend data</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel ads-provider-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">PROVIDER READINESS</p>
            <h2>Integrations</h2>
          </div>
          <span className="availability-pill"><CircleDashed size={13} /> Not verified</span>
        </div>
        <div className="ads-provider-grid">
          {["AdMob", "AdSense / H5 Games Ads", "Future providers"].map((provider) => (
            <article className="ads-provider-card" key={provider}>
              <strong>{provider}</strong>
              <span>Configuration and approval status not reported</span>
              <small>Native SDK, app registration, ad units, test mode, reporting and consent readiness: unavailable</small>
            </article>
          ))}
        </div>
        <p className="ads-source-note">
          Provider credentials must remain on the backend. No provider approval is implied.
        </p>
      </section>
    </>
  );
}

function MetricGrid({ metrics }: { metrics: string[] }) {
  return (
    <div className="ads-metric-grid">
      {metrics.map((metric) => (
        <article className="ads-metric-card" key={metric}>
          <span>{metric}</span>
          <strong>Unavailable</strong>
          <small>No reported value</small>
        </article>
      ))}
    </div>
  );
}
