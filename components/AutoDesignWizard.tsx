import React, { useState } from 'react';
import { POSTER_SIZES, PosterSize, COLOR_PALETTES, ColorPalette, DESIGN_STYLES, DesignStyle, BACKGROUND_STYLES, BackgroundStyle } from '../types';
import { X, Check, Wand2, LayoutTemplate, Palette, Type, ChevronRight, ChevronLeft, Image as ImageIcon } from 'lucide-react';

interface AutoDesignWizardProps {
  onClose: () => void;
  onGenerate: (data: {
    topic: string;
    size: PosterSize;
    palette: ColorPalette;
    style: DesignStyle;
    bgStyle: BackgroundStyle;
  }) => void;
  isGenerating: boolean;
}

const AutoDesignWizard: React.FC<AutoDesignWizardProps> = ({ onClose, onGenerate, isGenerating }) => {
  const [step, setStep] = useState(1);
  const [topic, setTopic] = useState('');
  const [selectedSize, setSelectedSize] = useState<PosterSize>(POSTER_SIZES[0]);
  const [selectedStyle, setSelectedStyle] = useState<DesignStyle>(DESIGN_STYLES[0]);
  const [selectedPalette, setSelectedPalette] = useState<ColorPalette>(COLOR_PALETTES[0]);
  const [selectedBgStyle, setSelectedBgStyle] = useState<BackgroundStyle>(BACKGROUND_STYLES[0]);

  const handleNext = () => {
    if (step === 1 && !topic.trim()) return;
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleFinish = () => {
    onGenerate({
      topic,
      size: selectedSize,
      palette: selectedPalette,
      style: selectedStyle,
      bgStyle: selectedBgStyle
    });
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#09090b] border border-[#27272a] rounded-2xl w-full max-w-3xl h-[650px] flex flex-col shadow-2xl relative overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-[#27272a] flex justify-between items-center bg-[#09090b]">
            <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="p-1.5 bg-purple-500/20 rounded-lg text-purple-400"><Wand2 size={18} /></span>
                    Auto Poster Creator
                </h2>
                <p className="text-xs text-neutral-500 ml-9">AI-Powered Urdu Design Studio</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-[#27272a] rounded-full text-neutral-400 hover:text-white transition-colors">
                <X size={20} />
            </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-8 bg-[#09090b]">
            
            {/* Progress Bar */}
            <div className="w-full bg-[#27272a] h-1 rounded-full mb-8 overflow-hidden">
                <div 
                    className="h-full bg-purple-600 transition-all duration-500 ease-out"
                    style={{ width: step === 1 ? '33%' : step === 2 ? '66%' : '100%' }}
                ></div>
            </div>

            {/* Step 1: Content & Size */}
            {step === 1 && (
                <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="space-y-3">
                        <label className="text-sm font-semibold text-white flex items-center gap-2">
                             1. What are you promoting? (پروڈکٹ کا نام)
                        </label>
                        <input 
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="e.g. Biryani Deal, Summer Sale, Mobile Repair Service..."
                            className="w-full bg-[#18181b] border border-[#27272a] rounded-xl p-4 text-lg text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all placeholder:text-neutral-600"
                            autoFocus
                        />
                         <p className="text-xs text-neutral-500 text-right font-nastaliq">ہم آپ کے موضوع کے مطابق خودکار اردو مواد اور تصاویر تیار کریں گے۔</p>
                    </div>

                    <div className="space-y-4">
                        <label className="text-sm font-semibold text-white flex items-center gap-2">
                            <LayoutTemplate size={16} className="text-neutral-400" /> 2. Choose Size
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {POSTER_SIZES.map(size => (
                                <button
                                    key={size.name}
                                    onClick={() => setSelectedSize(size)}
                                    className={`p-4 rounded-xl border text-left transition-all relative group ${
                                        selectedSize.name === size.name 
                                        ? 'bg-purple-500/10 border-purple-500 ring-1 ring-purple-500' 
                                        : 'bg-[#18181b] border-[#27272a] hover:border-neutral-600'
                                    }`}
                                >
                                    <div className="text-sm font-medium text-white mb-1 group-hover:text-purple-300 transition-colors">{size.name}</div>
                                    <div className="text-xs text-neutral-500">{size.width} x {size.height}</div>
                                    {selectedSize.name === size.name && (
                                        <div className="absolute top-3 right-3 text-purple-400"><Check size={16} /></div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Step 2: Style & Palette */}
            {step === 2 && (
                <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-300">
                    
                     <div className="space-y-4">
                        <label className="text-sm font-semibold text-white flex items-center gap-2">
                            <Type size={16} className="text-neutral-400" /> 3. Choose Typography Style
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {DESIGN_STYLES.map(style => (
                                <button
                                    key={style.id}
                                    onClick={() => setSelectedStyle(style)}
                                    className={`p-5 rounded-xl border text-center transition-all relative flex flex-col items-center gap-3 ${
                                        selectedStyle.id === style.id 
                                        ? 'bg-purple-500/10 border-purple-500 ring-1 ring-purple-500' 
                                        : 'bg-[#18181b] border-[#27272a] hover:border-neutral-600'
                                    }`}
                                >
                                    <div className={`text-3xl text-white ${
                                        style.fontHeadline === 'Noto Nastaliq Urdu' ? 'font-nastaliq' :
                                        style.fontHeadline === 'Gulzar' ? 'font-gulzar' :
                                        style.fontHeadline === 'Rakkas' ? 'font-rakkas' : ''
                                    }`}>
                                        اردو
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-white">{style.name}</div>
                                        <div className="text-[10px] text-neutral-500 mt-1">{style.description}</div>
                                    </div>
                                    {selectedStyle.id === style.id && (
                                        <div className="absolute top-3 right-3 text-purple-400"><Check size={16} /></div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="text-sm font-semibold text-white flex items-center gap-2">
                            <Palette size={16} className="text-neutral-400" /> 4. Choose Color Palette
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                             {COLOR_PALETTES.map(palette => (
                                <button
                                    key={palette.id}
                                    onClick={() => setSelectedPalette(palette)}
                                    className={`p-3 rounded-xl border transition-all relative overflow-hidden ${
                                        selectedPalette.id === palette.id 
                                        ? 'border-purple-500 ring-1 ring-purple-500' 
                                        : 'border-transparent hover:border-neutral-600'
                                    }`}
                                    style={{ backgroundColor: palette.background }}
                                >
                                    <div className="flex gap-2 mb-3 justify-center pt-2">
                                        <div className="w-8 h-8 rounded-full shadow-sm ring-2 ring-black/10" style={{ backgroundColor: palette.primary }}></div>
                                        <div className="w-8 h-8 rounded-full shadow-sm ring-2 ring-black/10 -ml-3" style={{ backgroundColor: palette.secondary }}></div>
                                    </div>
                                    <div className="text-xs font-bold text-center uppercase tracking-wide py-1 px-2 rounded bg-black/10 backdrop-blur-sm mx-auto w-max" style={{ color: palette.text }}>
                                        {palette.name}
                                    </div>
                                    {selectedPalette.id === palette.id && (
                                        <div className="absolute top-2 right-2 p-1 bg-white rounded-full text-black shadow-sm"><Check size={10} /></div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Step 3: AI Background Style */}
             {step === 3 && (
                <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="space-y-4">
                        <label className="text-sm font-semibold text-white flex items-center gap-2">
                            <ImageIcon size={16} className="text-neutral-400" /> 5. AI Background Style (Optional)
                        </label>
                        <p className="text-xs text-neutral-400">Select a style for the AI to generate a unique background for your poster.</p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {BACKGROUND_STYLES.map(bg => (
                                <button
                                    key={bg.id}
                                    onClick={() => setSelectedBgStyle(bg)}
                                    className={`p-4 rounded-xl border text-left transition-all relative hover:bg-[#27272a] flex items-center gap-3 ${
                                        selectedBgStyle.id === bg.id 
                                        ? 'bg-purple-500/10 border-purple-500 ring-1 ring-purple-500' 
                                        : 'bg-[#18181b] border-[#27272a]'
                                    }`}
                                >
                                    <div className="text-2xl">{bg.icon}</div>
                                    <div>
                                        <div className="text-sm font-medium text-white">{bg.name}</div>
                                        {bg.id !== 'none' && <div className="text-[10px] text-neutral-500">AI Generated</div>}
                                    </div>
                                     {selectedBgStyle.id === bg.id && (
                                        <div className="absolute top-3 right-3 text-purple-400"><Check size={16} /></div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

        </div>

        {/* Footer Navigation */}
        <div className="p-6 border-t border-[#27272a] flex justify-between bg-[#09090b]">
            {step > 1 ? (
                <button 
                    onClick={handleBack}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl text-neutral-400 hover:text-white hover:bg-[#27272a] transition-all font-medium text-sm"
                >
                    <ChevronLeft size={16} /> Back
                </button>
            ) : (
                <div></div>
            )}

            {step < 3 ? (
                 <button 
                    onClick={handleNext}
                    disabled={!topic.trim()}
                    className="flex items-center gap-2 px-8 py-3 rounded-xl bg-white text-black font-bold hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm shadow-lg shadow-white/10"
                >
                    Next Step <ChevronRight size={16} />
                </button>
            ) : (
                <button 
                    onClick={handleFinish}
                    disabled={isGenerating}
                    className="flex items-center gap-2 px-8 py-3 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-500 disabled:opacity-70 transition-all shadow-lg shadow-purple-600/20 text-sm"
                >
                    {isGenerating ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Processing...
                        </>
                    ) : (
                        <>
                            <Wand2 size={16} /> Create Poster
                        </>
                    )}
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default AutoDesignWizard;