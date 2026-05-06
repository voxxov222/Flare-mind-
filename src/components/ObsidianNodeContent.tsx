import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

interface Plugin {
  id: string;
  name: string;
  author: string;
  description: string;
  repo: string;
}

export const ObsidianNodeContent: React.FC = () => {
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch('/community-plugins.json')
      .then((res) => res.json())
      .then((data) => setPlugins(data))
      .catch((err) => console.error('Failed to load Obsidian plugins:', err));
  }, []);

  const filteredPlugins = plugins.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.author.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 50); // limit to 50 for performance

  return (
    <div className="w-full h-full flex flex-col glass-morphism rounded-lg cyber-border overflow-hidden">
      <div className="h-8 bg-black/40 border-b border-white/5 flex items-center px-3 gap-2">
        <Search size={14} className="text-neon-blue" />
        <input
          type="text"
          placeholder="Search Obsidian plugins..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent border-none outline-none text-xs w-full text-white placeholder-gray-500 font-mono"
        />
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2 pointer-events-auto custom-scrollbar">
        {filteredPlugins.map((plugin) => (
          <div key={plugin.id} className="p-2 bg-white/5 rounded border border-white/5 hover:border-neon-blue/30 transition-colors">
            <h4 className="text-sm font-bold text-neon-blue truncate">{plugin.name}</h4>
            <p className="text-xs text-gray-400 mt-1 line-clamp-2">{plugin.description}</p>
            <div className="flex justify-between items-center mt-2">
              <span className="text-[10px] text-gray-500 font-mono truncate">{plugin.author}</span>
              <a
                href={`https://github.com/${plugin.repo}`}
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-emerald-400 hover:underline"
              >
                View Repo
              </a>
            </div>
          </div>
        ))}
        {filteredPlugins.length === 0 && (
          <div className="text-center text-gray-500 text-xs py-4">No plugins found</div>
        )}
      </div>
    </div>
  );
};
