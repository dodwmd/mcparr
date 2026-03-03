// Base HTTP client for *arr application APIs.
// All *arr apps (Sonarr, Radarr, Lidarr, etc.) share the same REST API pattern
// and authentication mechanism (X-Api-Key header).
// Source: Sonarr.Http/Authentication/ApiKeyAuthenticationHandler.cs

import type { ArrAppConfig } from "./config.js";

export interface PaginatedResponse<T> {
  page: number;
  pageSize: number;
  sortKey: string;
  sortDirection: string;
  totalRecords: number;
  records: T[];
}

export class ArrClientError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly statusText: string,
    public readonly body: string,
    public readonly url: string
  ) {
    super(`${statusCode} ${statusText} - ${url}`);
    this.name = "ArrClientError";
  }
}

export class ArrClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly apiVersion: string;

  constructor(config: ArrAppConfig, apiVersion: string) {
    this.baseUrl = config.url;
    this.apiKey = config.apiKey;
    this.apiVersion = apiVersion;
  }

  private buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(`${this.baseUrl}/api/${this.apiVersion}/${path}`);
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, String(value));
        }
      }
    }
    return url.toString();
  }

  private async request<T>(method: string, path: string, options?: {
    params?: Record<string, string | number | boolean | undefined>;
    body?: unknown;
  }): Promise<T> {
    const url = this.buildUrl(path, options?.params);

    const response = await fetch(url, {
      method,
      headers: {
        // Source: All *arr apps accept X-Api-Key header for authentication
        "X-Api-Key": this.apiKey,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: options?.body ? JSON.stringify(options.body) : undefined,
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new ArrClientError(response.status, response.statusText, body, url);
    }

    // Some endpoints return empty body (e.g., DELETE)
    const text = await response.text();
    if (!text) {
      return undefined as T;
    }

    return JSON.parse(text) as T;
  }

  async get<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    return this.request<T>("GET", path, { params });
  }

  async post<T>(path: string, body?: unknown, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    return this.request<T>("POST", path, { body, params });
  }

  async put<T>(path: string, body?: unknown, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    return this.request<T>("PUT", path, { body, params });
  }

  async delete(path: string, params?: Record<string, string | number | boolean | undefined>, body?: unknown): Promise<void> {
    await this.request<void>("DELETE", path, { params, body });
  }
}
