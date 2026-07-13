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

import { defineCommand } from 'citty';
import { generateUniversalApiKey } from '../keygen.js';

const FORMATS = ['json', 'text'] as const;
type OutputFormat = typeof FORMATS[number];

export default defineCommand({
  meta: {
    name: 'apikey',
    description: 'Generate a universal API key that encodes endpoint routing and connection metadata.',
  },
  args: {
    endpoint: {
      type: 'string',
      description: 'Endpoint alias or URL to bind to the key. If omitted, the default endpoint is used.',
    },
    endpoints: {
      type: 'string',
      description: 'Comma-separated aliases or URLs for candidate endpoints. The generated key will be assigned one of them.',
    },
    connection: {
      type: 'string',
      description: 'Connection tag used to link this key to a specific service, project, or code path.',
    },
    format: {
      type: 'string',
      description: 'Output format: json or text',
      default: 'json',
    },
  },
  async run({ args }) {
    const format = (args.format as string).toLowerCase();

    if (!FORMATS.includes(format as OutputFormat)) {
      console.error(JSON.stringify({
        error: `Invalid format "${args.format}". Valid formats: ${FORMATS.join(', ')}`,
      }));
      process.exitCode = 1;
      return;
    }

    const payload = generateUniversalApiKey({
      endpoint: args.endpoint as string | undefined,
      endpoints: args.endpoints as string | undefined,
      connection: args.connection as string | undefined,
    });

    if (format === 'text') {
      console.log(payload.key);
      return;
    }

    console.log(JSON.stringify(payload, null, 2));
  },
});
