#!/usr/bin/env -S deno run --allow-env --allow-read --allow-net

import OpenAI from 'npm:openai';

const cert = await Deno.readTextFile(requiredEnv('OPENAI_MTLS_CERT_PATH'));
const key = await Deno.readTextFile(requiredEnv('OPENAI_MTLS_KEY_PATH'));
const httpClient = Deno.createHttpClient({ cert, key });

const client = new OpenAI({
  apiKey: requiredEnv('OPENAI_API_KEY'),
  baseURL: Deno.env.get('OPENAI_BASE_URL') ?? 'https://mtls.api.openai.com/v1',
  fetch: (input, init) => fetch(input, { ...init, client: httpClient }),
  fetchOptions: {
    redirect: 'manual',
  },
});

try {
  const models = await client.models.list();
  console.log('mTLS request succeeded; received ' + models.data.length + ' models.');
} finally {
  httpClient.close();
}

function requiredEnv(name) {
  const value = Deno.env.get(name);
  if (!value) throw new Error('Missing required environment variable: ' + name);
  return value;
}
