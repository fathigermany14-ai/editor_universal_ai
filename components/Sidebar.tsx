import React from 'react';
import { PlusIcon, TerminalIcon, TrashIcon } from './Icon';
import { ChatSession } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  sessions, 
  currentSessionId, 
  onSelectSession, 
  onNewSession,
  onDeleteSession
}) => {
  return (
    <div className="w-64 h-full bg-shadow-900 border-r border-shadow-700 flex flex-col flex-shrink-0">
      <div className="p-4 border-b border-shadow-700 flex items-center gap-2">
        <TerminalIcon className="text-accent-cyan w-6 h-6" />
        <span className="font-mono font-bold text-shadow-100 tracking-wider">ØMNI-TERM</span>
      </div>

      <div className="p-4">
        <button
          onClick={onNewSession}
          className="w-full flex items-center justify-center gap-2 bg-shadow-800 hover:bg-shadow-700 text-shadow-100 font-medium py-2 px-4 rounded border border-shadow-600 transition-all duration-200 group"
        >
          <PlusIcon className="w-4 h-4 text-accent-green group-hover:scale-110 transition-transform" />
          <span>New Protocol</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        <div className="px-2 py-2 text-xs font-mono text-shadow-400 uppercase tracking-widest">
          Active Logs
        </div>
        {sessions.map((session) => (
          <div
            key={session.id}
            className={`group flex items-center justify-between p-2 rounded cursor-pointer transition-colors ${
              session.id === currentSessionId
                ? 'bg-shadow-800 text-accent-cyan border-l-2 border-accent-cyan'
                : 'text-shadow-300 hover:bg-shadow-800 hover:text-shadow-100'
            }`}
            onClick={() => onSelectSession(session.id)}
          >
            <div className="truncate text-sm font-mono flex-1 pr-2">
              {session.title || 'Untitled Session'}
            </div>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                }}
                className="opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity"
            >
                <TrashIcon className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-shadow-700 text-xs text-shadow-500 font-mono text-center">
        SHΔDØW CORE v1.1.1
        <br />
        <span className="text-[10px] opacity-50">System Status: ONLINE</span>
      </div>
    </div>
  );
};

export default Sidebar;
