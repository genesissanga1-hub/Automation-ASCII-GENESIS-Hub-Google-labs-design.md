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

import { describe, it, expect } from 'bun:test';
import { generateUniversalApiKey } from './keygen.js';

describe('generateUniversalApiKey', () => {
  it('uses the default endpoint when none is provided', () => {
    const payload = generateUniversalApiKey({ timestamp: 1700000000000 });

    expect(payload.endpoint).toBe('https://api.design.md');
    expect(payload.endpointAlias).toBe('API_DESIGN_MD');
    expect(payload.connection).toBe('UNIVERSAL');
    expect(payload.key).toMatch(/^UAK-1-API_DESIGN_MD-UNIVERSAL-[A-Za-z0-9XY]{18}$/);
  });

  it('encodes a URL endpoint and connection tag into the key', () => {
    const payload = generateUniversalApiKey({
      endpoint: 'https://api.example.com',
      connection: 'mobile',
      timestamp: 1700000000000,
    });

    expect(payload.endpoint).toBe('https://api.example.com');
    expect(payload.endpointAlias).toBe('API_EXAMPLE_COM');
    expect(payload.connection).toBe('MOBILE');
    expect(payload.key).toContain('UAK-1-API_EXAMPLE_COM-MOBILE-');
  });

  it('selects an endpoint from a list of candidates', () => {
    const payload = generateUniversalApiKey({
      endpoints: 'https://alpha.example.com,https://beta.example.com',
      connection: 'project',
      timestamp: 1700000000000,
    });

    expect(['https://alpha.example.com', 'https://beta.example.com']).toContain(payload.endpoint);
    expect(payload.selectedEndpointIndex).toBeGreaterThanOrEqual(0);
    expect(payload.selectedEndpointIndex).toBeLessThan(2);
    expect(payload.connection).toBe('PROJECT');
  });
});
