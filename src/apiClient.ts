export interface RequestOptions {
  signal?: AbortSignal;
  method?: "GET" | "POST" | "PUT" | "PATCH";
  body?: unknown;
}

type AuthChangeListener = (authenticated: boolean) => void;
type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export class AdminApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
  }
}

export class AdminApiClient {
  private token: string | null = null;
  private readonly authChangeListeners = new Set<AuthChangeListener>();
  private readonly baseUrl: string;
  private readonly fetcher: Fetcher;

  constructor(
  baseUrl: string,
  fetcher: Fetcher = (input, init) =>
    globalThis.fetch(input, init)
) {
  this.baseUrl = baseUrl.replace(/\/+$/, "");
  this.fetcher = fetcher;
}

  isAuthenticated(): boolean {
    return this.token !== null;
  }

  subscribe(listener: AuthChangeListener): () => void {
    this.authChangeListeners.add(listener);
    return () => this.authChangeListeners.delete(listener);
  }

  logout(): void {
    this.clearToken();
  }

  async authenticate(
    token: string,
    verificationPath: string,
    options: RequestOptions = {},
  ): Promise<void> {
    const candidate = token.trim();
    if (!candidate) {
      throw new AdminApiError("Enter your admin token.", 400);
    }

    this.token = candidate;
    try {
      await this.request(verificationPath, options);
      this.notifyAuthChange(true);
    } catch (error) {
      this.clearToken();
      throw error;
    }
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    if (!this.token) {
      throw new AdminApiError("Sign in to access the admin API.", 401);
    }

    const headers = new Headers();
    headers.set("Authorization", `Bearer ${this.token}`);
    if (options.body !== undefined) headers.set("Content-Type", "application/json");

    const response = await this.fetcher(`${this.baseUrl}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });

    if (response.status === 401 || response.status === 403) {
      this.clearToken();
      throw new AdminApiError(
        response.status === 401
          ? "Your admin token was rejected. Please sign in again."
          : "Your account is not permitted to access this resource.",
        response.status,
      );
    }

    if (!response.ok) {
      throw new AdminApiError(
        `Admin API request failed (${response.status}).`,
        response.status,
      );
    }

    return response.json() as Promise<T>;
  }

  private clearToken(): void {
    if (this.token === null) return;
    this.token = null;
    this.notifyAuthChange(false);
  }

  private notifyAuthChange(authenticated: boolean): void {
    this.authChangeListeners.forEach((listener) => listener(authenticated));
  }
}
