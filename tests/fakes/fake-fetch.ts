import { FetchFn, FetchRequest, FetchResponse } from '@/infrastructure/api/http-client';

export interface RecordedRequest {
  readonly url: string;
  readonly method: string;
  readonly headers: Readonly<Record<string, string>>;
  /** The JSON body, parsed back; absent when the request had none. */
  readonly body?: unknown;
}

type Reply =
  | { readonly kind: 'respond'; readonly status: number; readonly text: string }
  | { readonly kind: 'fail'; readonly error: Error }
  | { readonly kind: 'hang' };

/**
 * The network, for the HTTP adapters: records every request and answers all of them with the scripted
 * reply (a status and body, a network failure, or no answer until the request is aborted).
 */
export class FakeFetch {
  readonly requests: RecordedRequest[] = [];
  private reply: Reply = { kind: 'respond', status: 200, text: 'null' };

  /** Answers with this status; an object body is sent as JSON, a string body as is. */
  respondWith(status: number, body: unknown = null): this {
    const text = typeof body === 'string' ? body : JSON.stringify(body);
    this.reply = { kind: 'respond', status, text };
    return this;
  }

  /** Rejects like `fetch` does when there is no network. */
  failWith(error: Error = new TypeError('Network request failed')): this {
    this.reply = { kind: 'fail', error };
    return this;
  }

  /** Never answers; rejects with an AbortError once the request's signal is aborted. */
  hang(): this {
    this.reply = { kind: 'hang' };
    return this;
  }

  get lastRequest(): RecordedRequest {
    const last = this.requests.at(-1);
    if (!last) throw new Error('No request was sent');
    return last;
  }

  readonly fetch: FetchFn = (url: string, init: FetchRequest): Promise<FetchResponse> => {
    this.requests.push({
      url,
      method: init.method,
      headers: init.headers,
      ...(init.body === undefined ? {} : { body: JSON.parse(init.body) }),
    });
    const reply = this.reply;
    switch (reply.kind) {
      case 'respond':
        return Promise.resolve({ status: reply.status, text: async () => reply.text });
      case 'fail':
        return Promise.reject(reply.error);
      case 'hang':
        return new Promise((_, reject) => {
          init.signal.addEventListener('abort', () =>
            reject(Object.assign(new Error('Aborted'), { name: 'AbortError' })),
          );
        });
    }
  };
}
