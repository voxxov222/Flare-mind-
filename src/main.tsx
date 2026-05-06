import {StrictMode, useState} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { App as CanvasApp } from './CanvasApp.tsx';
import './index.css';

function Root() {
  const [mode, setMode] = useState<'mind' | 'canvas'>('mind');
  
  return (
    <>
      {mode === 'mind' ? <App /> : <CanvasApp />}
      <button 
        onClick={() => setMode(m => m === 'mind' ? 'canvas' : 'mind')}
        className="fixed top-4 left-4 z-[99999] bg-[#02020a]/80 hover:bg-[#00ffff]/20 text-[#00ffff] px-4 py-2 rounded-md font-mono text-xs border border-[#00ffff]/50 backdrop-blur-md shadow-[0_0_10px_rgba(0,255,255,0.2)] transition-all cursor-pointer"
      >
        SWITCH TO {mode === 'mind' ? 'CLARE CANVAS' : 'CLARE MIND'}
      </button>
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
