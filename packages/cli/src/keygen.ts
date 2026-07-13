// Copyright 2026 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     https://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import { createHash, randomBytes } from 'node:crypto';

export interface UniversalApiKeyOptions {
  endpoint?: string;
  endpoints?: string;
  connection?: string;
  timestamp?: number;
}

export interface UniversalApiKeyPayload {
  key: string;
  endpoint: string;
  endpointAlias: string;
  connection: string;
  selectedEndpointIndex: number;
  generatedAt: string;
}

const DEFAULT_ENDPOINT = 'https://api.design.md';
const DEFAULT_ENDPOINT_ALIAS = 'DEFAULT';
const DEFAULT_CONNECTION = 'UNIVERSAL';
const PREFIX = 'UAK';
const VERSION = '1';

function parseEndpointCandidates(endpoints?: string): string[] {
  if (!endpoints) return [];
  return endpoints
    .split(',')
    .map((candidate) => candidate.trim())
    .filter(Boolean);
}

function isUrl(candidate: string): boolean {
  try {
    new URL(candidate);
    return true;
  } catch {
    return false;
  }
}

function sanitizeTag(value: string, fallback: string): string {
  const sanitized = value
    .normalize('NFKD')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 10)
    .toUpperCase();

  return sanitized || fallback;
}

function endpointAlias(endpoint: string): string {
  if (isUrl(endpoint)) {
    try {
      const url = new URL(endpoint);
      return sanitizeTag(url.hostname.replace(/\./g, '_'), DEFAULT_ENDPOINT_ALIAS);
    } catch {
      return sanitizeTag(endpoint, DEFAULT_ENDPOINT_ALIAS);
    }
  }

  return sanitizeTag(endpoint, DEFAULT_ENDPOINT_ALIAS);
}

function selectEndpoint(endpoints: string[], seed: string) {
  if (endpoints.length === 1) {
    return { endpoint: endpoints[0], selectedEndpointIndex: 0 };
  }

  const digest = createHash('sha256').update(seed).digest();
  const index = digest[0] % endpoints.length;
  return { endpoint: endpoints[index], selectedEndpointIndex: index };
}

function makeRandomId(): string {
  return randomBytes(12)
    .toString('base64url')
    .slice(0, 18)
    .replace(/_/g, 'X')
    .replace(/-/g, 'Y');
}

export function generateUniversalApiKey(options: UniversalApiKeyOptions = {}): UniversalApiKeyPayload {
  const { endpoint, endpoints, connection, timestamp = Date.now() } = options;
  const candidates = parseEndpointCandidates(endpoints);

  if (endpoint?.trim()) {
    candidates.unshift(endpoint.trim());
  }

  const uniqueEndpoints = [...new Set(candidates.filter(Boolean))];
  const resolvedEndpoints = uniqueEndpoints.length > 0 ? uniqueEndpoints : [DEFAULT_ENDPOINT];
  const randomId = makeRandomId();
  const seed = `${timestamp}:${resolvedEndpoints.join(',')}:${connection ?? ''}:${randomId}`;
  const selection = selectEndpoint(resolvedEndpoints, seed);
  const endpointValue = selection.endpoint;
  const endpointTag = endpointAlias(endpointValue);
  const connectionTag = connection
    ? sanitizeTag(connection, DEFAULT_CONNECTION)
    : DEFAULT_CONNECTION;
  const key = [PREFIX, VERSION, endpointTag, connectionTag, randomId].join('-');

  return {
    key,
    endpoint: endpointValue,
    endpointAlias: endpointTag,
    connection: connectionTag,
    selectedEndpointIndex: selection.selectedEndpointIndex,
    generatedAt: new Date(timestamp).toISOString(),
  };
}
