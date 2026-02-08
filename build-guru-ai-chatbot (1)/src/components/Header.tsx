import { useState } from 'react';
import { Settings, Menu, X } from 'lucide-react';

interface HeaderProps {
  onAdminClick: () => void;
  showAdmin: boolean;
  onBackToChat: () => void;
}

export default function Header({ onAdminClick, showAdmin, onBackToChat }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="glass-effect sticky top-0 z-50 border-b border-dark-border">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <button
          onClick={showAdmin ? onBackToChat : undefined}
          className="flex items-center gap-3 group"
        >
          {/* Logo SVG */}
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-neon-cyan/20 blur-lg group-hover:bg-neon-cyan/30 transition-all duration-500" />
            <svg
              width="40"
              height="40"
              viewBox="0 0 100 100"
              className="relative animate-float"
            >
              <defs>
                <radialGradient id="logoGrad" cx="50%" cy="40%" r="50%">
                  <stop offset="0%" stopColor="#00f0ff" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </radialGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <circle cx="50" cy="50" r="45" fill="#0a0a2e" stroke="url(#logoGrad)" strokeWidth="2.5" />
              {/* Brain outline */}
              <ellipse cx="50" cy="42" rx="26" ry="22" fill="none" stroke="#00f0ff" strokeWidth="1.8" opacity="0.7" filter="url(#glow)" />
              {/* Center eye/core */}
              <circle cx="50" cy="42" r="7" fill="rgba(0,240,255,0.3)" stroke="#00f0ff" strokeWidth="1" />
              <circle cx="50" cy="42" r="3.5" fill="#00f0ff" opacity="0.9" />
              <circle cx="50" cy="42" r="1.5" fill="white" />
              {/* Neural connections */}
              <circle cx="32" cy="36" r="2.5" fill="#8b5cf6" opacity="0.7" />
              <circle cx="68" cy="36" r="2.5" fill="#8b5cf6" opacity="0.7" />
              <circle cx="38" cy="52" r="2" fill="#8b5cf6" opacity="0.5" />
              <circle cx="62" cy="52" r="2" fill="#8b5cf6" opacity="0.5" />
              <circle cx="50" cy="22" r="2" fill="#00f0ff" opacity="0.5" />
              {/* Smile */}
              <path d="M34 68 Q50 58 66 68" stroke="#8b5cf6" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />
              {/* Connection lines */}
              <line x1="36" y1="38" x2="43" y2="40" stroke="#8b5cf6" strokeWidth="0.8" opacity="0.4" />
              <line x1="64" y1="38" x2="57" y2="40" stroke="#8b5cf6" strokeWidth="0.8" opacity="0.4" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-neon-cyan to-neon-purple bg-clip-text text-transparent glow-text-cyan">
              ဂုရုကြီး
            </h1>
            <p className="text-[10px] text-slate-500 tracking-widest uppercase">AI Assistant</p>
          </div>
        </button>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-3">
          {showAdmin ? (
            <button
              onClick={onBackToChat}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm text-slate-300 hover:text-neon-cyan border border-dark-border hover:border-neon-cyan/30 transition-all duration-300"
            >
              ← Back to Chat
            </button>
          ) : (
            <button
              onClick={onAdminClick}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-slate-500 hover:text-neon-purple border border-transparent hover:border-neon-purple/30 transition-all duration-300"
              title="Admin Panel"
            >
              <Settings size={16} />
              <span className="text-xs">Admin</span>
            </button>
          )}
        </div>

        {/* Mobile menu */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="sm:hidden text-slate-400 hover:text-neon-cyan transition-colors p-2"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="sm:hidden border-t border-dark-border animate-fade-in">
          <div className="px-4 py-3 space-y-2">
            {showAdmin ? (
              <button
                onClick={() => { onBackToChat(); setMenuOpen(false); }}
                className="flex w-full items-center gap-2 rounded-lg px-4 py-2.5 text-sm text-slate-300 hover:text-neon-cyan hover:bg-dark-hover transition-all"
              >
                ← Back to Chat
              </button>
            ) : (
              <button
                onClick={() => { onAdminClick(); setMenuOpen(false); }}
                className="flex w-full items-center gap-2 rounded-lg px-4 py-2.5 text-sm text-slate-400 hover:text-neon-purple hover:bg-dark-hover transition-all"
              >
                <Settings size={16} />
                Admin Panel
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
