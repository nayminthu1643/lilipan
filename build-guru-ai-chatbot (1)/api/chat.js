import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60000;
const RATE_LIMIT_MAX = 20;

const DEFAULT_API_KEY = 'AIzaSyD4Oy1xsejCE7GQ16x5u0K6tQgBONIz-i0';

function getSettings() {
  try {
    const settingsPath = join('/tmp', 'guru_settings.json');
    if (existsSync(settingsPath)) {
      const data = JSON.parse(readFileSync(settingsPath, 'utf8'));
      return {
        apiKey: data.apiKey || process.env.GEMINI_API_KEY || DEFAULT_API_KEY,
        systemPrompt: data.systemPrompt || getDefaultPrompt(),
      };
    }
  } catch (e) {
    // fallback
  }
  return {
    apiKey: process.env.GEMINI_API_KEY || DEFAULT_API_KEY,
    systemPrompt: getDefaultPrompt(),
  };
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

function getBlocked() {
  try {
    const blockedPath = join('/tmp', 'guru_blocked.json');
    if (existsSync(blockedPath)) {
      return JSON.parse(readFileSync(blockedPath, 'utf8'));
    }
  } catch (e) {
    // fallback
  }
  return [];
}

function saveHistory(ip, userMessage, aiResponse) {
  try {
    const historyPath = join('/tmp', 'guru_history.json');
    let history = [];
    if (existsSync(historyPath)) {
      history = JSON.parse(readFileSync(historyPath, 'utf8'));
    }
    history.push({
      timestamp: Date.now(),
      ip: ip || 'unknown',
      userMessage,
      aiResponse,
    });
    if (history.length > 500) {
      history = history.slice(-500);
    }
    writeFileSync(historyPath, JSON.stringify(history, null, 2));
  } catch (e) {
    // silent
  }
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

  const ip = req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';

  // Rate limiting
  const now = Date.now();
  const userRequests = rateLimitMap.get(ip) || [];
  const recentRequests = userRequests.filter(t => now - t < RATE_LIMIT_WINDOW);

  if (recentRequests.length >= RATE_LIMIT_MAX) {
    return res.status(429).json({
      error: 'Too many requests. Please wait a moment before trying again.',
    });
  }

  recentRequests.push(now);
  rateLimitMap.set(ip, recentRequests);

  // Check blocked
  const blocked = getBlocked();
  if (blocked.includes(ip)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const settings = getSettings();

  if (!settings.apiKey) {
    return res.status(500).json({
      error: 'AI service is not configured. Please set the GEMINI_API_KEY.',
    });
  }

  const { messages } = req.body || {};

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'No messages provided.' });
  }

  // Build Gemini API request
  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  try {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${settings.apiKey}`;

    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: {
          parts: [{ text: settings.systemPrompt }],
        },
        generationConfig: {
          temperature: 0.7,
          topP: 0.95,
          topK: 40,
          maxOutputTokens: 8192,
        },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
        ],
      }),
    });

    const data = await geminiResponse.json();

    if (data.error) {
      console.error('Gemini API error:', data.error);
      return res.status(500).json({
        error: data.error.message || 'AI service error. Please try again.',
      });
    }

    const text =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      'I apologize, but I was unable to generate a response. Please try again.';

    // Save to history
    const lastUserMsg = messages[messages.length - 1]?.content || '';
    saveHistory(ip, lastUserMsg, text);

    return res.status(200).json({ response: text });
  } catch (error) {
    console.error('Chat API error:', error);
    return res.status(500).json({
      error: 'Failed to connect to AI service. Please check your connection and try again.',
    });
  }
}
