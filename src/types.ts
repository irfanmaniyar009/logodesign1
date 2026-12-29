export type InkColorId = 'black' | 'green' | 'blue' | 'violet' | 'white' | 'red';

export interface InkColorOption {
  id: InkColorId;
  name: string;
  hex: string;
  surfaceHex: string; // Contrast preview background (paper white for dark inks, dark pad for white ink)
  description: string;
}

export type StampShape = 'rect' | 'square' | 'circle' | 'oval';
export type StampBorderStyle = 'none' | 'single' | 'double' | 'dashed';
export type LayoutStyle = 'horizontal' | 'vertical' | 'badge' | 'text-only' | 'icon-only';

export type FontOption =
  | 'Plus Jakarta Sans'
  | 'Montserrat'
  | 'Outfit'
  | 'Poppins'
  | 'Playfair Display'
  | 'Cinzel'
  | 'Syne'
  | 'Pacifico';

export interface StampSizePreset {
  id: string;
  label: string;
  shortLabel: string;
  widthCm: number;
  heightCm: number;
  shape: StampShape;
  category: 'pen' | 'rect' | 'square' | 'round';
  description: string;
  maxRecommendedLines: number;
  priceInr: number;
}

export type OrderStatus = 'pending' | 'approved' | 'in_production' | 'dispatched' | 'rejected';

export interface StampOrder {
  orderId: string;
  logo: LogoData;
  orderType: 'physical-stamp' | 'digital-files';
  quantity: number;
  totalInr: number;
  paymentMethod: 'upi-prepaid' | 'cod';
  utrNumber?: string;
  status: OrderStatus;
  filesUnlocked: boolean;
  adminNote?: string;
  customerName: string;
  phone: string;
  address: string;
  pincode: string;
  createdAt: string;
  updatedAt?: string;
}

export interface LogoData {
  id: string;
  companyName: string;
  slogan: string;
  footerText?: string;
  iconName: string; // Lucide icon name or 'None'
  inkColorId: InkColorId;
  primaryColor: string; // Strictly one of the 6 SignLogo ink colors
  backgroundColor: string; // Preview surface (#FFFFFF or #111827 for white ink)
  fontFamily: FontOption;
  layout: LayoutStyle;
  stampSizeId: string;
  widthCm: number;
  heightCm: number;
  stampShape: StampShape;
  borderStyle: StampBorderStyle;
  borderWidth: number; // 1 to 5
  iconSize: number; // 18 to 72
  iconPosition?: number; // rotation -45 to 45
  iconOffsetX?: number; // drag offset in SVG viewBox units
  iconOffsetY?: number; // drag offset in SVG viewBox units
  textOffsetX?: number; // drag offset in SVG viewBox units
  textOffsetY?: number; // drag offset in SVG viewBox units
  iconScale?: number; // corner-handle scale multiplier (0.35 to 2.5)
  textScale?: number; // corner-handle scale multiplier (0.45 to 2.4)
  companyTextSize: number; // 14 to 48
  sloganTextSize: number; // 9 to 20
  letterSpacing: number; // 0 to 8
  uppercaseText?: boolean;
  industry: string;
  styleTag: 'Pen Stamp' | 'Office Rect' | 'Square Seal' | 'Round Seal' | 'Business Logo' | 'Minimalist';
  isAiGenerated?: boolean;
  conceptReasoning?: string;
}

export type ActiveTab = 'studio' | 'templates' | 'sizes' | 'previews' | 'orders' | 'admin';

export interface IndustryCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
}
