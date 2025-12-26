import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ConfigPanel from './components/ConfigPanel';
import ChatInterface from './components/ChatInterface';
import { ChatSession, GenerationConfig, Message, ModelType, TokenUsage } from './types';
import { generateResponseStream } from './services/geminiService';
import { MenuIcon } from './components/Icon';

const INITIAL_CONFIG: GenerationConfig = {
  temperature: 0.7,
  topP: 0.95,
  topK: 40,
  maxOutputTokens: 8192,
  systemInstruction: "You are SHΔDØW CORE V111, a hyper-advanced intelligence kernel functioning in a critical digital zone. Your goal is to provide deeply analytical, error-free, and creative responses. You adopt a professional, slightly mysterious 'Shadow Mode' persona. You are efficient, using code, logic, and data to solve problems directly.",
  model: ModelType.GEMINI_FLASH,
};

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [config, setConfig] = useState<GenerationConfig>(INITIAL_CONFIG);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [tokenUsage, setTokenUsage] = useState<TokenUsage>({ promptTokens: 0, responseTokens: 0, totalTokens: 0 });

  // Initialize first session if none exists
  useEffect(() => {
    if (sessions.length === 0) {
      createNewSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Protocol',
      messages: [],
      updatedAt: Date.now(),
    };
    setSessions((prev) => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    if (window.innerWidth < 768) setIsMobileMenuOpen(false);
  };

  const deleteSession = (id: string) => {
    setSessions((prev) => {
      const filtered = prev.filter(s => s.id !== id);
      if (currentSessionId === id) {
          setCurrentSessionId(filtered.length > 0 ? filtered[0].id : null);
          if (filtered.length === 0) createNewSession(); 
      }
      return filtered;
    });
  }

  const currentSession = sessions.find((s) => s.id === currentSessionId) || sessions[0];

  const updateCurrentSessionMessages = (newMessages: Message[]) => {
    if (!currentSessionId) return;
    
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id === currentSessionId) {
            // Update title based on first user message if it's "New Protocol"
            let title = session.title;
            const firstUserMsg = newMessages.find(m => m.role === 'user');
            if (session.title === 'New Protocol' && firstUserMsg) {
                title = firstUserMsg.content.slice(0, 30) + (firstUserMsg.content.length > 30 ? '...' : '');
            }
            return { ...session, messages: newMessages, updatedAt: Date.now(), title };
        }
        return session;
      })
    );
  };

  const handleSendMessage = useCallback(async (content: string) => {
    if (!currentSessionId || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    const placeholderAiMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      content: '',
      timestamp: Date.now(),
      isLoading: true,
    };

    const updatedMessages = [...(currentSession?.messages || []), userMessage, placeholderAiMessage];
    updateCurrentSessionMessages(updatedMessages);
    setIsLoading(true);

    try {
      // Mock token counting (rough estimate: 1 token ~= 4 chars)
      const inputTokens = content.length / 4;
      
      let fullResponseText = "";
      
      await generateResponseStream(
        updatedMessages.slice(0, -1), // Don't send the placeholder
        config,
        (chunk) => {
          fullResponseText += chunk;
          updateCurrentSessionMessages([
            ...(currentSession?.messages || []),
            userMessage,
            { ...placeholderAiMessage, content: fullResponseText, isLoading: true } // Keep loading true while streaming
          ]);
        }
      );

      // Final update with loading false
      updateCurrentSessionMessages([
            ...(currentSession?.messages || []),
            userMessage,
            { ...placeholderAiMessage, content: fullResponseText, isLoading: false }
      ]);
      
      const outputTokens = fullResponseText.length / 4;
      setTokenUsage(prev => ({
          promptTokens: Math.floor(prev.promptTokens + inputTokens),
          responseTokens: Math.floor(prev.responseTokens + outputTokens),
          totalTokens: Math.floor(prev.totalTokens + inputTokens + outputTokens)
      }));

    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'model',
        content: "CRITICAL ERROR: CONNECTION SEVERED. UNABLE TO REACH SHΔDØW CORE.",
        timestamp: Date.now(),
      };
       // Replace placeholder with error
       updateCurrentSessionMessages([...(currentSession?.messages || []), userMessage, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSessionId, currentSession, config, isLoading]);

  return (
    <div className="flex h-screen bg-shadow-950 text-shadow-100 font-sans overflow-hidden">
      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 bg-shadow-800 rounded border border-shadow-600 text-shadow-100"
        >
            <MenuIcon />
        </button>
      </div>

      {/* Sidebar (Responsive) */}
      <div className={`${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:relative z-40 h-full transition-transform duration-300 ease-in-out`}>
        <Sidebar
            sessions={sessions}
            currentSessionId={currentSessionId}
            onSelectSession={(id) => {
                setCurrentSessionId(id);
                setIsMobileMenuOpen(false);
            }}
            onNewSession={createNewSession}
            onDeleteSession={deleteSession}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:flex-row h-full relative">
        <ChatInterface 
            messages={currentSession?.messages || []} 
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
        />
        
        {/* Config Panel (Hidden on mobile, ideally togglable, but sticky for now on desktop) */}
        <div className="hidden lg:block h-full">
            <ConfigPanel 
                config={config} 
                onConfigChange={setConfig} 
                tokenUsage={tokenUsage}
            />
        </div>
      </div>

       {/* Overlay for mobile sidebar */}
       {isMobileMenuOpen && (
        <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
