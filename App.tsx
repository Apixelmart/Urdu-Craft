

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Layer, LayerType, UrduFont, POSTER_SIZES, PosterSize, TextLayer, ShapeLayer, ImageLayer, EffectLayer,
  ColorPalette, DesignStyle, BackgroundStyle
} from './types';
import ToolsPanel from './components/ToolsPanel';
import PropertiesPanel from './components/PropertiesPanel';
import CanvasLayer from './components/CanvasLayer';
import AutoDesignWizard from './components/AutoDesignWizard';
import { generateAutoPosterContent, generatePosterBackground, generateProductImage, suggestImprovedPalette } from './services/geminiService';
import { Download, ZoomIn, ZoomOut, Loader2, Image as ImageIcon, FileType, Video, FileText, ChevronDown } from 'lucide-react';
import { toPng, toJpeg, toSvg, toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { GIFEncoder, quantize, applyPalette } from 'gifenc';

// Safe ID generator fallback for environments without crypto.randomUUID
const generateId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const App: React.FC = () => {
  const [layers, setLayers] = useState<Layer[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [posterSize, setPosterSize] = useState<PosterSize>(POSTER_SIZES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAutoWizard, setShowAutoWizard] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState<string>('#ffffff');
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  
  // Dragging state
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  const canvasRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  // -- Auto Design Logic --

  const handleAutoDesign = async (data: {
    topic: string;
    size: PosterSize;
    palette: ColorPalette;
    style: DesignStyle;
    bgStyle: BackgroundStyle;
  }) => {
    setIsGenerating(true);
    // Clear selection during generation
    setSelectedId(null);
    
    // Set basic properties immediately
    setPosterSize(data.size);
    setBackgroundColor(data.palette.background);
    
    const { width, height } = data.size;
    const { palette, style } = data;

    // Default content in case AI fails
    let content = {
        headline: "نیا پوسٹر",
        subheadline: "اپنی مرضی کا ڈیزائن",
        body: "یہاں اپنی مصنوعات کی تفصیل لکھیں۔",
        cta: "رابطہ کریں"
    };
    let bgImage: string | null = null;
    let productImage: string | null = null;

    // Create promises for AI tasks
    const textPromise = generateAutoPosterContent(data.topic);
    
    // Only fetch background image if style is not 'none'
    const bgPromise = data.bgStyle.id !== 'none' 
        ? generatePosterBackground(data.topic, data.bgStyle.promptModifier)
        : Promise.resolve(null);
    
    // Fetch Product Image
    const productPromise = generateProductImage(data.topic);

    // Timeout Promise to ensure we don't hang forever (25 seconds max)
    const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Timeout")), 25000)
    );

    try {
        console.log("Starting AI Generation...");
        
        // 1. Fetch Text
        try {
            const result: any = await Promise.race([textPromise, timeoutPromise]);
            if (result) content = result;
        } catch (e) {
            console.warn("AI Text Gen timed out or failed:", e);
        }

        // 2. Fetch Background
        try {
            const result: any = await Promise.race([bgPromise, timeoutPromise]);
            if (result) bgImage = result;
        } catch (e) {
            console.warn("AI BG Gen timed out or failed:", e);
        }

        // 3. Fetch Product Image
        try {
            const result: any = await Promise.race([productPromise, timeoutPromise]);
            if (result) productImage = result;
        } catch (e) {
            console.warn("AI Product Gen timed out or failed:", e);
        }

    } catch (e) {
        console.error("General AI Error:", e);
    }

    console.log("Constructing Layers...");
    
    // 3. Construct Layers (Always runs)
    const newLayers: Layer[] = [];

    // -- Base Background Color Layer (Always exists) --
    newLayers.push({
        id: generateId(),
        type: LayerType.SHAPE,
        x: 0,
        y: 0,
        rotation: 0,
        opacity: 1,
        scale: 1,
        zIndex: 0,
        shapeType: 'rectangle',
        width: width,
        height: height,
        color: palette.background
    } as ShapeLayer);

    // -- AI Background Image Layer --
    if (bgImage) {
        newLayers.push({
            id: generateId(),
            type: LayerType.IMAGE,
            x: 0,
            y: 0,
            rotation: 0,
            opacity: 1,
            scale: 1,
            zIndex: 1,
            src: bgImage,
            width: width,
            height: height
        } as ImageLayer);
        
        // Add Overlay for readability
        newLayers.push({
            id: generateId(),
            type: LayerType.SHAPE,
            x: 0,
            y: 0,
            rotation: 0,
            opacity: 0.6,
            scale: 1,
            zIndex: 2,
            shapeType: 'rectangle',
            width: width,
            height: height,
            color: palette.background === '#ffffff' ? '#ffffff' : '#000000' 
        } as ShapeLayer);
    }

    // -- Decor Shapes (Only if no AI BG or if specific style) --
    if (!bgImage && style.id === 'modern') {
        newLayers.push({
            id: generateId(),
            type: LayerType.SHAPE,
            x: width * 0.6,
            y: -height * 0.1,
            rotation: 45,
            opacity: 0.2,
            scale: 1,
            zIndex: 3,
            shapeType: 'rectangle',
            width: width * 0.8,
            height: height * 0.8,
            color: palette.secondary
        } as ShapeLayer);
    } 

    // -- Main Image (Product) --
    // If AI failed, use placeholder.
    const imgSize = Math.min(width, height) * 0.45;
    const finalProductImg = productImage || 'https://placehold.co/600x600/png?text=Product+Image';
    
    newLayers.push({
        id: generateId(),
        type: LayerType.IMAGE,
        x: (width - imgSize) / 2,
        y: height * 0.32,
        rotation: 0,
        opacity: 1,
        scale: 1,
        zIndex: 10,
        src: finalProductImg, 
        width: imgSize,
        height: imgSize
    } as ImageLayer);

    // -- Text Layers --
    
    // Headline
    newLayers.push({
        id: generateId(),
        type: LayerType.TEXT,
        x: width * 0.05,
        y: height * 0.08,
        rotation: 0,
        opacity: 1,
        scale: 1,
        zIndex: 20,
        content: content.headline,
        fontFamily: style.fontHeadline,
        fontSize: Math.floor(width * 0.08), 
        color: palette.text,
        textAlign: 'center',
        isBold: true,
        shadow: !!bgImage // Add shadow if there is an image background
    } as TextLayer);

    // Subheadline
     if (content.subheadline) {
         newLayers.push({
            id: generateId(),
            type: LayerType.TEXT,
            x: width * 0.1,
            y: height * 0.22,
            rotation: 0,
            opacity: 0.9,
            scale: 1,
            zIndex: 20,
            content: content.subheadline,
            fontFamily: style.fontBody,
            fontSize: Math.floor(width * 0.04), 
            color: palette.text,
            textAlign: 'center',
            isBold: false
        } as TextLayer);
     }

    // Body
    newLayers.push({
        id: generateId(),
        type: LayerType.TEXT,
        x: width * 0.1,
        y: height * 0.72, // Moved down below image
        rotation: 0,
        opacity: 1,
        scale: 1,
        zIndex: 20,
        content: content.body,
        fontFamily: style.fontBody,
        fontSize: Math.floor(width * 0.04),
        color: palette.text,
        textAlign: 'center',
        isBold: false
    } as TextLayer);

    // CTA Button Shape
    const ctaW = width * 0.4;
    const ctaH = height * 0.08;
    const ctaX = (width - ctaW) / 2;
    const ctaY = height * 0.85;

    newLayers.push({
        id: generateId(),
        type: LayerType.SHAPE,
        x: ctaX,
        y: ctaY,
        rotation: 0,
        opacity: 1,
        scale: 1,
        zIndex: 21,
        shapeType: 'rectangle',
        width: ctaW,
        height: ctaH,
        color: palette.primary
    } as ShapeLayer);

    // CTA Text
    newLayers.push({
        id: generateId(),
        type: LayerType.TEXT,
        x: ctaX,
        y: ctaY + (ctaH * 0.1), // Center vertically in button
        rotation: 0,
        opacity: 1,
        scale: 1,
        zIndex: 22,
        content: content.cta,
        fontFamily: 'Inter',
        fontSize: Math.floor(ctaH * 0.5),
        color: '#FFFFFF', // Always white on CTA button
        textAlign: 'center',
        isBold: true
    } as TextLayer);

    // Set Layers at the end
    setLayers(newLayers);
    setIsGenerating(false);
    setShowAutoWizard(false);
  };

  // -- AI Magic Tools Logic --

  const handleAiColorBeautify = async () => {
    setIsGenerating(true);
    // Extract topic from text layers or use general
    const textContent = layers
        .filter(l => l.type === LayerType.TEXT)
        .map(l => (l as TextLayer).content)
        .join(' ');
    
    const palette = await suggestImprovedPalette(textContent.slice(0, 100));
    
    if (palette) {
        setBackgroundColor(palette.background);
        
        setLayers(prev => prev.map(layer => {
            if (layer.type === LayerType.TEXT) {
                return { ...layer, color: palette.text } as TextLayer;
            }
            if (layer.type === LayerType.SHAPE) {
                // If it was white/black (likely overlay), keep it, otherwise update
                const sl = layer as ShapeLayer;
                if (sl.color !== '#ffffff' && sl.color !== '#000000') {
                    return { ...layer, color: palette.accent } as ShapeLayer;
                }
            }
            return layer;
        }));
    }
    setIsGenerating(false);
  };

  const handleAutoLayout = () => {
      // Simple Algorithmic Layout: Stack vertically centered
      const { width, height } = posterSize;
      const sortedLayers = [...layers].sort((a, b) => a.y - b.y);
      
      const textLayers = sortedLayers.filter(l => l.type === LayerType.TEXT) as TextLayer[];
      const imageLayers = sortedLayers.filter(l => l.type === LayerType.IMAGE) as ImageLayer[];
      const shapeLayers = sortedLayers.filter(l => l.type === LayerType.SHAPE && l.zIndex > 5) as ShapeLayer[]; // Only foreground shapes (buttons)

      let currentY = height * 0.1;

      // 1. Headline (assumed largest text)
      const headline = textLayers.reduce((prev, curr) => (curr.fontSize > prev.fontSize ? curr : prev), textLayers[0]);
      
      const newLayers = layers.map(l => {
        let newL = { ...l };
        
        // Backgrounds stay put
        if (l.zIndex < 5) return l;

        if (l.id === headline?.id) {
            newL.x = width * 0.05;
            newL.y = height * 0.08;
            (newL as TextLayer).textAlign = 'center';
            currentY = height * 0.25;
            return newL;
        }
        return newL;
      });

      // 2. Images
      imageLayers.forEach(img => {
          const lIndex = newLayers.findIndex(nl => nl.id === img.id);
          if (lIndex !== -1) {
             const imgH = img.height;
             newLayers[lIndex].x = (width - img.width) / 2;
             newLayers[lIndex].y = currentY;
             currentY += imgH + 20;
          }
      });

      // 3. Remaining Text & Shapes
      [...textLayers, ...shapeLayers].forEach(item => {
          if (item.id === headline?.id) return; // Skip headline
          
          const lIndex = newLayers.findIndex(nl => nl.id === item.id);
           if (lIndex !== -1) {
             if(item.type === LayerType.TEXT) {
                 newLayers[lIndex].x = width * 0.1;
                 newLayers[lIndex].y = currentY;
                 (newLayers[lIndex] as TextLayer).textAlign = 'center';
                 currentY += 60;
             } else {
                 newLayers[lIndex].x = (width - (item as ShapeLayer).width) / 2;
                 newLayers[lIndex].y = currentY + 20;
                 currentY += (item as ShapeLayer).height + 20;
             }
          }
      });

      setLayers(newLayers);
  };


  // -- Layer Management --

  const addTextLayer = (content: string, isUrdu: boolean) => {
    const newLayer: TextLayer = {
      id: generateId(),
      type: LayerType.TEXT,
      x: posterSize.width / 2 - 100,
      y: posterSize.height / 2 - 20,
      rotation: 0,
      opacity: 1,
      scale: 1,
      zIndex: layers.length + 1,
      content,
      fontFamily: isUrdu ? UrduFont.JAMEEL : 'Inter', // Default to Jameel
      fontSize: 42,
      color: '#000000',
      textAlign: 'center',
      isBold: false,
    };
    setLayers([...layers, newLayer]);
    setSelectedId(newLayer.id);
  };

  const addImageLayer = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const img = new Image();
          img.src = event.target.result as string;
          img.onload = () => {
             const maxSize = Math.min(posterSize.width, posterSize.height) * 0.5;
             const aspectRatio = img.width / img.height;
             let width = maxSize;
             let height = width / aspectRatio;

            const newLayer: ImageLayer = {
              id: generateId(),
              type: LayerType.IMAGE,
              x: (posterSize.width - width) / 2,
              y: (posterSize.height - height) / 2,
              rotation: 0,
              opacity: 1,
              scale: 1,
              zIndex: layers.length + 1,
              src: event.target?.result as string,
              width: width,
              height: height,
            };
            setLayers(prev => [...prev, newLayer]);
            setSelectedId(newLayer.id);
          };
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const addShapeLayer = (type: 'rectangle' | 'circle') => {
    const size = 200;
    const newLayer: ShapeLayer = {
        id: generateId(),
        type: LayerType.SHAPE,
        x: (posterSize.width - size) / 2,
        y: (posterSize.height - size) / 2,
        rotation: 0,
        opacity: 1,
        scale: 1,
        zIndex: layers.length + 1,
        shapeType: type,
        width: size,
        height: size,
        color: '#0066FF',
    };
    setLayers([...layers, newLayer]);
    setSelectedId(newLayer.id);
  };

  const addEffectLayer = (type: 'light-leak' | 'particles' | 'vignette' | 'scanlines') => {
      const newLayer: EffectLayer = {
          id: generateId(),
          type: LayerType.EFFECT,
          x: 0,
          y: 0,
          rotation: 0,
          opacity: 1,
          scale: 1,
          zIndex: layers.length + 10, // On top usually
          effectType: type,
          width: posterSize.width,
          height: posterSize.height
      };
      setLayers([...layers, newLayer]);
      setSelectedId(newLayer.id);
  };

  const duplicateLayer = (id: string) => {
    const layerToCopy = layers.find(l => l.id === id);
    if (!layerToCopy) return;

    const newLayer = { 
        ...layerToCopy, 
        id: generateId(),
        x: layerToCopy.x + 40,
        y: layerToCopy.y + 40,
        zIndex: layers.length + 1 
    };
    
    setLayers(prev => [...prev, newLayer]);
    setSelectedId(newLayer.id);
  };

  const updateLayer = (id: string, updates: Partial<Layer>) => {
    setLayers(prev => prev.map(layer => layer.id === id ? { ...layer, ...updates } : layer));
  };

  const deleteLayer = (id: string) => {
    setLayers(prev => prev.filter(l => l.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const changeLayerOrder = (id: string, direction: 'up' | 'down') => {
    setLayers(prev => {
        const index = prev.findIndex(l => l.id === id);
        if (index === -1) return prev;
        
        const newLayers = [...prev];
        if (direction === 'up' && index < newLayers.length - 1) {
            [newLayers[index], newLayers[index + 1]] = [newLayers[index + 1], newLayers[index]];
        } else if (direction === 'down' && index > 0) {
            [newLayers[index], newLayers[index - 1]] = [newLayers[index - 1], newLayers[index]];
        }
        return newLayers.map((l, i) => ({ ...l, zIndex: i + 1 }));
    });
  };

  const changeBackground = () => {
     // Simple toggle for demo or prompt user
     const colors = ['#ffffff', '#f3f4f6', '#fef2f2', '#f0fdf4', '#eff6ff', '#000000'];
     const currentIdx = colors.indexOf(backgroundColor);
     const nextColor = colors[(currentIdx + 1) % colors.length];
     setBackgroundColor(nextColor);
  }

  // -- Canvas Interactions --

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    if (e.button !== 0) return;
    const layer = layers.find(l => l.id === id);
    if (layer && canvasRef.current) {
        setIsDragging(true);
        const rect = canvasRef.current.getBoundingClientRect();
        const scaleFactor = getCanvasScale();
        
        const mouseX = (e.clientX - rect.left) / scaleFactor;
        const mouseY = (e.clientY - rect.top) / scaleFactor;
        
        setDragOffset({
            x: mouseX - layer.x,
            y: mouseY - layer.y
        });
    }
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging && selectedId && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const scaleFactor = getCanvasScale();
        
        const mouseX = (e.clientX - rect.left) / scaleFactor;
        const mouseY = (e.clientY - rect.top) / scaleFactor;

        updateLayer(selectedId, {
            x: mouseX - dragOffset.x,
            y: mouseY - dragOffset.y
        });
    }
  }, [isDragging, selectedId, dragOffset]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const handleCanvasClick = (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
          setSelectedId(null);
      }
  };

  // Canvas scaling
  useEffect(() => {
    if(containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        setContainerSize({ width: clientWidth, height: clientHeight });
    }
    const handleResize = () => {
         if(containerRef.current) {
            const { clientWidth, clientHeight } = containerRef.current;
            setContainerSize({ width: clientWidth, height: clientHeight });
        }
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getCanvasScale = () => {
      // Default to 1 if not measured yet to prevent 0 scale invisibility
      if (!containerSize.width || !containerSize.height) return 1;

      const padding = 80;
      const availableWidth = Math.max(100, containerSize.width - padding);
      const availableHeight = Math.max(100, containerSize.height - padding);
      
      const scaleX = availableWidth / posterSize.width;
      const scaleY = availableHeight / posterSize.height;
      
      // Ensure scale is never negative or too small
      return Math.max(0.1, Math.min(scaleX, scaleY, 1));
  };

  const canvasScale = getCanvasScale();

  // -- Export Handlers --

  const prepareForExport = async () => {
    if (!canvasRef.current) return null;
    setSelectedId(null); // Deselect
    await new Promise(r => setTimeout(r, 100)); // Wait for render
    return canvasRef.current;
  };

  const handleExportPng = async () => {
    const node = await prepareForExport();
    if (!node) return;
    try {
        const dataUrl = await toPng(node, { pixelRatio: 2 });
        const link = document.createElement('a');
        link.download = `urdu-poster-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
    } catch (err) {
        console.error("PNG Export failed:", err);
    }
    setShowDownloadMenu(false);
  };

  const handleExportJpg = async () => {
    const node = await prepareForExport();
    if (!node) return;
    try {
        const dataUrl = await toJpeg(node, { quality: 0.95, pixelRatio: 2 });
        const link = document.createElement('a');
        link.download = `urdu-poster-${Date.now()}.jpg`;
        link.href = dataUrl;
        link.click();
    } catch (err) {
        console.error("JPG Export failed:", err);
    }
    setShowDownloadMenu(false);
  };

  const handleExportSvg = async () => {
    const node = await prepareForExport();
    if (!node) return;
    try {
        const dataUrl = await toSvg(node);
        const link = document.createElement('a');
        link.download = `urdu-poster-${Date.now()}.svg`;
        link.href = dataUrl;
        link.click();
    } catch (err) {
        console.error("SVG Export failed:", err);
    }
    setShowDownloadMenu(false);
  };

  const handleExportPdf = async () => {
    const node = await prepareForExport();
    if (!node) return;
    try {
        const dataUrl = await toPng(node, { pixelRatio: 2 });
        const pdf = new jsPDF({
            orientation: posterSize.width > posterSize.height ? 'landscape' : 'portrait',
            unit: 'px',
            format: [posterSize.width, posterSize.height]
        });
        pdf.addImage(dataUrl, 'PNG', 0, 0, posterSize.width, posterSize.height);
        pdf.save(`urdu-poster-${Date.now()}.pdf`);
    } catch (err) {
        console.error("PDF Export failed:", err);
    }
    setShowDownloadMenu(false);
  };

  const handleExportGif = async () => {
    const node = await prepareForExport();
    if (!node) return;
    try {
        const encoder = new GIFEncoder();
        const canvas = await toCanvas(node, { pixelRatio: 1 });
        const { width, height } = canvas;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;
        
        // Capture a single high-quality frame for now to guarantee functionality
        // without complex animation loops that might freeze the browser.
        const data = ctx.getImageData(0, 0, width, height).data;
        const palette = quantize(data, 256);
        const index = applyPalette(data, palette);
        
        encoder.writeFrame(index, width, height, { palette });
        
        encoder.finish();
        const buffer = encoder.bytes(); 
        
        const blob = new Blob([buffer], { type: 'image/gif' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `urdu-poster-${Date.now()}.gif`;
        link.click();
    } catch (err) {
        console.error("GIF Export failed:", err);
    }
    setShowDownloadMenu(false);
  };

  return (
    <div className="flex h-screen w-screen bg-[#F5F5F5] text-[#1f2937] overflow-hidden font-sans">
      
      {showAutoWizard && (
        <AutoDesignWizard 
            onClose={() => setShowAutoWizard(false)}
            onGenerate={handleAutoDesign}
            isGenerating={isGenerating}
        />
      )}

      {/* Main Layout: Left Panel, Center Canvas, Right Panel */}
      <div className="flex w-full h-full flex-col">
        
        {/* Top: Control Panel */}
        <div className="h-auto z-10">
            <ToolsPanel 
                onAddText={addTextLayer} 
                onAddImage={addImageLayer} 
                onAddShape={addShapeLayer}
                onAddEffect={addEffectLayer}
                onOpenAutoWizard={() => setShowAutoWizard(true)}
                onChangeBackground={changeBackground}
                onCustomSize={(w, h) => setPosterSize({ name: 'Custom', width: w, height: h })}
                isGenerating={isGenerating}
                setIsGenerating={setIsGenerating}
            />
        </div>

        <div className="flex flex-1 overflow-hidden">
             
             {/* Center: Canvas Area with Bottom Bar */}
            <div className="flex-1 flex flex-col relative z-0">
                {/* Canvas Scroll Area */}
                <div 
                    ref={containerRef}
                    className="flex-1 overflow-auto flex items-center justify-center relative p-8 bg-[#F5F5F5]"
                    onClick={handleCanvasClick}
                    style={{
                        backgroundImage: 'radial-gradient(#ddd 1px, transparent 1px)',
                        backgroundSize: '24px 24px'
                    }}
                >
                    <div 
                        style={{
                            width: posterSize.width,
                            height: posterSize.height,
                            transform: `scale(${canvasScale})`,
                            transformOrigin: 'center center',
                            boxShadow: '0 20px 40px -10px rgba(0,0,0,0.15)',
                            backgroundColor: backgroundColor,
                            // Ensure min dimensions for visibility
                            minWidth: 100,
                            minHeight: 100
                        }}
                        className="transition-transform duration-200 ease-out relative"
                    >
                        {isGenerating && (
                            <div className="absolute inset-0 bg-white/80 z-50 flex flex-col items-center justify-center backdrop-blur-sm">
                                <Loader2 className="w-12 h-12 text-[#0066FF] animate-spin mb-3" />
                                <span className="text-sm font-bold text-neutral-600">AI Processing...</span>
                            </div>
                        )}

                        <div
                            ref={canvasRef} 
                            className="w-full h-full relative overflow-hidden"
                            style={{ backgroundColor: backgroundColor }}
                            onClick={handleCanvasClick}
                        >
                            {layers.map(layer => (
                                <CanvasLayer 
                                    key={layer.id} 
                                    layer={layer} 
                                    isSelected={layer.id === selectedId}
                                    onSelect={setSelectedId}
                                    onMouseDown={handleMouseDown}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Bar: Preview & Export */}
                <div className="h-16 bg-white border-t border-neutral-200 flex items-center justify-between px-8 shadow-md z-10 relative">
                    <div className="flex items-center gap-4 text-sm text-neutral-500">
                        <span className="font-bold text-neutral-700">{posterSize.name}</span>
                        <span>{posterSize.width} x {posterSize.height} px</span>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 bg-neutral-100 rounded-lg p-1">
                            <button className="p-2 hover:bg-white rounded shadow-sm text-neutral-600 transition-colors" title="Zoom Out">
                                <ZoomOut size={18} />
                            </button>
                            <span className="text-sm font-mono w-12 text-center text-neutral-700">{Math.round(canvasScale * 100)}%</span>
                            <button className="p-2 hover:bg-white rounded shadow-sm text-neutral-600 transition-colors" title="Zoom In">
                                <ZoomIn size={18} />
                            </button>
                        </div>

                        <div className="relative">
                            <button 
                                onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                                className="bg-[#0066FF] hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 shadow-[0_4px_10px_rgba(0,102,255,0.3)] transition-all transform hover:-translate-y-0.5"
                            >
                                <Download size={18} />
                                <span>Download</span>
                                <ChevronDown size={14} className={`transition-transform ${showDownloadMenu ? 'rotate-180' : ''}`} />
                            </button>

                            {showDownloadMenu && (
                                <div className="absolute bottom-full right-0 mb-2 w-56 bg-white rounded-xl shadow-xl border border-neutral-200 overflow-hidden animate-in fade-in slide-in-from-bottom-2 z-50">
                                    <div className="p-2">
                                        <div className="text-[10px] uppercase font-bold text-neutral-400 px-3 py-1">Image</div>
                                        <button onClick={handleExportPng} className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-neutral-50 rounded-lg transition-colors text-sm text-neutral-700">
                                            <ImageIcon size={16} className="text-blue-500" /> PNG <span className="text-[10px] text-neutral-400 ml-auto">High Res</span>
                                        </button>
                                        <button onClick={handleExportJpg} className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-neutral-50 rounded-lg transition-colors text-sm text-neutral-700">
                                            <ImageIcon size={16} className="text-orange-500" /> JPG <span className="text-[10px] text-neutral-400 ml-auto">Small</span>
                                        </button>
                                        <button onClick={handleExportSvg} className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-neutral-50 rounded-lg transition-colors text-sm text-neutral-700">
                                            <FileType size={16} className="text-purple-500" /> SVG <span className="text-[10px] text-neutral-400 ml-auto">Vector</span>
                                        </button>
                                        <button onClick={handleExportGif} className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-neutral-50 rounded-lg transition-colors text-sm text-neutral-700">
                                            <ImageIcon size={16} className="text-pink-500" /> GIF <span className="text-[10px] text-neutral-400 ml-auto">Web</span>
                                        </button>
                                        
                                        <div className="h-px bg-neutral-100 my-1"></div>
                                        <div className="text-[10px] uppercase font-bold text-neutral-400 px-3 py-1">Document</div>
                                        
                                        <button onClick={handleExportPdf} className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-neutral-50 rounded-lg transition-colors text-sm text-neutral-700">
                                            <FileText size={16} className="text-red-500" /> PDF <span className="text-[10px] text-neutral-400 ml-auto">Print</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Right: Properties & Side Panel */}
            <PropertiesPanel 
                selectedLayer={layers.find(l => l.id === selectedId) || null} 
                onUpdateLayer={updateLayer}
                onDeleteLayer={deleteLayer}
                onChangeOrder={changeLayerOrder}
                onDuplicateLayer={duplicateLayer}
                onAiColorBeautify={handleAiColorBeautify}
                onAutoLayout={handleAutoLayout}
                isAiProcessing={isGenerating}
            />

        </div>

      </div>

    </div>
  );
};

export default App;