

import React from 'react';
import { Layer, LayerType, TextLayer, ImageLayer, ShapeLayer, EffectLayer, AnimationType } from '../types';

interface CanvasLayerProps {
  layer: Layer;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
}

const CanvasLayer: React.FC<CanvasLayerProps> = ({ layer, isSelected, onSelect, onMouseDown }) => {
  
  const handleMouseDown = (e: React.MouseEvent) => {
    // Effects are usually passthrough, but let's allow selection if not locked (future feature)
    e.stopPropagation();
    onSelect(layer.id);
    onMouseDown(e, layer.id);
  };

  // Safety check to ensure x/y are numbers
  const safeX = isNaN(layer.x) ? 0 : layer.x;
  const safeY = isNaN(layer.y) ? 0 : layer.y;

  const animationClass = layer.animation || '';
  
  // Base Styles
  const commonStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${safeX}px`,
    top: `${safeY}px`,
    transform: `rotate(${layer.rotation}deg) scale(${layer.scale})`,
    opacity: layer.opacity,
    cursor: isSelected ? 'move' : 'pointer',
    zIndex: layer.zIndex,
    outline: isSelected ? '2px solid #0066FF' : 'none', // Blue highlight
    boxShadow: isSelected ? '0 0 0 4px rgba(0, 102, 255, 0.1)' : (layer.shadow ? '2px 4px 8px rgba(0,0,0,0.3)' : 'none'),
    userSelect: 'none',
    boxSizing: 'content-box',
    mixBlendMode: layer.blendMode || 'normal',
    filter: layer.filter || 'none', // Apply LUT/Color Grade
  };

  if (layer.type === LayerType.TEXT) {
    const textLayer = layer as TextLayer;
    return (
      <div 
        className={animationClass}
        style={{
          ...commonStyle,
          color: textLayer.color,
          fontSize: `${textLayer.fontSize}px`,
          fontFamily: textLayer.fontFamily,
          fontWeight: textLayer.isBold ? 'bold' : 'normal',
          textAlign: textLayer.textAlign,
          direction: 'rtl',
          whiteSpace: 'pre-wrap',
          minWidth: '20px',
          minHeight: '20px',
          lineHeight: '1.5',
          padding: '4px' 
        }}
        onMouseDown={handleMouseDown}
      >
        {textLayer.content || "Empty"}
      </div>
    );
  }

  if (layer.type === LayerType.IMAGE) {
    const imgLayer = layer as ImageLayer;
    
    // Auto Remove Background Logic (Simulated via Blend Modes for now)
    const removeBgStyle: React.CSSProperties = {};
    if (imgLayer.removeBackground === 'white') {
        removeBgStyle.mixBlendMode = 'multiply';
    } else if (imgLayer.removeBackground === 'black') {
        removeBgStyle.mixBlendMode = 'screen';
    }

    return (
      <div 
        className={animationClass}
        style={{...commonStyle, ...removeBgStyle}} 
        onMouseDown={handleMouseDown}
      >
        <img 
          src={imgLayer.src} 
          alt="layer" 
          style={{ 
            width: `${imgLayer.width}px`, 
            height: 'auto', 
            pointerEvents: 'none', 
            display: 'block' 
          }} 
        />
      </div>
    );
  }

  if (layer.type === LayerType.SHAPE) {
    const shapeLayer = layer as ShapeLayer;
    return (
      <div 
        className={animationClass}
        style={commonStyle} 
        onMouseDown={handleMouseDown}
      >
        <div 
            style={{
                width: `${shapeLayer.width}px`,
                height: `${shapeLayer.height}px`,
                backgroundColor: shapeLayer.color,
                borderRadius: shapeLayer.shapeType === 'circle' ? '50%' : '0px',
            }}
        />
      </div>
    );
  }

  if (layer.type === LayerType.EFFECT) {
    const effectLayer = layer as EffectLayer;
    
    let effectClass = '';
    let effectStyle: React.CSSProperties = {
        width: '100%',
        height: '100%',
        pointerEvents: 'none'
    };

    if (effectLayer.effectType === 'light-leak') {
        effectClass = 'effect-light-leak';
    } else if (effectLayer.effectType === 'particles') {
        effectClass = 'effect-particles';
    } else if (effectLayer.effectType === 'vignette') {
        effectStyle.background = 'radial-gradient(circle, transparent 50%, black 150%)';
        effectStyle.opacity = 0.5;
    } else if (effectLayer.effectType === 'scanlines') {
        effectStyle.background = 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.1) 3px)';
    }

    return (
        <div 
            style={{
                ...commonStyle, 
                width: `${effectLayer.width}px`, 
                height: `${effectLayer.height}px`,
                border: isSelected ? '1px dashed #0066FF' : 'none',
                overflow: 'hidden'
            }}
            onMouseDown={handleMouseDown}
        >
            <div className={effectClass} style={effectStyle}></div>
        </div>
    );
  }

  return null;
};

export default CanvasLayer;