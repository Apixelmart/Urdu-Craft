
import React, { useState } from 'react';
import { Type, Image as ImageIcon, Box, Sparkles, Wand2, RefreshCw, Layers, Film } from 'lucide-react';
import { generateUrduContent } from '../services/geminiService';
import { POSTER_SIZES, PosterSize } from '../types';

interface ToolsPanelProps {
  onAddText: (text: string, isUrdu: boolean) => void;
  onAddImage: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddShape: (type: 'rectangle' | 'circle') => void;
  onAddEffect: (type: 'light-leak' | 'particles' | 'vignette' | 'scanlines') => void;
  onOpenAutoWizard: () => void;
  onChangeBackground: () => void;
  onCustomSize: (width: number, height: number) => void;
  isGenerating: boolean;
  setIsGenerating: (val: boolean) => void;
}

const ToolsPanel: React.FC<ToolsPanelProps> = ({ 
  onAddText, 
  onAddImage, 
  onAddShape, 
  onAddEffect,
  onOpenAutoWizard, 
  onChangeBackground,
  onCustomSize,
  isGenerating, 
  setIsGenerating 
}) => {
  const [prompt, setPrompt] = useState('');
  const [customWidth, setCustomWidth] = useState<string>('');
  const [customHeight, setCustomHeight] = useState<string>('');
  const [showFxMenu, setShowFxMenu] = useState(false);

  const handleAiGenerate = async (type: 'headline' | 'body') => {
    if (!prompt) return;
    setIsGenerating(true);
    const content = await generateUrduContent(prompt, type);
    onAddText(content, true);
    setIsGenerating(false);
  };

  const handleApplyCustomSize = () => {
    const w = parseInt(customWidth);
    const h = parseInt(customHeight);
    if (!isNaN(w) && !isNaN(h) && w > 0 && h > 0) {
      onCustomSize(w, h);
    }
  };

  const buttonClass = "flex flex-col items-center justify-center gap-1.5 px-4 py-2 bg-white hover:bg-blue-50 text-neutral-700 hover:text-[#0066FF] rounded-xl border border-neutral-200 shadow-sm transition-all active:scale-95 min-w-[80px]";
  const labelClass = "text-[10px] font-bold uppercase tracking-wide text-center whitespace-nowrap";

  return (
    <div className="w-full bg-white border-b border-neutral-200 flex items-center px-4 py-3 gap-6 shadow-sm z-30 relative overflow-visible custom-scrollbar">
      
      {/* Brand */}
      <div className="shrink-0 pr-4 border-r border-neutral-200">
        <h1 className="text-xl font-bold tracking-tight text-[#0066FF] font-rakkas whitespace-nowrap">
            UrduCraft
        </h1>
        <p className="text-[10px] text-neutral-500 font-medium">Poster Studio</p>
      </div>

      {/* Tools Scroll Area */}
      <div className="flex items-center gap-4 flex-1 overflow-x-auto">
        
        {/* Magic Button */}
        <button 
            onClick={onOpenAutoWizard}
            className="shrink-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl shadow-[0_0_15px_rgba(0,102,255,0.4)] hover:shadow-[0_0_20px_rgba(0,102,255,0.6)] hover:scale-105 transition-all flex items-center gap-2 border border-white/20"
        >
            <Sparkles size={18} className="text-yellow-300" />
            <div className="text-left leading-tight">
                <span className="block font-bold text-xs uppercase tracking-wider">Magic</span>
                <span className="block font-bold text-sm">Auto Design</span>
            </div>
        </button>

        <div className="h-10 w-px bg-neutral-200 shrink-0 mx-2"></div>

        {/* Basic Tools */}
        <div className="flex items-center gap-2">
            <button onClick={() => onAddText("نیا متن", true)} className={buttonClass} title="Add Text">
                <Type size={18} />
                <span className={labelClass}>Add Text</span>
            </button>
            
            <label className={`${buttonClass} cursor-pointer`} title="Add Image">
                <ImageIcon size={18} />
                <span className={labelClass}>Add Image</span>
                <input type="file" accept="image/*" onChange={onAddImage} className="hidden" />
            </label>

            <button onClick={onChangeBackground} className={buttonClass} title="Change Background">
                <RefreshCw size={18} />
                <span className={labelClass}>Background</span>
            </button>

            <button onClick={() => onAddShape('rectangle')} className={buttonClass} title="Add Shape">
                <Box size={18} />
                <span className={labelClass}>Shape</span>
            </button>
            
            <div className="relative">
                <button onClick={() => setShowFxMenu(!showFxMenu)} className={`${buttonClass} ${showFxMenu ? 'bg-blue-50 border-blue-200' : ''}`} title="Advanced Effects">
                    <Film size={18} />
                    <span className={labelClass}>FX / Overlays</span>
                </button>
                
                {showFxMenu && (
                    <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-neutral-200 rounded-xl shadow-xl p-2 z-50 flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase px-2 py-1">Cinematic</span>
                        <button onClick={() => { onAddEffect('light-leak'); setShowFxMenu(false); }} className="text-left px-3 py-2 text-xs font-medium hover:bg-neutral-50 rounded-lg flex items-center gap-2"><Sparkles size={14}/> Light Leaks</button>
                        <button onClick={() => { onAddEffect('particles'); setShowFxMenu(false); }} className="text-left px-3 py-2 text-xs font-medium hover:bg-neutral-50 rounded-lg flex items-center gap-2"><Sparkles size={14}/> Floating Particles</button>
                        <span className="text-[10px] font-bold text-neutral-400 uppercase px-2 py-1 mt-1">Retro</span>
                        <button onClick={() => { onAddEffect('vignette'); setShowFxMenu(false); }} className="text-left px-3 py-2 text-xs font-medium hover:bg-neutral-50 rounded-lg flex items-center gap-2"><Layers size={14}/> Vignette</button>
                        <button onClick={() => { onAddEffect('scanlines'); setShowFxMenu(false); }} className="text-left px-3 py-2 text-xs font-medium hover:bg-neutral-50 rounded-lg flex items-center gap-2"><Layers size={14}/> Scanlines</button>
                    </div>
                )}
            </div>
        </div>

        <div className="h-10 w-px bg-neutral-200 shrink-0 mx-2"></div>

        {/* AI Writer */}
        <div className="flex items-center gap-2 bg-blue-50/50 p-1.5 rounded-xl border border-blue-100 shrink-0">
             <div className="px-2">
                <span className="text-[10px] font-bold text-blue-800 flex items-center gap-1 uppercase tracking-wide">
                    <Wand2 size={10} /> AI Writer
                </span>
             </div>
             <input 
                type="text" 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Topic..."
                className="w-32 bg-white border border-blue-200 rounded-lg px-2 py-1.5 text-xs focus:border-[#0066FF] outline-none"
            />
            <button onClick={() => handleAiGenerate('headline')} disabled={isGenerating || !prompt} className="bg-white hover:bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg text-[10px] font-bold border border-blue-200">Headline</button>
            <button onClick={() => handleAiGenerate('body')} disabled={isGenerating || !prompt} className="bg-white hover:bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg text-[10px] font-bold border border-blue-200">Body</button>
        </div>

         <div className="h-10 w-px bg-neutral-200 shrink-0 mx-2"></div>

        {/* Custom Size - Compact */}
        <div className="flex items-center gap-2 shrink-0">
            <div className="flex flex-col gap-1">
                <div className="flex gap-1">
                    <input type="number" placeholder="W" value={customWidth} onChange={(e) => setCustomWidth(e.target.value)} className="w-12 bg-neutral-50 border border-neutral-200 rounded px-1 text-xs text-center" />
                    <input type="number" placeholder="H" value={customHeight} onChange={(e) => setCustomHeight(e.target.value)} className="w-12 bg-neutral-50 border border-neutral-200 rounded px-1 text-xs text-center" />
                </div>
                 <button onClick={handleApplyCustomSize} className="bg-neutral-800 text-white text-[9px] font-bold rounded py-0.5">RESIZE</button>
            </div>
            
             <select 
                onChange={(e) => {
                    const s = POSTER_SIZES.find(ps => ps.name === e.target.value);
                    if(s) onCustomSize(s.width, s.height);
                }}
                className="bg-neutral-50 border border-neutral-200 rounded-lg px-2 py-2 text-xs text-neutral-600 outline-none w-24"
            >
                <option value="">Presets...</option>
                {POSTER_SIZES.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
            </select>
        </div>

      </div>
    </div>
  );
};

export default ToolsPanel;
