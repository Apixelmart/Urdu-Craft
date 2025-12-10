

export enum LayerType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  SHAPE = 'SHAPE',
  EFFECT = 'EFFECT' // New Layer Type for Overlays
}

export enum UrduFont {
  JAMEEL = 'Jameel Noori Nastaleeq',
  MEHR = 'Mehr Nastaleeq',
  NOTO = 'Noto Nastaliq Urdu',
  FAJER = 'Fajer Noori',
  NOOR = 'Noor-e-Qalam',
  GULZAR = 'Gulzar',
  AMIRI = 'Amiri',
  RAKKAS = 'Rakkas'
}

export enum AnimationType {
  NONE = 'none',
  // Basic
  FADE_IN = 'animate-fade-in',
  SLIDE_UP = 'animate-slide-up',
  BOUNCE_IN = 'animate-bounce-in',
  PULSE = 'animate-pulse-slow',
  FLOAT = 'animate-float',
  // Advanced Motion
  TYPEWRITER = 'animate-typewriter',
  GLITCH = 'animate-glitch',
  KEN_BURNS = 'animate-ken-burns',
  BLUR_IN = 'animate-blur-in',
  WIGGLE = 'animate-wiggle'
}

export enum FilterType {
  NONE = 'none',
  VINTAGE = 'sepia(0.5) contrast(1.2)',
  NOIR = 'grayscale(1) contrast(1.2)',
  DRAMATIC = 'contrast(1.4) saturate(0.8)',
  CYBERPUNK = 'hue-rotate(180deg) saturate(2)',
  WARM = 'sepia(0.3) saturate(1.2) hue-rotate(-10deg)',
  COOL = 'hue-rotate(180deg) saturate(0.5)'
}

export interface BaseLayer {
  id: string;
  type: LayerType;
  x: number;
  y: number;
  rotation: number;
  opacity: number;
  scale: number;
  zIndex: number;
  shadow?: boolean;
  blendMode?: 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten' | 'color-dodge' | 'color-burn' | 'hard-light' | 'soft-light' | 'difference' | 'exclusion' | 'hue' | 'saturation' | 'color' | 'luminosity';
  animation?: AnimationType;
  filter?: FilterType | string; // LUT / Color Grade
}

export interface TextLayer extends BaseLayer {
  type: LayerType.TEXT;
  content: string;
  fontFamily: UrduFont | string;
  fontSize: number;
  color: string;
  textAlign: 'left' | 'center' | 'right';
  isBold: boolean;
}

export interface ImageLayer extends BaseLayer {
  type: LayerType.IMAGE;
  src: string;
  width: number;
  height: number;
  removeBackground?: 'none' | 'white' | 'black'; // Simple Auto Chroma Key
}

export interface ShapeLayer extends BaseLayer {
  type: LayerType.SHAPE;
  shapeType: 'rectangle' | 'circle';
  width: number;
  height: number;
  color: string;
}

export interface EffectLayer extends BaseLayer {
  type: LayerType.EFFECT;
  effectType: 'light-leak' | 'particles' | 'vignette' | 'scanlines';
  width: number;
  height: number;
}

export type Layer = TextLayer | ImageLayer | ShapeLayer | EffectLayer;

export interface PosterSize {
  name: string;
  width: number;
  height: number;
}

export const POSTER_SIZES: PosterSize[] = [
  { name: 'Instagram Square', width: 1080, height: 1080 },
  { name: 'Instagram Story', width: 1080, height: 1920 },
  { name: 'A4 Paper', width: 794, height: 1123 },
  { name: 'YouTube Thumbnail', width: 1280, height: 720 },
  { name: 'Facebook Post', width: 1200, height: 630 },
  { name: 'Business Card', width: 1050, height: 600 },
];

// --- Auto Design Types ---

export interface ColorPalette {
  id: string;
  name: string;
  background: string;
  primary: string;
  secondary: string;
  text: string;
}

export const COLOR_PALETTES: ColorPalette[] = [
  { id: 'modern_blue', name: 'Modern Blue', background: '#FFFFFF', primary: '#0066FF', secondary: '#E0E7FF', text: '#111827' },
  { id: 'bw', name: 'Black & White', background: '#000000', primary: '#ffffff', secondary: '#333333', text: '#ffffff' },
  { id: 'luxury', name: 'Luxury Gold', background: '#1a1a1a', primary: '#fbbf24', secondary: '#451a03', text: '#fef3c7' },
  { id: 'vibrant', name: 'Vibrant Pop', background: '#fef08a', primary: '#db2777', secondary: '#8b5cf6', text: '#be123c' },
  { id: 'nature', name: 'Organic Green', background: '#f0fdf4', primary: '#15803d', secondary: '#86efac', text: '#14532d' },
];

export interface DesignStyle {
  id: string;
  name: string;
  fontHeadline: UrduFont;
  fontBody: UrduFont | string;
  description: string;
}

export const DESIGN_STYLES: DesignStyle[] = [
  { id: 'classic_jameel', name: 'Classic Jameel', fontHeadline: UrduFont.JAMEEL, fontBody: UrduFont.JAMEEL, description: 'Traditional & Elegant' },
  { id: 'modern', name: 'Modern Clean', fontHeadline: UrduFont.GULZAR, fontBody: 'Inter', description: 'Bold headlines with clean layout' },
  { id: 'bold', name: 'Bold Impact', fontHeadline: UrduFont.RAKKAS, fontBody: UrduFont.GULZAR, description: 'High contrast and large typography' },
];

export interface BackgroundStyle {
  id: string;
  name: string;
  promptModifier: string;
  icon: string;
}

export const BACKGROUND_STYLES: BackgroundStyle[] = [
    { id: 'none', name: 'Solid Color (No Image)', promptModifier: '', icon: '🚫' },
    { id: '3d_render', name: '3D Render Abstract', promptModifier: 'abstract 3d render, soft lighting, geometric shapes, high quality, 4k, minimal', icon: '🧊' },
    { id: 'cartoon', name: 'Cartoon / Vector', promptModifier: 'vector art, flat cartoon style, colorful, simple background, illustrator style', icon: '🎨' },
    { id: 'doodle', name: 'Hand Drawn Doodle', promptModifier: 'hand drawn doodle pattern, sketchbook style, white lines on dark background or black lines on white, artistic', icon: '✏️' },
    { id: 'realistic', name: 'Realistic Photo', promptModifier: 'photorealistic, high resolution, cinematic lighting, professional photography, soft focus background', icon: '📸' },
    { id: 'texture', name: 'Paper/Grunge Texture', promptModifier: 'textured paper background, grunge texture, vintage feel, artistic, detailed', icon: '📜' },
];