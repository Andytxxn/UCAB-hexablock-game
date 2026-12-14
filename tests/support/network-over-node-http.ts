import { request } from 'node:http';

import { FetchFn } from '@/infrastructure/api/http-client';

/**
 * The real network for the contract tests: sends the request the app's HTTP client built with Node's own
 * `http`. Jest cannot use the app's `fetch` for it: the Expo preset replaces the global `fetch` with
 * expo/fetch, whose native module is a stub there.
 */
export const networkOverNodeHttp: FetchFn = (url, { method, headers, body, signal }) =>
  new Promise((resolve, reject) => {
    const sending = request(url, { method, headers, signal }, (response) => {
      const chunks: Buffer[] = [];
      response.on('data', (chunk: Buffer) => chunks.push(chunk));
      response.on('end', () =>
        resolve({
          status: response.statusCode ?? 0,
          text: async () => Buffer.concat(chunks).toString('utf8'),
        }),
      );
    });
    sending.on('error', reject);
    sending.end(body);
  });
