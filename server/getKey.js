'use strict';

const fs = require('node:fs');
const path = require('node:path');

const cache = {
  apiKey: null,
  expiresAt: 0,
};

class MindDoKeyError extends Error {
  constructor(message, fix) {
    super(message);
    this.name = 'MindDoKeyError';
    this.fix = fix;
  }
}

function readLocalEnv() {
  const envPath = path.resolve(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return {};

  return Object.fromEntries(
    fs.readFileSync(envPath, 'utf8')
      .split(/\r?\n/)
      .filter((line) => line && !line.trim().startsWith('#'))
      .map((line) => {
        const separator = line.indexOf('=');
        if (separator < 0) return [line.trim(), ''];
        return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
      }),
  );
}

function expiryTime(value) {
  if (typeof value === 'number') {
    return value < 1e12 ? value * 1000 : value;
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function readConfiguration() {
  const isVercel = process.env.VERCEL === '1' || process.env.VERCEL === 'true';
  if (isVercel || process.env.NODE_ENV === 'production') {
    return {
      keygenUrl: process.env.KEYGEN_URL,
      keygenToken: process.env.KEYGEN_TOKEN,
    };
  }

  const localEnv = readLocalEnv();
  return {
    keygenUrl: process.env.KEYGEN_URL || localEnv.KEYGEN_URL,
    keygenToken: process.env.KEYGEN_TOKEN || localEnv.KEYGEN_TOKEN,
  };
}

/**
 * Get a MindDo API key for the server.
 *
 * The key is cached until expiresAt. If OpenAI rejects the key, the server
 * should call getKey({ forceRefresh: true }) once and retry the AI request once.
 * The page/app should receive only the AI response, never this key.
 */
async function getKey({ forceRefresh = false } = {}) {
  const { keygenUrl, keygenToken } = readConfiguration();
  const isVercel = process.env.VERCEL === '1' || process.env.VERCEL === 'true';

  if (!keygenUrl || keygenUrl === 'paste-here' || !keygenToken || keygenToken === 'paste-here') {
    throw new MindDoKeyError(
      'The AI connection is not configured yet.',
      isVercel
        ? 'Add KEYGEN_URL and KEYGEN_TOKEN as Vercel environment variables.'
        : 'Fill in KEYGEN_URL and KEYGEN_TOKEN in the server .env file.',
    );
  }

  if (!forceRefresh && cache.apiKey && cache.expiresAt > Date.now()) {
    return cache.apiKey;
  }

  let response;
  let body;
  try {
    response = await fetch(`${keygenUrl.replace(/\/$/, '')}/api/lookup-key`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${keygenToken}`,
        Accept: 'application/json',
      },
    });
    body = await response.json();
  } catch (error) {
    const fix = 'Check the MindDo URL, network connection, and server logs.';
    console.error(fix);
    throw new MindDoKeyError('The AI connection could not be reached.', fix);
  }

  if (!response.ok || body?.error) {
    const message = body?.error?.message || `MindDo returned HTTP ${response.status}.`;
    const fix = body?.error?.fix || 'Check the MindDo settings and server logs.';
    console.error(fix);
    throw new MindDoKeyError(message, fix);
  }

  if (!body?.apiKey || !body?.expiresAt) {
    const fix = 'Ask MindDo to return both apiKey and expiresAt.';
    console.error(fix);
    throw new MindDoKeyError('MindDo returned an incomplete key response.', fix);
  }

  cache.apiKey = body.apiKey;
  cache.expiresAt = expiryTime(body.expiresAt);
  return cache.apiKey;
}

module.exports = { getKey, MindDoKeyError };
