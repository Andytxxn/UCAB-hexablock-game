import { z } from 'zod';
import { IAuthSession } from '@/application/ports/out/auth-session';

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
}

const defaultFetch: FetchFn = (url, init) => fetch(url, init);

/**
 * The one way the app talks to UCAB-hexablock-api: JSON in and out, and the signed-in user's token as
 * `Authorization: Bearer`. Every response body is checked against a schema before it reaches a gateway.
 */
export class HttpClient {
  private readonly fetch: FetchFn;

  constructor(
    private readonly baseUrl: string,
    private readonly session: IAuthSession,
    options: HttpClientOptions = {},
  ) {
    this.fetch = options.fetch ?? defaultFetch;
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
    const response = await this.fetch(this.baseUrl + path, {
      method,
      headers: await this.headers(body !== undefined),
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: new AbortController().signal,
    });
    return schema.parse(JSON.parse(await response.text()));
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

function queryString(query: Query): string {
  const pairs = Object.entries(query)
    .filter((entry): entry is [string, string | number] => entry[1] !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return pairs.length ? `?${pairs.join('&')}` : '';
}
