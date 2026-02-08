export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface AdminSettings {
  systemPrompt: string;
  apiKey: string;
}

export interface HistoryEntry {
  timestamp: number;
  ip: string;
  userMessage: string;
  aiResponse: string;
}
