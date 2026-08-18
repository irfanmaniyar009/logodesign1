export type LayoutStyle = 'horizontal' | 'vertical' | 'badge' | 'icon-only' | 'stacked';

export type FontOption = 
  | 'Plus Jakarta Sans' 
  | 'Playfair Display' 
  | 'Space Grotesk' 
  | 'Outfit' 
  | 'Cinzel' 
  | 'Montserrat' 
  | 'Syne' 
  | 'Pacifico' 
  | 'Poppins';

export interface LogoData {
  id: string;
  companyName: string;
  slogan: string;
  iconName: string; // Lucide icon name
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  bgGradient?: string;
  fontFamily: FontOption;
  sloganFontFamily?: FontOption;
  layout: LayoutStyle;
  iconSize: number; // e.g. 24 to 72
  iconPosition?: number; // rotation or offset
  companyTextSize: number; // e.g. 18 to 48
  sloganTextSize: number; // e.g. 10 to 20
  letterSpacing: number; // e.g. 0 to 8
  curvedText?: boolean;
  shapeBorder?: 'none' | 'circle' | 'square' | 'shield' | 'hexagon' | 'pill';
  borderColor?: string;
  borderWidth?: number;
  industry: string;
  styleTag: 'Minimalist' | 'Abstract' | 'Badge' | 'Modern' | 'Luxury' | 'Vintage' | 'Tech' | 'Geometric' | 'Playful';
  isAiGenerated?: boolean;
  conceptReasoning?: string;
}

export type ActiveTab = 'explore' | 'editor' | 'mockups' | 'brandkit' | 'businesscards' | 'social';

export interface IndustryCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  popularColor: string;
}

export interface ColorPalette {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
}

export interface MockupProduct {
  id: string;
  title: string;
  category: 'stationery' | 'apparel' | 'digital' | 'merch' | 'signage';
  imagePlaceholder: string;
}
