import { FontOption, IndustryCategory, ColorPalette } from '../types';

export const AVAILABLE_FONTS: { name: FontOption; label: string; style: string; bestFor: string }[] = [
  { name: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', style: 'Modern Sans-Serif', bestFor: 'Tech, Corporate, Startups' },
  { name: 'Playfair Display', label: 'Playfair Display', style: 'Elegant Serif', bestFor: 'Luxury, Fashion, Real Estate' },
  { name: 'Space Grotesk', label: 'Space Grotesk', style: 'Futuristic & Tech', bestFor: 'Crypto, AI, Digital Labs' },
  { name: 'Outfit', label: 'Outfit', style: 'Geometric Modern', bestFor: 'SaaS, Finance, Apps' },
  { name: 'Cinzel', label: 'Cinzel', style: 'Classical Regal Serif', bestFor: 'Law, High-End Jewelry, Hotel' },
  { name: 'Montserrat', label: 'Montserrat', style: 'Clean Urban Sans', bestFor: 'Fitness, Architecture, Media' },
  { name: 'Syne', label: 'Syne', style: 'Avant-Garde Display', bestFor: 'Creative Studio, Agency, Design' },
  { name: 'Pacifico', label: 'Pacifico', style: 'Handwritten Script', bestFor: 'Cafes, Bakeries, Crafts, Pet Shops' },
  { name: 'Poppins', label: 'Poppins', style: 'Balanced Friendly Sans', bestFor: 'Education, E-commerce, Health' }
];

export const AVAILABLE_ICONS = [
  // Abstract & Tech
  { name: 'Zap', category: 'Tech & Energy', tags: ['flash', 'power', 'bolt'] },
  { name: 'Sparkles', category: 'Tech & Energy', tags: ['star', 'magic', 'ai'] },
  { name: 'Layers', category: 'Tech & Energy', tags: ['stack', 'design', 'structure'] },
  { name: 'Globe', category: 'Tech & Energy', tags: ['world', 'network', 'global'] },
  { name: 'Cpu', category: 'Tech & Energy', tags: ['chip', 'processor', 'tech'] },
  { name: 'Orbit', category: 'Tech & Energy', tags: ['circle', 'space', 'atoms'] },
  { name: 'Aperture', category: 'Tech & Energy', tags: ['lens', 'photo', 'camera'] },
  { name: 'Code', category: 'Tech & Energy', tags: ['developer', 'software', 'data'] },
  
  // Luxury & Geometric
  { name: 'Crown', category: 'Luxury & Gold', tags: ['king', 'royal', 'vip'] },
  { name: 'Gem', category: 'Luxury & Gold', tags: ['diamond', 'jewel', 'premium'] },
  { name: 'Shield', category: 'Corporate & Finance', tags: ['security', 'trust', 'badge'] },
  { name: 'Hexagon', category: 'Geometric & Badge', tags: ['cube', 'polygon', 'structure'] },
  { name: 'CircleDot', category: 'Geometric & Badge', tags: ['target', 'focus', 'minimal'] },
  { name: 'Triangle', category: 'Geometric & Badge', tags: ['delta', 'sharp', 'peak'] },
  { name: 'Diamond', category: 'Luxury & Gold', tags: ['crystal', 'valuable', 'sparkle'] },
  
  // Food, Nature & Life
  { name: 'Flame', category: 'Food & Fitness', tags: ['fire', 'spicy', 'hot', 'energy'] },
  { name: 'Feather', category: 'Creative & Nature', tags: ['bird', 'light', 'writing'] },
  { name: 'Compass', category: 'Travel & Real Estate', tags: ['navigation', 'guide', 'direction'] },
  { name: 'Rocket', category: 'Startups & Launch', tags: ['space', 'growth', 'fast'] },
  { name: 'Target', category: 'Corporate & Strategy', tags: ['goal', 'aim', 'bullseye'] },
  { name: 'Heart', category: 'Health & Beauty', tags: ['love', 'care', 'medical'] },
  { name: 'Briefcase', category: 'Corporate & Finance', tags: ['business', 'suit', 'work'] },
  { name: 'Camera', category: 'Media & Arts', tags: ['photo', 'studio', 'capture'] },
  { name: 'Box', category: 'E-commerce & Logistics', tags: ['package', 'shipping', '3d'] },
  { name: 'Infinity', category: 'Abstract & Future', tags: ['forever', 'loop', 'continuous'] }
];

export const INDUSTRY_CATEGORIES: IndustryCategory[] = [
  { id: 'technology', name: 'Technology & AI', icon: 'Cpu', description: 'Modern icons, sleek geometric shapes, and tech gradients.', popularColor: '#6366F1' },
  { id: 'finance', name: 'Finance & Consulting', icon: 'Briefcase', description: 'Trustworthy badges, bold shields, and deep navy tones.', popularColor: '#0F172A' },
  { id: 'food', name: 'Food & Restaurant', icon: 'Flame', description: 'Warm energetic colors, artisanal typography, and vibrant icons.', popularColor: '#EF4444' },
  { id: 'realestate', name: 'Real Estate & Living', icon: 'Compass', description: 'Architectural lines, golden accents, and sturdy structures.', popularColor: '#D97706' },
  { id: 'beauty', name: 'Beauty & Wellness', icon: 'Sparkles', description: 'Delicate floral feathery lines, soft pastels, and serif fonts.', popularColor: '#EC4899' },
  { id: 'fitness', name: 'Fitness & Sports', icon: 'Zap', description: 'High-contrast energetic bolts, sharp badges, and bold typography.', popularColor: '#10B981' },
  { id: 'creative', name: 'Creative & Agency', icon: 'Layers', description: 'Experimental layouts, vibrant duotones, and expressive shapes.', popularColor: '#8B5CF6' },
  { id: 'ecommerce', name: 'E-Commerce & Retail', icon: 'Box', description: 'Friendly rounded icons, clean tags, and bright cheerful hues.', popularColor: '#F59E0B' },
  { id: 'gaming', name: 'Gaming & Esports', icon: 'Rocket', description: 'Futuristic neon accents, sharp geometric emblems, and dark backings.', popularColor: '#06B6D4' },
  { id: 'luxury', name: 'Luxury & Jewelry', icon: 'Crown', description: 'Minimalist gold, classic serifs, and high-end elegance.', popularColor: '#B45309' }
];

export const PRESET_PALETTES: ColorPalette[] = [
  { name: 'Midnight Electric', primary: '#6366F1', secondary: '#06B6D4', accent: '#F43F5E', bg: '#FFFFFF' },
  { name: 'Royal Gold & Slate', primary: '#0F172A', secondary: '#D97706', accent: '#38BDF8', bg: '#F8FAFC' },
  { name: 'Emerald Horizon', primary: '#059669', secondary: '#10B981', accent: '#F59E0B', bg: '#FFFFFF' },
  { name: 'Neon Cyberpunk', primary: '#A855F7', secondary: '#EC4899', accent: '#3B82F6', bg: '#0F172A' },
  { name: 'Coral Sunset', primary: '#F43F5E', secondary: '#FB923C', accent: '#8B5CF6', bg: '#FFF1F2' },
  { name: 'Minimal Mono', primary: '#1E293B', secondary: '#64748B', accent: '#0EA5E9', bg: '#FFFFFF' },
  { name: 'Warm Artisan', primary: '#78350F', secondary: '#D97706', accent: '#059669', bg: '#FEF3C7' },
  { name: 'Oceanic Breeze', primary: '#0284C7', secondary: '#06B6D4', accent: '#10B981', bg: '#F0FDFA' }
];
