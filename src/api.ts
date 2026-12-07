import { AdminApiClient } from "./apiClient";
import type { RequestOptions } from "./apiClient";
export { AdminApiError } from "./apiClient";
export type { RequestOptions } from "./apiClient";

const BASE_URL = import.meta.env.VITE_API_URL ?? "https://api.card250.com";
const client = new AdminApiClient(BASE_URL);

export function isAdminAuthenticated(): boolean {
  return client.isAuthenticated();
}

export function subscribeToAuthChanges(
  listener: (authenticated: boolean) => void,
): () => void {
  return client.subscribe(listener);
}

export function logout(): void {
  client.logout();
}

export async function authenticateAdmin(
  token: string,
  options: RequestOptions = {},
): Promise<void> {
  await client.authenticate(token, "/api/admin/overview", options);
}

export interface Overview {
  installations: number;
  profiles: number;
  matches: number;
  matches24h: number;
  matches7d: number;
  events: number;
  processedSyncRecords: number;
}

export interface Match {
  matchId: string;
  gameId: string;
  mode: string;
  playerCount: number;
  humanCount: number;
  botCount: number;
  botDifficulty?: string;
  winningBid: number;
  bidder: number;
  result: string;
  playerPoints: number;
  opponentPoints: number;
  durationSeconds: number;
  trumpSuit?: string;
  contractSucceeded?: boolean;
  winnerSide?: string;
  createdAt: string;
}

export interface MatchDetail {
  match: Pick<
    Match,
    | "matchId"
    | "gameId"
    | "mode"
    | "playerCount"
    | "winningBid"
    | "bidder"
    | "trumpSuit"
    | "result"
    | "playerPoints"
    | "opponentPoints"
    | "contractSucceeded"
    | "winnerSide"
    | "createdAt"
  >;
  participants: {
    participantId: string;
    seat: number;
    displayName: string;
    playerType: string;
    botDifficulty: string | null;
    role: string;
    result: string;
    points: number;
    tricksWon: number;
  }[];
  events: {
    sequence: number;
    type: string;
    actorSeat: number | null;
    occurredAt: string;
  }[];
}

export interface MatchNotFound {
  error: string;
}

export interface Installation {
  installationId: string;
  platform: string;
  appVersion: string;
  buildNumber: string | null;
  createdAt: string;
  lastSeenAt: string;
}

export interface SyncRecord {
  outboxId: string;
  entityType: string;
  entityId: string;
  processedAt: string;
  status: string;
  reason: string | null;
  canonicalEventId: string | null;
  conflictingEventId: string | null;
}

export type AppConfiguration = {
  schemaVersion: 1;
  application: { globalMaintenance: boolean; synchronizationEnabled: boolean; announcement: string | null; minimumSupportedVersion: string | null; latestRecommendedVersion: string | null; updateMessage: string | null };
  gameplay: { passAndPlay: boolean; localBots: boolean; onlineMultiplayer: boolean; privateRooms: boolean; publicMatchmaking: boolean; playerCounts: (4 | 6)[]; botDifficulties: ("easy" | "medium")[]; tutorials: boolean; quickMessages: boolean };
  multiplayer: { turnTimeoutSeconds: number; reconnectionGraceSeconds: number; botTakeover: boolean; roomExpirationSeconds: number; matchmakingBotFillSeconds: number; supportedRoomSizes: (4 | 6)[]; quickMessageCooldownSeconds: number };
  advertisements: { enabled: boolean; testMode: boolean; platforms: Record<"android" | "ios" | "web", { enabled: boolean; provider: "none" | "admob" | "h5_games_ads" }>; frequency: { gamesBetweenInterstitials: number; minimumIntervalSeconds: number; maxInterstitialsPerSession: number; maxInterstitialsPerDay: number; protectFirstGame: boolean }; placements: Record<string, { enabled: boolean; format: "banner" | "interstitial" | "rewarded"; adUnitIds: Partial<Record<"android" | "ios" | "web", string>> }>; rolloutPercentage: number; minimumCompatibleVersion: string | null };
};
export interface ConfigVersion { versionId: string; version: number; revision: number; status: "draft" | "published" | "archived"; payload: AppConfiguration; changeDescription: string; createdAt: string; publishedAt: string | null; publicationId?: string | null; rollbackOf?: string | null }
export interface CurrentConfiguration { environment: string; publishedVersion: number; publication: { publicationId: string; publishedAt: string; publishedBy: string; rollbackOf: string | null } | null; configuration: AppConfiguration }
export interface ConfigAuditEntry { auditId: string; action: string; versionId: string | null; publicationId: string | null; actor: string; changedKeys: string[]; description: string; occurredAt: string }

export type FeedbackItem = { feedbackId: string; installationId: string; localProfileId: string | null; guestId: string | null; appVersion: string; platform: string; gameId: string | null; rating: number | null; category: string; description: string; submittedAt: string; status: "new" | "in_review" | "resolved"; resolution: string | null; statusUpdatedAt: string | null };

