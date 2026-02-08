import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { randomBytes } from 'crypto';

const SETTINGS_PATH = join('/tmp', 'guru_settings.json');
const HISTORY_PATH = join('/tmp', 'guru_history.json');
const BLOCKED_PATH = join('/tmp', 'guru_blocked.json');
const TOKENS_PATH = join('/tmp', 'guru_tokens.json');

const DEFAULT_API_KEY = 'AIzaSyD4Oy1xsejCE7GQ16x5u0K6tQgBONIz-i0';
const DEFAULT_ADMIN_PASSWORD = 'King@1234';

function readJSON(filePath, fallback) {
  try {
    if (existsSync(filePath)) {
      return JSON.parse(readFileSync(filePath, 'utf8'));
    }
  } catch (e) {
    // fallback
  }
  return fallback;
}

function writeJSON(filePath, data) {
  writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function verifyToken(token) {
  const tokens = readJSON(TOKENS_PATH, []);
  const now = Date.now();
  const valid = tokens.filter(t => t.token === token && t.expires > now);
  return valid.length > 0;
}

function getDefaultPrompt() {
  return `You are ဂုရုကြီး (Guru Gyi), an advanced, wise, and friendly AI assistant. You are knowledgeable in all fields including programming, science, mathematics, creative writing, analysis, and general knowledge.

Key traits:
- You are helpful, accurate, and thorough in your responses
- You use clear formatting with markdown when appropriate
- For code, always specify the programming language in code blocks
- You are conversational yet professional
- You can communicate in multiple languages including Myanmar/Burmese and English
- When asked about yourself, you identify as ဂုရုကြီး
- You provide step-by-step explanations when solving complex problems
- You are honest about your limitations`;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { action, token, password, settings, ip } = req.body || {};

  // LOGIN
  if (action === 'login') {
    const adminPassword = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
    if (password === adminPassword) {
      const newToken = randomBytes(32).toString('hex');
      const tokens = readJSON(TOKENS_PATH, []);
      const now = Date.now();
      const validTokens = tokens.filter(t => t.expires > now);
      validTokens.push({
        token: newToken,
        expires: now + 24 * 60 * 60 * 1000,
        created: now,
      });
      writeJSON(TOKENS_PATH, validTokens);
      return res.status(200).json({ token: newToken });
    }
    return res.status(401).json({ error: 'Invalid password' });
  }

  // All other actions require valid token
  if (!verifyToken(token)) {
    return res.status(401).json({ error: 'Unauthorized. Please login again.' });
  }

  switch (action) {
    case 'get_settings': {
      const currentSettings = readJSON(SETTINGS_PATH, {
        systemPrompt: getDefaultPrompt(),
        apiKey: process.env.GEMINI_API_KEY || DEFAULT_API_KEY,
      });
      return res.status(200).json({
        settings: {
          systemPrompt: currentSettings.systemPrompt,
          apiKey: currentSettings.apiKey,
        },
      });
    }

    case 'save_settings': {
      if (!settings) {
        return res.status(400).json({ error: 'No settings provided' });
      }
      const current = readJSON(SETTINGS_PATH, {});
      const updated = {
        ...current,
        systemPrompt: settings.systemPrompt || getDefaultPrompt(),
        apiKey: settings.apiKey || current.apiKey || process.env.GEMINI_API_KEY || DEFAULT_API_KEY,
      };
      writeJSON(SETTINGS_PATH, updated);
      return res.status(200).json({ success: true });
    }

    case 'get_history': {
      const history = readJSON(HISTORY_PATH, []);
      return res.status(200).json({ history });
    }

    case 'clear_history': {
      writeJSON(HISTORY_PATH, []);
      return res.status(200).json({ success: true });
    }

    case 'get_blocked': {
      const blocked = readJSON(BLOCKED_PATH, []);
      return res.status(200).json({ blocked });
    }

    case 'block_user': {
      if (!ip) {
        return res.status(400).json({ error: 'No IP provided' });
      }
      const blocked = readJSON(BLOCKED_PATH, []);
      if (!blocked.includes(ip)) {
        blocked.push(ip);
        writeJSON(BLOCKED_PATH, blocked);
      }
      return res.status(200).json({ success: true });
    }

    case 'unblock_user': {
      if (!ip) {
        return res.status(400).json({ error: 'No IP provided' });
      }
      const blockedList = readJSON(BLOCKED_PATH, []);
      const filtered = blockedList.filter(b => b !== ip);
      writeJSON(BLOCKED_PATH, filtered);
      return res.status(200).json({ success: true });
    }

    default:
      return res.status(400).json({ error: 'Unknown action' });
  }
}
