import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Sparkles, Zap, Brain, MessageSquare, Trash2 } from 'lucide-react';
import MessageBubble from './MessageBubble';
import type { Message } from '../types';

const WELCOME_SUGGESTIONS = [
  { icon: <Brain size={18} />, text: 'Explain quantum computing simply' },
  { icon: <Zap size={18} />, text: 'Write a Python web scraper' },
  { icon: <MessageSquare size={18} />, text: 'Help me write a professional email' },
  { icon: <Sparkles size={18} />, text: 'Create a creative short story' },
];

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleAutoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const target = e.target;
    target.style.height = 'auto';
    target.style.height = Math.min(target.scrollHeight, 200) + 'px';
    setInput(target.value);
  };

  const sendMessage = async (text?: string) => {
    const messageText = (text || input).trim();
    if (!messageText || isLoading) return;

    setError(null);

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: messageText,
      timestamp: Date.now(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      const aiMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.response,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in">
              {/* Welcome logo */}
              <div className="relative mb-8">
                <div className="absolute inset-0 rounded-full bg-neon-purple/10 blur-3xl scale-150" />
                <svg
                  width="80"
                  height="80"
                  viewBox="0 0 100 100"
                  className="relative animate-float"
                >
                  <defs>
                    <radialGradient id="welcomeGrad" cx="50%" cy="40%" r="50%">
                      <stop offset="0%" stopColor="#00f0ff" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </radialGradient>
                  </defs>
                  <circle cx="50" cy="50" r="45" fill="#0a0a2e" stroke="url(#welcomeGrad)" strokeWidth="2" />
                  <ellipse cx="50" cy="42" rx="26" ry="22" fill="none" stroke="#00f0ff" strokeWidth="1.5" opacity="0.6" />
                  <circle cx="50" cy="42" r="7" fill="rgba(0,240,255,0.2)" stroke="#00f0ff" strokeWidth="1" />
                  <circle cx="50" cy="42" r="3" fill="#00f0ff" opacity="0.9" />
                  <circle cx="50" cy="42" r="1.5" fill="white" />
                  <circle cx="32" cy="36" r="2.5" fill="#8b5cf6" opacity="0.6" />
                  <circle cx="68" cy="36" r="2.5" fill="#8b5cf6" opacity="0.6" />
                  <path d="M34 68 Q50 58 66 68" stroke="#8b5cf6" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
                </svg>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-neon-cyan via-white to-neon-purple bg-clip-text text-transparent mb-3">
                ဂုရုကြီး
              </h2>
              <p className="text-slate-500 text-sm sm:text-base mb-10 text-center max-w-md">
                Your intelligent AI assistant. Ask me anything — I'm here to help with code, creativity, analysis, and more.
              </p>

              {/* Suggestion cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                {WELCOME_SUGGESTIONS.map((suggestion, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(suggestion.text)}
                    className="flex items-center gap-3 p-4 rounded-xl border border-dark-border bg-dark-surface/50 hover:bg-dark-hover hover:border-neon-purple/30 transition-all duration-300 text-left group"
                  >
                    <div className="text-neon-purple/50 group-hover:text-neon-purple transition-colors">
                      {suggestion.icon}
                    </div>
                    <span className="text-sm text-slate-400 group-hover:text-slate-200 transition-colors">
                      {suggestion.text}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map(message => (
                <MessageBubble key={message.id} message={message} />
              ))}

              {/* Typing indicator */}
              {isLoading && (
                <div className="flex justify-start animate-slide-up">
                  <div className="flex gap-3 max-w-[78%]">
                    <div className="flex-shrink-0 mt-1 w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-purple-500/20 to-purple-600/10 border border-purple-500/30">
                      <Sparkles size={14} className="text-neon-purple animate-spin-slow" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[11px] font-medium tracking-wide uppercase text-purple-400/60">
                        ဂုရုကြီး
                      </span>
                      <div className="rounded-2xl px-5 py-4 message-ai shimmer-bg">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-purple-300/70">thinking</span>
                          <div className="flex gap-1">
                            <span className="typing-dot w-1.5 h-1.5 rounded-full bg-neon-purple inline-block" />
                            <span className="typing-dot w-1.5 h-1.5 rounded-full bg-neon-purple inline-block" />
                            <span className="typing-dot w-1.5 h-1.5 rounded-full bg-neon-purple inline-block" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Error message */}
              {error && (
                <div className="flex justify-center animate-slide-up">
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm max-w-md">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{error}</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input area */}
      <div className="border-t border-dark-border bg-dark-bg/80 backdrop-blur-lg">
        <div className="mx-auto max-w-3xl px-4 py-4">
          {messages.length > 0 && (
            <div className="flex justify-end mb-2">
              <button
                onClick={clearChat}
                className="flex items-center gap-1 text-[11px] text-slate-600 hover:text-red-400 transition-colors px-2 py-1 rounded-md hover:bg-red-500/5"
              >
                <Trash2 size={11} />
                Clear chat
              </button>
            </div>
          )}
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={handleAutoResize}
                onKeyDown={handleKeyDown}
                placeholder="Ask ဂုရုကြီး anything..."
                disabled={isLoading}
                rows={1}
                className="w-full resize-none rounded-2xl bg-dark-surface border border-dark-border px-5 py-3.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-neon-purple/40 focus:ring-1 focus:ring-neon-purple/20 transition-all duration-300 disabled:opacity-50"
                style={{ maxHeight: '200px' }}
              />
            </div>
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              className="btn-neon flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 border border-neon-cyan/30 text-neon-cyan hover:from-neon-cyan/30 hover:to-neon-purple/30 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:shadow-none"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" />
              ) : (
                <Send size={18} />
              )}
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-700 mt-3">
            ဂုရုကြီး can make mistakes. Consider verifying important information.
          </p>
        </div>
      </div>
    </div>
  );
}
