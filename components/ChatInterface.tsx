import React, { useEffect, useRef, useState } from 'react';
import { Message } from '../types';
import { SendIcon } from './Icon';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  isLoading: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input);
    setInput('');
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInputResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInput(e.target.value);
      e.target.style.height = 'auto';
      e.target.style.height = `${e.target.scrollHeight}px`;
  }

  return (
    <div className="flex-1 h-full flex flex-col bg-shadow-950 relative overflow-hidden">
        {/* Background Grid Pattern */}
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" 
             style={{
                 backgroundImage: `radial-gradient(#2d2d2d 1px, transparent 1px)`,
                 backgroundSize: '20px 20px'
             }}>
        </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 z-10">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-shadow-400 opacity-50">
             <div className="text-6xl mb-4 grayscale">Ø</div>
             <p className="font-mono text-sm tracking-widest">SYSTEM READY. AWAITING INPUT.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-4 font-mono text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-shadow-800 text-shadow-100 border border-shadow-600'
                    : 'bg-transparent text-shadow-200 border-l-2 border-accent-purple pl-4'
                }`}
              >
                 {msg.role === 'model' && (
                    <div className="text-[10px] text-accent-purple mb-1 font-bold uppercase tracking-wider">
                        SHΔDØW CORE
                    </div>
                 )}
                 {msg.role === 'user' && (
                    <div className="text-[10px] text-shadow-400 mb-1 font-bold uppercase tracking-wider text-right">
                        OPERATOR
                    </div>
                 )}
                <div className="whitespace-pre-wrap">{msg.content}</div>
                {msg.isLoading && (
                    <span className="inline-block w-2 h-4 ml-1 bg-accent-cyan animate-pulse"></span>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 md:p-6 bg-shadow-900 border-t border-shadow-700 z-20">
        <div className="relative max-w-4xl mx-auto">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInputResize}
            onKeyDown={handleKeyDown}
            placeholder="Enter command or prompt..."
            rows={1}
            className="w-full bg-shadow-800 text-shadow-100 rounded-lg pl-4 pr-12 py-3 border border-shadow-600 focus:border-accent-cyan focus:outline-none focus:ring-1 focus:ring-accent-cyan resize-none font-mono text-sm overflow-hidden"
            style={{ minHeight: '48px', maxHeight: '200px' }}
          />
          <button
            onClick={() => handleSubmit()}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 bottom-2 p-2 text-shadow-400 hover:text-accent-cyan disabled:opacity-50 disabled:hover:text-shadow-400 transition-colors"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="text-center mt-2">
             <span className="text-[10px] text-shadow-500 font-mono">SHΔDØW CORE // ACCESS LEVEL: ADMIN</span>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
