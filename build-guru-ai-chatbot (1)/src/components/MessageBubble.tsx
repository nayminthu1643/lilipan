import { useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Share2, User, Sparkles } from 'lucide-react';
import type { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

function CodeBlock({ children, className }: { children: ReactNode; className?: string }) {
  const [copied, setCopied] = useState(false);
  const language = className?.replace('language-', '') || '';
  const codeText = String(children).replace(/\n$/, '');

  const handleCopy = async () => {
    await navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group my-3 rounded-xl overflow-hidden border border-dark-border">
      {/* Code header */}
      <div className="flex items-center justify-between bg-[#0d0d25] px-4 py-2 border-b border-dark-border">
        <span className="text-xs text-slate-500 font-mono uppercase tracking-wider">
          {language || 'code'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-neon-cyan transition-all duration-200 px-2 py-1 rounded-md hover:bg-white/5"
        >
          {copied ? (
            <>
              <Check size={13} className="text-green-400" />
              <span className="text-green-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>
      {/* Code content */}
      <pre className="overflow-x-auto p-4 bg-[#080818] text-sm leading-relaxed">
        <code className="text-slate-300 font-mono text-[13px]">{codeText}</code>
      </pre>
    </div>
  );
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const shareText = `ဂုရုကြီး AI:\n\n${message.content}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ဂုရုကြီး AI Response',
          text: shareText,
        });
      } catch {
        // user cancelled
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  return (
    <div className={`animate-slide-up flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex gap-3 max-w-[88%] sm:max-w-[78%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 mt-1 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser
            ? 'bg-gradient-to-br from-cyan-500/20 to-cyan-600/10 border border-cyan-500/30'
            : 'bg-gradient-to-br from-purple-500/20 to-purple-600/10 border border-purple-500/30'
        }`}>
          {isUser ? (
            <User size={14} className="text-neon-cyan" />
          ) : (
            <Sparkles size={14} className="text-neon-purple" />
          )}
        </div>

        {/* Message content */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <span className={`text-[11px] font-medium tracking-wide uppercase ${
            isUser ? 'text-cyan-400/60 text-right' : 'text-purple-400/60'
          }`}>
            {isUser ? 'You' : 'ဂုရုကြီး'}
          </span>

          <div className={`rounded-2xl px-4 py-3 ${isUser ? 'message-user' : 'message-ai'}`}>
            {isUser ? (
              <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{message.content}</p>
            ) : (
              <div className="markdown-content text-slate-300 leading-relaxed">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ className, children, ...props }) {
                      const isBlock = className?.startsWith('language-') ||
                        (typeof children === 'string' && children.includes('\n'));
                      if (isBlock) {
                        return <CodeBlock className={className}>{children}</CodeBlock>;
                      }
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    },
                    pre({ children }) {
                      return <>{children}</>;
                    },
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )}
          </div>

          {/* Action buttons for AI messages */}
          {!isUser && (
            <div className="flex items-center gap-1 ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ opacity: 1 }}>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] text-slate-500 hover:text-neon-cyan hover:bg-cyan-500/5 border border-transparent hover:border-cyan-500/20 transition-all duration-200"
              >
                {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] text-slate-500 hover:text-neon-purple hover:bg-purple-500/5 border border-transparent hover:border-purple-500/20 transition-all duration-200"
              >
                {shared ? <Check size={12} className="text-green-400" /> : <Share2 size={12} />}
                {shared ? 'Copied link' : 'Share'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
