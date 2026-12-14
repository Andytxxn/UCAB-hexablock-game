import { z } from 'zod';
import { SessionExpiredError } from '@/application/ports/out/auth-errors';
import { IAuthSession } from '@/application/ports/out/auth-session';
import { NetworkError } from '@/application/ports/out/network-error';
import { ApiError, UnexpectedResponseError } from './api-errors';

/** The part of `fetch`'s options the client sends. */
export interface FetchRequest {
  readonly method: string;
  readonly headers: Record<string, string>;
  readonly body?: string;
  readonly signal: AbortSignal;
}

/** The part of `fetch`'s response the client reads. */
export interface FetchResponse {
  readonly status: number;
  text(): Promise<string>;
}

/** `fetch`, narrowed to what the client uses, so tests can pass a fake network. */
export type FetchFn = (url: string, init: FetchRequest) => Promise<FetchResponse>;

export type Query = Readonly<Record<string, string | number | undefined>>;

export interface HttpClientOptions {
  readonly fetch?: FetchFn;
  /** How long a request may wait for the whole answer before it fails with `NetworkError`. */
  readonly timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 10_000;

const defaultFetch: FetchFn = (url, init) => fetch(url, init);

/**
 * The one way the app talks to UCAB-hexablock-api: JSON in and out, and the signed-in user's token as
 * `Authorization: Bearer`. Every response body is checked against a schema before it reaches a gateway. A 401
 * `UNAUTHORIZED` clears the stored session before rejecting with `SessionExpiredError`.
 */
export class HttpClient {
  private readonly fetch: FetchFn;
  private readonly timeoutMs: number;

  constructor(
    private readonly baseUrl: string,
    private readonly session: IAuthSession,
    options: HttpClientOptions = {},
  ) {
    this.fetch = options.fetch ?? defaultFetch;
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  get<T>(path: string, schema: z.ZodType<T>, query: Query = {}): Promise<T> {
    return this.send('GET', path + queryString(query), schema);
  }

  post<T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> {
    return this.send('POST', path, schema, body);
  }

  put<T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> {
    return this.send('PUT', path, schema, body);
  }

  private async send<T>(
    method: string,
    path: string,
    schema: z.ZodType<T>,
    body?: unknown,
  ): Promise<T> {
    const { status, text } = await this.exchange(this.baseUrl + path, {
      method,
      headers: await this.headers(body !== undefined),
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const json = parseJson(text);
    if (status < 200 || status >= 300) {
      const error = errorFrom(status, json);
      if (error instanceof SessionExpiredError) {
        // The token is no longer valid: forget it, so the app stops sending it and the player signs in again.
        await this.session.clear();
      }
      throw error;
    }
    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      throw new UnexpectedResponseError(status, z.prettifyError(parsed.error));
    }
    return parsed.data;
  }

  /** Sends the request and reads the whole body, within the timeout; any failure here is the network's. */
  private async exchange(
    url: string,
    init: Omit<FetchRequest, 'signal'>,
  ): Promise<{ status: number; text: string }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.fetch(url, { ...init, signal: controller.signal });
      return { status: response.status, text: await response.text() };
    } catch (error) {
      const reason = controller.signal.aborted ? `no answer within ${this.timeoutMs} ms` : error;
      throw new NetworkError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      clearTimeout(timer);
    }
  }

  private async headers(hasBody: boolean): Promise<Record<string, string>> {
    const token = (await this.session.current())?.token;
    return {
      Accept: 'application/json',
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }
}

/** The API's single error body (`ErrorResponseFilter` in UCAB-hexablock-api). */
const errorBody = z.object({ error: z.object({ code: z.string(), message: z.string() }) });

const NOT_JSON = Symbol('not JSON');

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return NOT_JSON;
  }
}

function errorFrom(status: number, json: unknown): Error {
  const parsed = errorBody.safeParse(json);
  if (!parsed.success) {
    return new UnexpectedResponseError(
      status,
      'the error body is not { error: { code, message } }',
    );
  }
  const { code, message } = parsed.data.error;
  if (status === 401 && code === 'UNAUTHORIZED') {
    return new SessionExpiredError();
  }
  return new ApiError(status, code, message);
}

function queryString(query: Query): string {
  const pairs = Object.entries(query)
    .filter((entry): entry is [string, string | number] => entry[1] !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return pairs.length ? `?${pairs.join('&')}` : '';
}