export const adminApi = {
  feedback: (status?: string, options?: RequestOptions) => client.request<{ items: FeedbackItem[] }>(`/api/admin/feedback${status ? `?status=${encodeURIComponent(status)}` : ""}`, options),
  updateFeedback: (id: string, body: { status: "new" | "in_review" | "resolved"; resolution: string | null }, options?: RequestOptions) => client.request<{ feedbackId: string }>(`/api/admin/feedback/${encodeURIComponent(id)}`, { ...options, method: "PATCH", body }),
  overview: (options?: RequestOptions) =>
    client.request<Overview>("/api/admin/overview", options),

  matches: (
    params: { limit?: number; offset?: number } = {},
    options?: RequestOptions,
  ) => {
    const query = new URLSearchParams();
    if (params.limit !== undefined) query.set("limit", String(params.limit));
    if (params.offset !== undefined) query.set("offset", String(params.offset));
    const suffix = query.size ? `?${query.toString()}` : "";
    return client.request<Match[]>(`/api/admin/matches${suffix}`, options);
  },

  match: (id: string, options?: RequestOptions) =>
    client.request<MatchDetail | MatchNotFound>(
      `/api/admin/matches/${encodeURIComponent(id)}`,
      options,
    ),

  installations: (limit = 500, options?: RequestOptions) =>
    client.request<Installation[]>(
      `/api/admin/installations?limit=${encodeURIComponent(String(limit))}`,
      options,
    ),

  sync: (limit = 500, options?: RequestOptions) =>
    client.request<SyncRecord[]>(
      `/api/admin/sync?limit=${encodeURIComponent(String(limit))}`,
      options,
    ),

  apiHealth: (options?: RequestOptions) =>
    client.request<{ status: string; service: string }>("/health", options),

  databaseHealth: (options?: RequestOptions) =>
    client.request<{ status: string }>("/health/db", options),

  onlineRooms: (options?: RequestOptions) =>
    client.request<{ items: { roomId: string; code: string; status: string; playerCount: number; humanCount: number; botCount: number; readyCount: number; connectedPlayers: number | null; roomRevision: number; gameRevision: number | null; gamePhase: string | null; createdAt: string; expiresAt: string }[]; redisHealthy: boolean | null; presenceSource: string }>("/api/admin/online/rooms", options),

  webReleases: (options?: RequestOptions) =>
    client.request<{ items: { releaseId: string; version: string | null; builtAt: string | null; source: string | null; status: "staged" | "published" }[]; activeReleaseId: string | null; deploymentControl: string }>("/api/admin/releases/web", options),

  effectiveConfiguration: (options?: RequestOptions) =>
    client.request<{ configVersion: number; publishedAt: string | null; environment: string; features: Record<string, { requested: boolean; published: boolean; backendCapable: boolean; effectiveOnBackend: boolean; reason: string | null; clientEffectiveState: string }> }>("/api/admin/config/effective", options),
  currentConfiguration: (options?: RequestOptions) =>
    client.request<CurrentConfiguration>("/api/admin/config", options),
  configurationVersions: (options?: RequestOptions) =>
    client.request<{ items: ConfigVersion[]; total: number; limit: number; offset: number }>("/api/admin/config/versions", options),
  configurationAudit: (options?: RequestOptions) =>
    client.request<ConfigAuditEntry[]>("/api/admin/config/audit", options),
  createConfigurationDraft: (body: { expectedPublishedVersion: number | null; changeDescription: string; payload: AppConfiguration }, options?: RequestOptions) =>
    client.request<ConfigVersion>("/api/admin/config/drafts", { ...options, method: "POST", body }),
  updateConfigurationDraft: (id: string, body: { expectedRevision: number; changeDescription: string; payload: AppConfiguration }, options?: RequestOptions) =>
    client.request<ConfigVersion>(`/api/admin/config/drafts/${encodeURIComponent(id)}`, { ...options, method: "PUT", body }),
  validateConfigurationDraft: (id: string, options?: RequestOptions) =>
    client.request<{ valid: boolean; versionId: string; revision: number; errors: unknown[]; configuration: AppConfiguration }>(`/api/admin/config/drafts/${encodeURIComponent(id)}/validate`, { ...options, method: "POST" }),
  publishConfigurationDraft: (id: string, body: { expectedRevision: number; expectedPublishedVersion: number | null }, options?: RequestOptions) =>
    client.request<{ publicationId: string; publishedVersion: number; publishedAt: string; environment: string; propagationMaxSeconds: number }>(`/api/admin/config/drafts/${encodeURIComponent(id)}/publish`, { ...options, method: "POST", body }),
  rollbackConfiguration: (body: { sourcePublicationId: string; expectedPublishedVersion: number | null; changeDescription: string }, options?: RequestOptions) =>
    client.request<{ publicationId: string; publishedVersion: number; rollbackOf: string; propagationMaxSeconds: number }>("/api/admin/config/rollback", { ...options, method: "POST", body }),
  adProviderReadiness: (options?: RequestOptions) =>
    client.request<{ providers: { id: string; platforms: string[]; ready: boolean; mode?: string; reason?: string }[] }>("/api/admin/ads/providers", options),
  adPlacements: (options?: RequestOptions) =>
    client.request<Record<string, unknown>>("/api/admin/ads/placements", options),
  adOverview: (options?: RequestOptions) =>
    client.request<Record<string, unknown>>("/api/admin/ads/overview", options),
  adEvents: (limit = 100, offset = 0, options?: RequestOptions) =>
    client.request<unknown[]>(`/api/admin/ads/events?limit=${limit}&offset=${offset}`, options),
};
