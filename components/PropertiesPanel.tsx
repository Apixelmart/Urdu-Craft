

import React from 'react';
import { Layer, LayerType, TextLayer, ShapeLayer, ImageLayer, UrduFont, AnimationType, FilterType } from '../types';
import { AlignLeft, AlignCenter, AlignRight, Bold, Trash2, ArrowUp, ArrowDown, Copy, Wand2, Play, Layout, Eraser, Film, Palette as PaletteIcon } from 'lucide-react';

interface PropertiesPanelProps {
  selectedLayer: Layer | null;
  onUpdateLayer: (id: string, updates: Partial<Layer>) => void;
  onDeleteLayer: (id: string) => void;
  onChangeOrder: (id: string, direction: 'up' | 'down') => void;
  onDuplicateLayer: (id: string) => void;
  onAiColorBeautify: () => void;
  onAutoLayout: () => void;
  isAiProcessing?: boolean;
}

const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ 
    selectedLayer, 
    onUpdateLayer, 
    onDeleteLayer, 
    onChangeOrder, 
    onDuplicateLayer,
    onAiColorBeautify,
    onAutoLayout,
    isAiProcessing
}) => {
  
  const toolBtnClass = "p-2 rounded-lg hover:bg-neutral-100 text-neutral-600 hover:text-[#0066FF] transition-colors flex flex-col items-center gap-1";
  const toolLabelClass = "text-[9px] font-medium";

  // -- Global AI Tools (When nothing selected) --
  if (!selectedLayer) {
    return (
      <div className="w-72 bg-white border-l border-neutral-200 flex flex-col h-full overflow-y-auto z-20 shadow-[-5px_0_20px_rgba(0,0,0,0.03)]">
        <div className="p-6 flex flex-col items-center justify-center text-center mt-10">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                <Wand2 className="text-[#0066FF]" size={28} />
            </div>
            <p className="text-neutral-800 font-bold mb-1">AI Magic Tools</p>
            <p className="text-xs text-neutral-500 mb-6 px-4">Use AI to enhance your design instantly.</p>

            <div className="w-full px-6 space-y-3">
                <button 
                    onClick={onAiColorBeautify}
                    disabled={isAiProcessing}
                    className="w-full py-3 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm font-bold disabled:opacity-50"
                >
                    <PaletteIcon size={16} /> AI Color Beautify
                </button>
                
                <button 
                    onClick={onAutoLayout}
                    disabled={isAiProcessing}
                    className="w-full py-3 bg-white border border-neutral-200 text-neutral-700 rounded-xl hover:bg-neutral-50 transition-all flex items-center justify-center gap-2 text-sm font-bold"
                >
                    <Layout size={16} /> AI Auto Layout
                </button>
            </div>
        </div>
      </div>
    );
  }

  // -- Layer Properties --
  return (
    <div className="w-72 bg-white border-l border-neutral-200 flex flex-col h-full overflow-y-auto z-20 shadow-[-5px_0_20px_rgba(0,0,0,0.03)]">
      
      {/* Side Panel Tools Header */}
      <div className="p-4 border-b border-neutral-200 bg-neutral-50/50">
        <h2 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">
            Quick Tools
        </h2>
        <div className="grid grid-cols-4 gap-2">
            <button onClick={() => onChangeOrder(selectedLayer.id, 'up')} className={toolBtnClass} title="Bring Forward">
                <ArrowUp size={16} />
                <span className={toolLabelClass}>Up</span>
            </button>
            <button onClick={() => onChangeOrder(selectedLayer.id, 'down')} className={toolBtnClass} title="Send Backward">
                <ArrowDown size={16} />
                <span className={toolLabelClass}>Down</span>
            </button>
            <button onClick={() => onDuplicateLayer(selectedLayer.id)} className={toolBtnClass} title="Duplicate">
                <Copy size={16} />
                <span className={toolLabelClass}>Copy</span>
            </button>
            <button onClick={() => onDeleteLayer(selectedLayer.id)} className="p-2 rounded-lg hover:bg-red-50 text-neutral-600 hover:text-red-500 transition-colors flex flex-col items-center gap-1" title="Delete">
                <Trash2 size={16} />
                <span className={toolLabelClass}>Delete</span>
            </button>
        </div>
      </div>

      <div className="p-5 space-y-6">
        
        {/* Layer Type Indicator */}
        <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#0066FF]"></span>
            <span className="text-sm font-bold text-neutral-800 capitalize">{selectedLayer.type.toLowerCase()} Layer</span>
        </div>

        {/* Text Properties */}
        {selectedLayer.type === LayerType.TEXT && (
          <div className="space-y-5">
               
               <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1">
                    Content (Urdu/English)
                </label>
                <textarea 
                    value={(selectedLayer as TextLayer).content}
                    onChange={(e) => onUpdateLayer(selectedLayer.id, { content: e.target.value })}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-lg p-3 text-right font-nastaliq text-base text-neutral-800 focus:outline-none focus:border-[#0066FF] h-24 resize-none"
                    placeholder="Enter Text..."
                />
               </div>
               
               <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Font Style</label>
                <select 
                    value={(selectedLayer as TextLayer).fontFamily}
                    onChange={(e) => onUpdateLayer(selectedLayer.id, { fontFamily: e.target.value })}
                    className="w-full bg-white border border-neutral-200 rounded-lg p-2.5 text-xs text-neutral-700 focus:outline-none focus:border-[#0066FF] shadow-sm"
                >
                    <option value={UrduFont.JAMEEL}>Jameel Noori Nastaleeq</option>
                    <option value={UrduFont.MEHR}>Mehr Nastaleeq</option>
                    <option value={UrduFont.NOTO}>Noto Nastaliq Urdu</option>
                    <option value={UrduFont.FAJER}>Fajer Noori</option>
                    <option value={UrduFont.NOOR}>Noor-e-Qalam</option>
                    <option value={UrduFont.GULZAR}>Gulzar (Heading)</option>
                    <option value={UrduFont.AMIRI}>Amiri (Classic)</option>
                    <option value={UrduFont.RAKKAS}>Rakkas (Stylized)</option>
                    <option value="Inter">English (Inter)</option>
                </select>
               </div>

               <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                        <span className="text-xs text-neutral-500">Size</span>
                        <input 
                            type="number"
                            value={(selectedLayer as TextLayer).fontSize}
                            onChange={(e) => onUpdateLayer(selectedLayer.id, { fontSize: parseInt(e.target.value) })}
                            className="w-full bg-neutral-50 border border-neutral-200 rounded-lg p-2 text-xs focus:border-[#0066FF] outline-none"
                        />
                    </div>
                     <div className="space-y-1">
                        <span className="text-xs text-neutral-500">Color</span>
                        <div className="flex items-center gap-2 bg-white border border-neutral-200 rounded-lg p-1.5">
                             <input 
                                type="color"
                                value={(selectedLayer as TextLayer).color}
                                onChange={(e) => onUpdateLayer(selectedLayer.id, { color: e.target.value })}
                                className="w-6 h-6 border-none cursor-pointer p-0 bg-transparent"
                            />
                             <span className="text-[10px] text-neutral-500 font-mono">{(selectedLayer as TextLayer).color}</span>
                        </div>
                    </div>
               </div>

                <div className="flex gap-1 bg-neutral-100 p-1 rounded-lg">
                    <button 
                        onClick={() => onUpdateLayer(selectedLayer.id, { textAlign: 'left' })}
                        className={`flex-1 p-1.5 rounded-md transition-colors ${ (selectedLayer as TextLayer).textAlign === 'left' ? 'bg-white shadow-sm text-[#0066FF]' : 'text-neutral-500'}`}
                    >
                        <AlignLeft size={16} className="mx-auto" />
                    </button>
                    <button 
                        onClick={() => onUpdateLayer(selectedLayer.id, { textAlign: 'center' })}
                        className={`flex-1 p-1.5 rounded-md transition-colors ${ (selectedLayer as TextLayer).textAlign === 'center' ? 'bg-white shadow-sm text-[#0066FF]' : 'text-neutral-500'}`}
                    >
                        <AlignCenter size={16} className="mx-auto" />
                    </button>
                    <button 
                         onClick={() => onUpdateLayer(selectedLayer.id, { textAlign: 'right' })}
                        className={`flex-1 p-1.5 rounded-md transition-colors ${ (selectedLayer as TextLayer).textAlign === 'right' ? 'bg-white shadow-sm text-[#0066FF]' : 'text-neutral-500'}`}
                    >
                        <AlignRight size={16} className="mx-auto" />
                    </button>
                     <button 
                         onClick={() => onUpdateLayer(selectedLayer.id, { isBold: !(selectedLayer as TextLayer).isBold })}
                        className={`flex-1 p-1.5 rounded-md transition-colors ${ (selectedLayer as TextLayer).isBold ? 'bg-white shadow-sm text-[#0066FF]' : 'text-neutral-500'}`}
                    >
                        <Bold size={16} className="mx-auto" />
                    </button>
                </div>
          </div>
        )}

        {/* Image Properties */}
        {selectedLayer.type === LayerType.IMAGE && (
            <div className="space-y-4">
                 <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1">
                    <Eraser size={12} /> Magic Tools
                 </label>
                 <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                    <span className="text-xs font-bold text-blue-800 block mb-2">Auto Remove Background</span>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => onUpdateLayer(selectedLayer.id, { removeBackground: 'none' })}
                            className={`flex-1 text-[10px] py-1.5 rounded border ${ !(selectedLayer as ImageLayer).removeBackground || (selectedLayer as ImageLayer).removeBackground === 'none' ? 'bg-white border-blue-300 text-blue-700 shadow-sm' : 'border-transparent text-neutral-500 hover:bg-white/50' }`}
                        >
                            None
                        </button>
                         <button 
                            onClick={() => onUpdateLayer(selectedLayer.id, { removeBackground: 'white' })}
                            className={`flex-1 text-[10px] py-1.5 rounded border ${ (selectedLayer as ImageLayer).removeBackground === 'white' ? 'bg-white border-blue-300 text-blue-700 shadow-sm' : 'border-transparent text-neutral-500 hover:bg-white/50' }`}
                        >
                            Remove White
                        </button>
                        <button 
                            onClick={() => onUpdateLayer(selectedLayer.id, { removeBackground: 'black' })}
                            className={`flex-1 text-[10px] py-1.5 rounded border ${ (selectedLayer as ImageLayer).removeBackground === 'black' ? 'bg-white border-blue-300 text-blue-700 shadow-sm' : 'border-transparent text-neutral-500 hover:bg-white/50' }`}
                        >
                            Remove Black
                        </button>
                    </div>
                    <p className="text-[9px] text-blue-600 mt-1 leading-tight opacity-70">
                        Uses advanced chroma-blend technique to instantly hide backgrounds.
                    </p>
                 </div>
            </div>
        )}


        {/* Shape Properties */}
         {selectedLayer.type === LayerType.SHAPE && (
            <div className="space-y-4">
                 <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1">
                    Shape Style
                 </label>
                 
                 <div className="space-y-2">
                    <span className="text-xs text-neutral-500">Fill Color</span>
                    <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-neutral-200">
                         <input 
                            type="color"
                            value={(selectedLayer as ShapeLayer).color}
                            onChange={(e) => onUpdateLayer(selectedLayer.id, { color: e.target.value })}
                            className="w-8 h-8 border-none p-0 cursor-pointer bg-transparent"
                        />
                        <span className="text-xs text-neutral-600 font-mono">{(selectedLayer as ShapeLayer).color}</span>
                    </div>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-3">
                     <div className="space-y-1">
                        <span className="text-xs text-neutral-500">Width</span>
                         <input 
                            type="number" 
                            value={(selectedLayer as ShapeLayer).width}
                            onChange={(e) => onUpdateLayer(selectedLayer.id, { width: parseInt(e.target.value) })}
                             className="w-full bg-neutral-50 border border-neutral-200 rounded-lg p-2 text-xs focus:border-[#0066FF] outline-none"
                        />
                     </div>
                      <div className="space-y-1">
                        <span className="text-xs text-neutral-500">Height</span>
                         <input 
                            type="number" 
                            value={(selectedLayer as ShapeLayer).height}
                            onChange={(e) => onUpdateLayer(selectedLayer.id, { height: parseInt(e.target.value) })}
                             className="w-full bg-neutral-50 border border-neutral-200 rounded-lg p-2 text-xs focus:border-[#0066FF] outline-none"
                        />
                     </div>
                 </div>
            </div>
         )}

         {/* Common Transform / Effects */}
        <div className="pt-4 border-t border-neutral-200 space-y-4">
            <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1">
                <Film size={12} /> Motion & FX
            </label>
            
            <div className="space-y-3">
                 <div className="space-y-1">
                    <span className="text-xs text-neutral-500 flex items-center gap-1">
                        <Play size={12} /> Animation Template
                    </span>
                    <select
                        value={selectedLayer.animation || AnimationType.NONE}
                        onChange={(e) => onUpdateLayer(selectedLayer.id, { animation: e.target.value as AnimationType })}
                        className="w-full bg-indigo-50 border border-indigo-200 rounded-lg p-2 text-xs text-indigo-700 focus:outline-none focus:border-indigo-400 font-bold"
                    >
                        <option value={AnimationType.NONE}>None</option>
                        <optgroup label="Basic">
                            <option value={AnimationType.FADE_IN}>Fade In</option>
                            <option value={AnimationType.SLIDE_UP}>Slide Up</option>
                            <option value={AnimationType.BOUNCE_IN}>Bounce In</option>
                            <option value={AnimationType.PULSE}>Pulse Loop</option>
                            <option value={AnimationType.FLOAT}>Float Loop</option>
                        </optgroup>
                        <optgroup label="Advanced Motion">
                            <option value={AnimationType.TYPEWRITER}>Typewriter (Text)</option>
                            <option value={AnimationType.GLITCH}>Glitch Effect</option>
                            <option value={AnimationType.KEN_BURNS}>Ken Burns (Slow Zoom)</option>
                            <option value={AnimationType.BLUR_IN}>Cinematic Blur In</option>
                            <option value={AnimationType.WIGGLE}>Wiggle Shake</option>
                        </optgroup>
                    </select>
                </div>

                <div className="space-y-1">
                    <span className="text-xs text-neutral-500 flex items-center gap-1">
                        <PaletteIcon size={12} /> Color Grading (LUTs)
                    </span>
                    <select
                        value={selectedLayer.filter || 'none'}
                        onChange={(e) => onUpdateLayer(selectedLayer.id, { filter: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-lg p-2 text-xs text-neutral-700 focus:outline-none focus:border-[#0066FF] shadow-sm"
                    >
                        <option value={FilterType.NONE}>Normal</option>
                        <option value={FilterType.VINTAGE}>Vintage Warm</option>
                        <option value={FilterType.NOIR}>Film Noir (B&W)</option>
                        <option value={FilterType.DRAMATIC}>Dramatic Contrast</option>
                        <option value={FilterType.CYBERPUNK}>Cyberpunk Neon</option>
                        <option value={FilterType.WARM}>Summer Warmth</option>
                        <option value={FilterType.COOL}>Cool & Clean</option>
                    </select>
                </div>

                <div className="space-y-1 pt-2">
                    <div className="flex justify-between text-xs text-neutral-500">
                        <span>Opacity</span>
                        <span>{Math.round(selectedLayer.opacity * 100)}%</span>
                    </div>
                    <input 
                        type="range" 
                        min="0" 
                        max="1"
                        step="0.05"
                        value={selectedLayer.opacity}
                        onChange={(e) => onUpdateLayer(selectedLayer.id, { opacity: parseFloat(e.target.value) })}
                        className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#0066FF]"
                    />
                </div>

                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-neutral-500">
                        <span>Rotation</span>
                        <span>{selectedLayer.rotation}°</span>
                    </div>
                    <input 
                        type="range" 
                        min="0" 
                        max="360" 
                        value={selectedLayer.rotation}
                        onChange={(e) => onUpdateLayer(selectedLayer.id, { rotation: parseInt(e.target.value) })}
                        className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#0066FF]"
                    />
                </div>
                
                 <div className="flex items-center gap-2 pt-2">
                     <input 
                        type="checkbox"
                        checked={selectedLayer.shadow || false}
                        onChange={(e) => onUpdateLayer(selectedLayer.id, { shadow: e.target.checked })}
                        className="w-4 h-4 text-[#0066FF] rounded border-neutral-300 focus:ring-[#0066FF]"
                    />
                    <span className="text-xs text-neutral-600">Drop Shadow</span>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default PropertiesPanel;
