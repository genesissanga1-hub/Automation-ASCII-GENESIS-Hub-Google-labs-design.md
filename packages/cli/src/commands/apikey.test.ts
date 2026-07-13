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

import { describe, it, expect, beforeEach, afterEach, spyOn } from 'bun:test';
import apikeyCommand from './apikey.js';

describe('apikey command', () => {
  let logSpy: any;

  beforeEach(() => {
    logSpy = spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
  });

  it('generates a JSON payload by default', async () => {
    await apikeyCommand.run!({
      args: {
        endpoint: 'https://api.example.com',
        connection: 'mobile',
      },
    } as any);

    expect(logSpy.mock.calls.length).toBe(1);
    const output = JSON.parse(logSpy.mock.calls[0][0]);
    expect(output.key).toContain('UAK-1-API_EXAMPLE_COM-MOBILE-');
    expect(output.endpoint).toBe('https://api.example.com');
    expect(output.connection).toBe('MOBILE');
    expect(output.endpointAlias).toBe('API_EXAMPLE_COM');
  });

  it('chooses an endpoint from a provided list', async () => {
    await apikeyCommand.run!({
      args: {
        endpoints: 'https://alpha.example.com,https://beta.example.com',
        connection: 'project',
        format: 'json',
      },
    } as any);

    expect(logSpy.mock.calls.length).toBe(1);
    const output = JSON.parse(logSpy.mock.calls[0][0]);
    expect(['https://alpha.example.com', 'https://beta.example.com']).toContain(output.endpoint);
    expect(output.connection).toBe('PROJECT');
  });

  it('outputs a plain text key when format=text is passed', async () => {
    await apikeyCommand.run!({
      args: {
        endpoint: 'https://api.example.com',
        connection: 'mobile',
        format: 'text',
      },
    } as any);

    expect(logSpy.mock.calls.length).toBe(1);
    const output = logSpy.mock.calls[0][0];
    expect(output).toMatch(/^UAK-1-API_EXAMPLE_COM-MOBILE-/);
  });
});
