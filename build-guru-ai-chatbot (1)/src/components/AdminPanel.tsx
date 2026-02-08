import { useState, useEffect, useCallback } from 'react';
import { Lock, Key, FileText, History, ShieldBan, Save, Check, LogOut, Eye, EyeOff, Trash2, AlertCircle } from 'lucide-react';

interface AdminSettings {
  systemPrompt: string;
  apiKey: string;
}

interface HistoryEntry {
  timestamp: number;
  ip: string;
  userMessage: string;
  aiResponse: string;
}

export default function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'settings' | 'history' | 'blocked'>('settings');
  const [settings, setSettings] = useState<AdminSettings>({ systemPrompt: '', apiKey: '' });
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [blockInput, setBlockInput] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleLogin = async () => {
    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', password }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        setToken(data.token);
        setIsAuthenticated(true);
        setPassword('');
      } else {
        setLoginError(data.error || 'Invalid password');
      }
    } catch {
      setLoginError('Connection failed');
    }
    setLoginLoading(false);
  };

  const fetchData = useCallback(async (tab: string) => {
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: `get_${tab}`, token }),
      });
      const data = await res.json();
      if (tab === 'settings') setSettings(data.settings || { systemPrompt: '', apiKey: '' });
      if (tab === 'history') setHistory(data.history || []);
      if (tab === 'blocked') setBlockedUsers(data.blocked || []);
    } catch {
      // silent fail
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData(activeTab);
    }
  }, [isAuthenticated, activeTab, fetchData]);

  const saveSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save_settings', token, settings }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch {
      setStatusMsg('Failed to save');
      setTimeout(() => setStatusMsg(''), 3000);
    }
    setSaving(false);
  };

  const blockUser = async () => {
    if (!blockInput.trim()) return;
    try {
      await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'block_user', token, ip: blockInput.trim() }),
      });
      setBlockInput('');
      fetchData('blocked');
    } catch {
      // silent fail
    }
  };

  const unblockUser = async (ip: string) => {
    try {
      await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unblock_user', token, ip }),
      });
      fetchData('blocked');
    } catch {
      // silent fail
    }
  };

  const clearHistory = async () => {
    try {
      await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear_history', token }),
      });
      fetchData('history');
    } catch {
      // silent fail
    }
  };

  // Login screen
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-4">
        <div className="w-full max-w-sm animate-slide-up">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-purple/20 to-neon-pink/10 border border-neon-purple/30 mb-4">
              <Lock size={28} className="text-neon-purple" />
            </div>
            <h2 className="text-xl font-bold text-slate-200">Admin Access</h2>
            <p className="text-sm text-slate-500 mt-1">Enter admin password to continue</p>
          </div>

          <div className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              placeholder="Admin password"
              className="w-full rounded-xl bg-dark-surface border border-dark-border px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-neon-purple/40 focus:ring-1 focus:ring-neon-purple/20 transition-all"
            />
            {loginError && (
              <div className="flex items-center gap-2 text-red-400 text-sm">
                <AlertCircle size={14} />
                {loginError}
              </div>
            )}
            <button
              onClick={handleLogin}
              disabled={loginLoading || !password}
              className="w-full rounded-xl bg-gradient-to-r from-neon-purple/20 to-neon-pink/20 border border-neon-purple/30 px-4 py-3 text-sm font-medium text-neon-purple hover:from-neon-purple/30 hover:to-neon-pink/30 transition-all duration-300 disabled:opacity-40"
            >
              {loginLoading ? 'Authenticating...' : 'Login'}
            </button>
          </div>

          <p className="text-center text-[11px] text-slate-700 mt-6">
            Authorized access only. Contact admin for credentials.
          </p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'settings' as const, label: 'Settings', icon: <Key size={15} /> },
    { id: 'history' as const, label: 'History', icon: <History size={15} /> },
    { id: 'blocked' as const, label: 'Blocked', icon: <ShieldBan size={15} /> },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Admin Dashboard</h2>
          <p className="text-xs text-slate-500">Manage your ဂုရုကြီး instance</p>
        </div>
        <button
          onClick={() => { setIsAuthenticated(false); setToken(''); }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-500 hover:text-red-400 border border-dark-border hover:border-red-500/20 transition-all"
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 rounded-xl bg-dark-surface border border-dark-border">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 flex-1 justify-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-neon-purple/15 text-neon-purple border border-neon-purple/20'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
              <FileText size={14} className="text-neon-purple" />
              System Prompt
            </label>
            <textarea
              value={settings.systemPrompt}
              onChange={(e) => setSettings(s => ({ ...s, systemPrompt: e.target.value }))}
              rows={6}
              className="w-full rounded-xl bg-dark-surface border border-dark-border px-4 py-3 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-neon-purple/40 focus:ring-1 focus:ring-neon-purple/20 transition-all resize-y font-mono"
              placeholder="You are ဂုရုကြီး, a helpful AI assistant..."
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
              <Key size={14} className="text-neon-cyan" />
              Gemini API Key
            </label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={settings.apiKey}
                onChange={(e) => setSettings(s => ({ ...s, apiKey: e.target.value }))}
                className="w-full rounded-xl bg-dark-surface border border-dark-border px-4 py-3 pr-12 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-neon-cyan/40 focus:ring-1 focus:ring-neon-cyan/20 transition-all font-mono"
                placeholder="AIza..."
              />
              <button
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={saveSettings}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-neon-purple/20 to-neon-cyan/20 border border-neon-purple/30 text-sm font-medium text-slate-200 hover:from-neon-purple/30 hover:to-neon-cyan/30 transition-all duration-300 disabled:opacity-40"
            >
              {saved ? <Check size={16} className="text-green-400" /> : <Save size={16} />}
              {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Settings'}
            </button>
            {statusMsg && <span className="text-sm text-red-400">{statusMsg}</span>}
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-slate-500">{history.length} entries</span>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="flex items-center gap-1 text-xs text-red-400/60 hover:text-red-400 transition-colors"
              >
                <Trash2 size={12} />
                Clear all
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <div className="text-center py-16 text-slate-600">
              <History size={40} className="mx-auto mb-3 opacity-30" />
              <p>No chat history yet</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {history.slice().reverse().map((entry, i) => (
                <div key={i} className="rounded-xl border border-dark-border bg-dark-surface/50 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-600 font-mono">{entry.ip}</span>
                    <span className="text-[10px] text-slate-600">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-sm text-neon-cyan/70 bg-cyan-500/5 rounded-lg px-3 py-2">
                    <span className="text-[10px] uppercase text-cyan-600 block mb-1">User</span>
                    {entry.userMessage?.substring(0, 200)}
                    {(entry.userMessage?.length || 0) > 200 && '...'}
                  </div>
                  <div className="text-sm text-neon-purple/70 bg-purple-500/5 rounded-lg px-3 py-2">
                    <span className="text-[10px] uppercase text-purple-600 block mb-1">AI</span>
                    {entry.aiResponse?.substring(0, 300)}
                    {(entry.aiResponse?.length || 0) > 300 && '...'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Blocked Users Tab */}
      {activeTab === 'blocked' && (
        <div className="animate-fade-in">
          <div className="flex gap-2 mb-6">
            <input
              value={blockInput}
              onChange={(e) => setBlockInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && blockUser()}
              placeholder="IP address or session ID to block"
              className="flex-1 rounded-xl bg-dark-surface border border-dark-border px-4 py-2.5 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-red-500/40 focus:ring-1 focus:ring-red-500/20 transition-all"
            />
            <button
              onClick={blockUser}
              disabled={!blockInput.trim()}
              className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-30"
            >
              Block
            </button>
          </div>

          {blockedUsers.length === 0 ? (
            <div className="text-center py-16 text-slate-600">
              <ShieldBan size={40} className="mx-auto mb-3 opacity-30" />
              <p>No blocked users</p>
            </div>
          ) : (
            <div className="space-y-2">
              {blockedUsers.map((ip, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl border border-dark-border bg-dark-surface/50 px-4 py-3">
                  <span className="text-sm text-slate-400 font-mono">{ip}</span>
                  <button
                    onClick={() => unblockUser(ip)}
                    className="text-xs text-green-400/60 hover:text-green-400 transition-colors"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
