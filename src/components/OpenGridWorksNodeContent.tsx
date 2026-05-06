import React from 'react';

export const OpenGridWorksNodeContent: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col glass-morphism rounded-lg cyber-border overflow-hidden">
      <div className="h-6 bg-black/40 border-b border-white/5 flex items-center px-3 justify-between">
        <span className="text-[10px] font-mono text-neon-blue uppercase">OpenGridWorks</span>
      </div>
      <div className="flex-1 w-full bg-white/5">
        <iframe 
          src="https://opengridworks.com" 
          className="w-full h-full border-none"
          title="Open Grid Works"
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-forms"
        />
      </div>
    </div>
  );
};
