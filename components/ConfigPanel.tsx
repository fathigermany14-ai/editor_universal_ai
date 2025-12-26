import React from 'react';
import { GenerationConfig, ModelType, TokenUsage } from '../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { CpuIcon, SettingsIcon } from './Icon';

interface ConfigPanelProps {
  config: GenerationConfig;
  onConfigChange: (config: GenerationConfig) => void;
  tokenUsage: TokenUsage;
}

const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, onConfigChange, tokenUsage }) => {
  const handleChange = (key: keyof GenerationConfig, value: any) => {
    onConfigChange({ ...config, [key]: value });
  };

  const chartData = [
    { name: 'Prompt', tokens: tokenUsage.promptTokens },
    { name: 'Output', tokens: tokenUsage.responseTokens },
  ];

  return (
    <div className="w-80 h-full bg-shadow-900 border-l border-shadow-700 flex flex-col flex-shrink-0 overflow-y-auto">
      <div className="p-4 border-b border-shadow-700 flex items-center gap-2">
        <SettingsIcon className="text-accent-purple w-5 h-5" />
        <span className="font-mono font-bold text-shadow-100">Configuration</span>
      </div>

      <div className="p-6 space-y-8">
        
        {/* Model Selection */}
        <div className="space-y-3">
          <label className="text-xs font-mono uppercase text-shadow-400">Model Core</label>
          <div className="relative">
            <select
              value={config.model}
              onChange={(e) => handleChange('model', e.target.value)}
              className="w-full bg-shadow-800 border border-shadow-600 text-shadow-100 text-sm rounded p-2.5 focus:border-accent-cyan focus:outline-none appearance-none"
            >
              <option value={ModelType.GEMINI_FLASH}>Gemini 3 Flash (Preview)</option>
              <option value={ModelType.GEMINI_PRO}>Gemini 3 Pro (Preview)</option>
              <option value={ModelType.GEMINI_FLASH_LITE}>Gemini Flash Lite</option>
            </select>
            <div className="absolute right-3 top-3 pointer-events-none">
                <CpuIcon className="w-4 h-4 text-shadow-400" />
            </div>
          </div>
        </div>

        {/* System Instruction */}
        <div className="space-y-3">
            <label className="text-xs font-mono uppercase text-shadow-400">System Instructions</label>
            <textarea 
                className="w-full h-32 bg-shadow-800 border border-shadow-600 text-shadow-200 text-xs rounded p-2 focus:border-accent-purple focus:outline-none resize-none font-mono"
                placeholder="Define the persona of the SHΔDØW CORE..."
                value={config.systemInstruction}
                onChange={(e) => handleChange('systemInstruction', e.target.value)}
            />
        </div>

        {/* Sliders */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-xs font-mono uppercase text-shadow-400">Temperature</label>
              <span className="text-xs font-mono text-accent-cyan">{config.temperature}</span>
            </div>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={config.temperature}
              onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
              className="w-full h-1 bg-shadow-700 rounded-lg appearance-none cursor-pointer accent-accent-cyan"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-xs font-mono uppercase text-shadow-400">Top P</label>
              <span className="text-xs font-mono text-accent-cyan">{config.topP}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={config.topP}
              onChange={(e) => handleChange('topP', parseFloat(e.target.value))}
              className="w-full h-1 bg-shadow-700 rounded-lg appearance-none cursor-pointer accent-accent-cyan"
            />
          </div>

           <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-xs font-mono uppercase text-shadow-400">Top K</label>
              <span className="text-xs font-mono text-accent-cyan">{config.topK}</span>
            </div>
            <input
              type="range"
              min="1"
              max="100"
              step="1"
              value={config.topK}
              onChange={(e) => handleChange('topK', parseInt(e.target.value))}
              className="w-full h-1 bg-shadow-700 rounded-lg appearance-none cursor-pointer accent-accent-cyan"
            />
          </div>
        </div>

        {/* Visualizations */}
        <div className="space-y-3 pt-4 border-t border-shadow-700">
             <label className="text-xs font-mono uppercase text-shadow-400">Token Consumption</label>
             <div className="h-32 w-full bg-shadow-800 rounded border border-shadow-700 p-2">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <XAxis dataKey="name" tick={{fontSize: 10, fill: '#737373'}} axisLine={false} tickLine={false} />
                        <YAxis hide />
                        <Tooltip 
                            contentStyle={{backgroundColor: '#121212', border: '1px solid #404040', fontSize: '12px'}}
                            cursor={{fill: '#2d2d2d'}}
                        />
                        <Bar dataKey="tokens" fill="#00ff9d" radius={[4, 4, 0, 0]} barSize={20} />
                    </BarChart>
                </ResponsiveContainer>
             </div>
             <div className="flex justify-between text-xs font-mono text-shadow-400">
                <span>Total:</span>
                <span className="text-accent-green">{tokenUsage.totalTokens}</span>
             </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigPanel;
