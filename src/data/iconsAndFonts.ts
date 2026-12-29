import { FontOption, IndustryCategory, InkColorId, InkColorOption, StampSizePreset } from '../types';

/**
 * STRICT 6-COLOR FLASH STAMP INK PALETTE FOR SIGNLOGO.IN
 * Only Black, Green, Blue, Violet, White, and Red are permitted.
 */
export const INK_COLORS: InkColorOption[] = [
  {
    id: 'black',
    name: 'Black',
    hex: '#000000',
    surfaceHex: '#FFFFFF',
    description: 'Standard crisp black flash ink for documents & invoices'
  },
  {
    id: 'blue',
    name: 'Blue',
    hex: '#1D4ED8',
    surfaceHex: '#FFFFFF',
    description: 'Official royal blue ink for authorized signatures & offices'
  },
  {
    id: 'red',
    name: 'Red',
    hex: '#DC2626',
    surfaceHex: '#FFFFFF',
    description: 'High-visibility red ink for urgent, paid, or seal stamps'
  },
  {
    id: 'green',
    name: 'Green',
    hex: '#15803D',
    surfaceHex: '#FFFFFF',
    description: 'Verified green ink for eco, clinic & approval marks'
  },
  {
    id: 'violet',
    name: 'Violet',
    hex: '#6D28D9',
    surfaceHex: '#FFFFFF',
    description: 'Distinctive violet ink for retail, boutiques & banks'
  },
  {
    id: 'white',
    name: 'White',
    hex: '#FFFFFF',
    surfaceHex: '#111827',
    description: 'Opaque white ink for dark packaging, kraft boxes & cards'
  }
];

export const INK_COLOR_MAP: Record<InkColorId, InkColorOption> = INK_COLORS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<InkColorId, InkColorOption>
);

export function getInkColorOption(id?: string): InkColorOption {
  if (!id) return INK_COLOR_MAP.black;
  const normalized = id.toLowerCase().trim();
  if (normalized in INK_COLOR_MAP) {
    return INK_COLOR_MAP[normalized as InkColorId];
  }
  if (normalized === 'voilate' || normalized === 'purple') return INK_COLOR_MAP.violet;
  const byHex = INK_COLORS.find((c) => c.hex.toLowerCase() === normalized);
  return byHex || INK_COLOR_MAP.black;
}

/**
 * REAL PHYSICAL FLASH STAMP SIZES (signlogo.in)
 */
export const DIGITAL_PACK_PRICE_INR = 299;

export const STAMP_SIZE_PRESETS: StampSizePreset[] = [
  {
    id: '3x1-pen',
    label: '3 × 1 cm Pen Stamp',
    shortLabel: '3 × 1 cm',
    widthCm: 3,
    heightCm: 1,
    shape: 'rect',
    category: 'pen',
    description: 'Slim pocket & pen stamp for name, mobile, or short brand mark',
    maxRecommendedLines: 2,
    priceInr: 299
  },
  {
    id: '4x1.5-pocket',
    label: '4 × 1.5 cm Pocket Rect',
    shortLabel: '4 × 1.5 cm',
    widthCm: 4,
    heightCm: 1.5,
    shape: 'rect',
    category: 'pen',
    description: 'Compact name & designation stamp for doctors, lawyers & staff',
    maxRecommendedLines: 2,
    priceInr: 249
  },
  {
    id: '5x2-office',
    label: '5 × 2 cm Office Rect',
    shortLabel: '5 × 2 cm',
    widthCm: 5,
    heightCm: 2,
    shape: 'rect',
    category: 'rect',
    description: 'Classic rectangular stamp for business address, GST or logo',
    maxRecommendedLines: 3,
    priceInr: 349
  },
  {
    id: '2x5-vertical',
    label: '2 × 5 cm Vertical Stamp',
    shortLabel: '2 × 5 cm',
    widthCm: 2,
    heightCm: 5,
    shape: 'rect',
    category: 'rect',
    description: 'Tall vertical layout for badge marks, margins & side labels',
    maxRecommendedLines: 3,
    priceInr: 349
  },
  {
    id: '3x3-square',
    label: '3 × 3 cm Square Seal',
    shortLabel: '3 × 3 cm',
    widthCm: 3,
    heightCm: 3,
    shape: 'square',
    category: 'square',
    description: 'Balanced square format for shop emblems, monograms & packaging',
    maxRecommendedLines: 3,
    priceInr: 399
  },
  {
    id: '3x3-round',
    label: '3 × 3 cm Round Stamp',
    shortLabel: '3 cm Round',
    widthCm: 3,
    heightCm: 3,
    shape: 'circle',
    category: 'round',
    description: 'Compact circular stamp for approvals, cafés & boutique seals',
    maxRecommendedLines: 2,
    priceInr: 349
  },
  {
    id: '4x4-round',
    label: '4 × 4 cm Round Seal',
    shortLabel: '4 cm Round',
    widthCm: 4,
    heightCm: 4,
    shape: 'circle',
    category: 'round',
    description: 'Full-size company seal for official letters & certificates',
    maxRecommendedLines: 3,
    priceInr: 449
  },
  {
    id: '4.5x3-oval',
    label: '4.5 × 3 cm Oval Stamp',
    shortLabel: '4.5 × 3 cm',
    widthCm: 4.5,
    heightCm: 3,
    shape: 'oval',
    category: 'round',
    description: 'Classic oval seal for notary, pharmacy & artisan studio logos',
    maxRecommendedLines: 3,
    priceInr: 449
  }
];

export function getStampPriceInr(stampSizeId?: string, widthCm = 3, heightCm = 1): number {
  const preset = STAMP_SIZE_PRESETS.find((s) => s.id === stampSizeId);
  if (preset) return preset.priceInr;
  const area = Math.max(2, widthCm * heightCm);
  return Math.max(249, Math.round((180 + area * 20) / 10) * 10 - 1);
}

export function getStampSizePreset(id?: string): StampSizePreset {
  return STAMP_SIZE_PRESETS.find((s) => s.id === id) || STAMP_SIZE_PRESETS[0];
}

export const AVAILABLE_FONTS: { name: FontOption; label: string; style: string; bestFor: string }[] = [
  { name: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', style: 'Clean Geometric Sans', bestFor: 'Pen Stamps & Modern Logos' },
  { name: 'Montserrat', label: 'Montserrat', style: 'Bold Stamp Sans', bestFor: 'Office Address & Industrial' },
  { name: 'Outfit', label: 'Outfit', style: 'Rounded Crisp Sans', bestFor: 'Retail, Clinics & Tech' },
  { name: 'Poppins', label: 'Poppins', style: 'Balanced Readable Sans', bestFor: 'Small 3×1 cm Impressions' },
  { name: 'Playfair Display', label: 'Playfair Display', style: 'Classic Serif', bestFor: 'Boutiques, Cafes & Jewelry' },
  { name: 'Cinzel', label: 'Cinzel', style: 'Engraved Seal Serif', bestFor: 'Legal, Notary & Round Seals' },
  { name: 'Syne', label: 'Syne', style: 'Wide Display', bestFor: 'Creative Studios & Apparel' },
  { name: 'Pacifico', label: 'Pacifico', style: 'Signature Script', bestFor: 'Bakeries & Personal Signatures' }
];

export interface ExtendedIndustryCategory extends IndustryCategory {
  symbols: string[];
  sampleLine2: string;
}

export const INDUSTRY_CATEGORIES: ExtendedIndustryCategory[] = [
  {
    id: 'office',
    name: 'Office & Business',
    icon: 'Briefcase',
    description: 'Authorized signatory, paid/received & company address stamps.',
    symbols: ['Stamp', 'Briefcase', 'Building2', 'FileCheck2'],
    sampleLine2: 'AUTHORIZED SIGNATORY'
  },
  {
    id: 'medical',
    name: 'Doctor & Clinic',
    icon: 'Stethoscope',
    description: '3×1 cm pen stamps and hospital seals with clear medical icons.',
    symbols: ['Stethoscope', 'HeartPulse', 'ShieldCheck', 'Heart'],
    sampleLine2: 'MBBS · REG. NO. 48219'
  },
  {
    id: 'legal',
    name: 'Advocate & Notary',
    icon: 'Scale',
    description: 'Formal round and rectangular seals for advocates & notaries.',
    symbols: ['Scale', 'Landmark', 'ScrollText', 'ShieldCheck'],
    sampleLine2: 'ADVOCATE & NOTARY'
  },
  {
    id: 'accounting',
    name: 'CA, Tax & Finance',
    icon: 'Calculator',
    description: 'Chartered accountant, GST audit & banking verification stamps.',
    symbols: ['Calculator', 'BadgeCheck', 'Receipt', 'Landmark'],
    sampleLine2: 'CHARTERED ACCOUNTANT'
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy & Lab',
    icon: 'Pill',
    description: 'Medical store, diagnostic lab & chemist prescription stamps.',
    symbols: ['Pill', 'FlaskConical', 'HeartPulse', 'CheckCircle2'],
    sampleLine2: '24×7 MEDICAL STORE'
  },
  {
    id: 'retail',
    name: 'Shop, Retail & Kirana',
    icon: 'ShoppingBag',
    description: 'Store seals for bills, carry bags, receipts & price tags.',
    symbols: ['ShoppingBag', 'Store', 'ShoppingCart', 'Tag'],
    sampleLine2: 'RETAIL & WHOLESALE'
  },
  {
    id: 'food',
    name: 'Cafe & Bakery',
    icon: 'Coffee',
    description: 'Minimalist flat stamps for cups, sleeves & takeaway boxes.',
    symbols: ['Coffee', 'Croissant', 'Utensils', 'ChefHat'],
    sampleLine2: 'FRESH ARTISAN KITCHEN'
  },
  {
    id: 'education',
    name: 'School & Academy',
    icon: 'GraduationCap',
    description: 'Principal, library, coaching & exam verification stamps.',
    symbols: ['GraduationCap', 'BookOpen', 'Award', 'Pencil'],
    sampleLine2: 'PRINCIPAL · ACADEMY'
  },
  {
    id: 'realestate',
    name: 'Real Estate & Builders',
    icon: 'Home',
    description: 'Architect, property developer & site engineer stamps.',
    symbols: ['Home', 'Building2', 'Compass', 'Ruler'],
    sampleLine2: 'DEVELOPERS & ARCHITECTS'
  },
  {
    id: 'logistics',
    name: 'Logistics & Courier',
    icon: 'Truck',
    description: 'Dispatch, parcel packaging & import/export shipping marks.',
    symbols: ['Truck', 'Package', 'Box', 'Globe'],
    sampleLine2: 'EXPRESS DISPATCH'
  },
  {
    id: 'salon',
    name: 'Salon, Beauty & Boutique',
    icon: 'Scissors',
    description: 'Unisex salon, studio, tailoring & fashion label stamps.',
    symbols: ['Scissors', 'Sparkles', 'Shirt', 'Crown'],
    sampleLine2: 'HAIR & BEAUTY STUDIO'
  },
  {
    id: 'jewelry',
    name: 'Jewelry & Gold',
    icon: 'Gem',
    description: 'Hallmark style flat emblems for jewelers & luxury boxes.',
    symbols: ['Gem', 'Crown', 'Diamond', 'Star'],
    sampleLine2: 'FINE GOLD & DIAMONDS'
  },
  {
    id: 'auto',
    name: 'Auto, Garage & Hardware',
    icon: 'Wrench',
    description: 'Service center, spare parts, workshop & tool marks.',
    symbols: ['Wrench', 'Car', 'Cog', 'Hammer'],
    sampleLine2: 'AUTO SERVICE & SPARES'
  },
  {
    id: 'fitness',
    name: 'Fitness, Gym & Sports',
    icon: 'Dumbbell',
    description: 'Bold athletic & club seals for memberships & merchandise.',
    symbols: ['Dumbbell', 'Trophy', 'Flame', 'Zap'],
    sampleLine2: 'FITNESS & TRAINING CLUB'
  },
  {
    id: 'photography',
    name: 'Photo, Media & Design',
    icon: 'Camera',
    description: 'Studio copyright, print proofing & portfolio stamps.',
    symbols: ['Camera', 'Aperture', 'Film', 'PenTool'],
    sampleLine2: 'CREATIVE MEDIA STUDIO'
  },
  {
    id: 'tech',
    name: 'Tech, IT & Electronics',
    icon: 'Cpu',
    description: 'Clean hardware, warranty & digital agency stamps.',
    symbols: ['Cpu', 'Code', 'Wifi', 'Zap'],
    sampleLine2: 'IT & SYSTEMS LABS'
  },
  {
    id: 'organic',
    name: 'Organic, Farm & Eco',
    icon: 'Leaf',
    description: 'Natural, handmade, nursery & eco-friendly packaging seals.',
    symbols: ['Leaf', 'Sprout', 'Trees', 'Sun'],
    sampleLine2: '100% NATURAL & ORGANIC'
  },
  {
    id: 'pets',
    name: 'Pets, Vet & Dairy',
    icon: 'PawPrint',
    description: 'Veterinary clinics, pet shops, grooming & dairy farm stamps.',
    symbols: ['PawPrint', 'Dog', 'Cat', 'Fish'],
    sampleLine2: 'PET CARE & VETERINARY'
  },
  {
    id: 'travel',
    name: 'Hotel, Tour & Travel',
    icon: 'Plane',
    description: 'Travel agencies, hotels, resorts, tickets & visa desks.',
    symbols: ['Plane', 'Hotel', 'Luggage', 'Bus'],
    sampleLine2: 'TOURS & TRAVELS'
  },
  {
    id: 'music',
    name: 'Music, Events & Decor',
    icon: 'Music',
    description: 'Event planners, DJs, sound rental, gifts & wedding cards.',
    symbols: ['Music', 'Mic', 'Clapperboard', 'Gift'],
    sampleLine2: 'EVENTS & PRODUCTIONS'
  }
];

export function getIndustryCategory(id?: string): ExtendedIndustryCategory {
  return INDUSTRY_CATEGORIES.find((c) => c.id === id) || INDUSTRY_CATEGORIES[0];
}

export const AVAILABLE_ICONS = [
  // Text only
  { name: 'None', category: 'Text Only', tags: ['no icon', 'plain', 'text', 'pen'] },

  // Office, Official & Seals
  { name: 'Stamp', category: 'Office & Business', tags: ['stamp', 'seal', 'sign', 'mark', 'office'] },
  { name: 'Briefcase', category: 'Office & Business', tags: ['office', 'work', 'business', 'consulting'] },
  { name: 'Building2', category: 'Office & Business', tags: ['company', 'corporate', 'tower', 'real estate'] },
  { name: 'FileCheck2', category: 'Office & Business', tags: ['document', 'verified', 'approved', 'invoice'] },
  { name: 'CheckCircle2', category: 'Office & Business', tags: ['approved', 'verified', 'paid', 'ok'] },
  { name: 'CircleCheckBig', category: 'Office & Business', tags: ['checked', 'done', 'pass', 'ok'] },
  { name: 'SquareCheckBig', category: 'Office & Business', tags: ['checkbox', 'approved', 'verified'] },
  { name: 'CheckCheck', category: 'Office & Business', tags: ['double check', 'delivered', 'verified'] },
  { name: 'ClipboardCheck', category: 'Office & Business', tags: ['qc', 'inspected', 'passed', 'audit'] },
  { name: 'FolderCheck', category: 'Office & Business', tags: ['file', 'verified', 'records'] },
  { name: 'FileSignature', category: 'Office & Business', tags: ['signed', 'authorized', 'signature'] },
  { name: 'Shield', category: 'Office & Business', tags: ['security', 'trust', 'badge'] },
  { name: 'ShieldCheck', category: 'Office & Business', tags: ['certified', 'verified', 'official'] },
  { name: 'ShieldHalf', category: 'Office & Business', tags: ['crest', 'guard', 'emblem'] },
  { name: 'Award', category: 'Office & Business', tags: ['quality', 'award', 'seal', 'school'] },
  { name: 'Ribbon', category: 'Office & Business', tags: ['badge', 'honor', 'certified'] },
  { name: 'Medal', category: 'Office & Business', tags: ['prize', 'top', 'quality', 'gold'] },
  { name: 'Verified', category: 'Office & Business', tags: ['tick', 'genuine', 'original'] },
  { name: 'Bookmark', category: 'Office & Business', tags: ['tag', 'mark', 'save'] },
  { name: 'BookmarkCheck', category: 'Office & Business', tags: ['verified', 'approved', 'saved'] },
  { name: 'Flag', category: 'Office & Business', tags: ['priority', 'office', 'banner'] },
  { name: 'Paperclip', category: 'Office & Business', tags: ['attach', 'office', 'stationery'] },
  { name: 'Key', category: 'Office & Business', tags: ['access', 'locksmith', 'property', 'key'] },
  { name: 'Lock', category: 'Office & Business', tags: ['secure', 'private', 'confidential'] },
  { name: 'Handshake', category: 'Office & Business', tags: ['deal', 'partner', 'agency', 'contract'] },
  { name: 'Users', category: 'Office & Business', tags: ['team', 'hr', 'club', 'group'] },
  { name: 'UserCheck', category: 'Office & Business', tags: ['member', 'staff', 'verified'] },
  { name: 'IdCard', category: 'Office & Business', tags: ['id', 'badge', 'pass', 'employee'] },
  { name: 'Phone', category: 'Office & Business', tags: ['call', 'mobile', 'contact', 'tel'] },
  { name: 'Mail', category: 'Office & Business', tags: ['email', 'letter', 'post'] },
  { name: 'MapPin', category: 'Office & Business', tags: ['location', 'address', 'pin', 'branch'] },
  { name: 'Clock', category: 'Office & Business', tags: ['time', 'urgent', '24x7', 'hours'] },
  { name: 'CalendarCheck', category: 'Office & Business', tags: ['date', 'booking', 'appointment'] },
  { name: 'Feather', category: 'Office & Business', tags: ['sign', 'writer', 'author'] },
  { name: 'Hexagon', category: 'Office & Business', tags: ['geometric', 'badge', 'industrial'] },
  { name: 'Octagon', category: 'Office & Business', tags: ['stop', 'warning', 'badge'] },
  { name: 'Triangle', category: 'Office & Business', tags: ['delta', 'minimal', 'shape'] },
  { name: 'CircleDot', category: 'Office & Business', tags: ['target', 'mark', 'dot'] },
  { name: 'Asterisk', category: 'Office & Business', tags: ['star', 'symbol', 'mark'] },
  { name: 'AtSign', category: 'Office & Business', tags: ['email', 'handle', 'web'] },
  { name: 'Hash', category: 'Office & Business', tags: ['number', 'no', 'tag'] },
  { name: 'Plus', category: 'Office & Business', tags: ['add', 'cross', 'clinic', 'plus'] },
  { name: 'Infinity', category: 'Office & Business', tags: ['loop', 'endless', 'brand'] },
  { name: 'Smile', category: 'Office & Business', tags: ['happy', 'feedback', 'kids', 'care'] },

  // Doctor, Medical, Dental & Pharmacy
  { name: 'Stethoscope', category: 'Doctor & Clinic', tags: ['doctor', 'clinic', 'medical', 'mbbs'] },
  { name: 'HeartPulse', category: 'Doctor & Clinic', tags: ['hospital', 'health', 'clinic', 'cardio'] },
  { name: 'Hospital', category: 'Doctor & Clinic', tags: ['hospital', 'nursing', 'clinic', 'medical'] },
  { name: 'Cross', category: 'Doctor & Clinic', tags: ['medical', 'first aid', 'clinic', 'red cross'] },
  { name: 'ShieldPlus', category: 'Doctor & Clinic', tags: ['insurance', 'health', 'protection'] },
  { name: 'Activity', category: 'Doctor & Clinic', tags: ['ecg', 'pulse', 'clinic', 'fitness'] },
  { name: 'Ambulance', category: 'Doctor & Clinic', tags: ['emergency', 'medical', 'rescue'] },
  { name: 'Syringe', category: 'Doctor & Clinic', tags: ['vaccine', 'injection', 'clinic'] },
  { name: 'Thermometer', category: 'Doctor & Clinic', tags: ['fever', 'temperature', 'checkup'] },
  { name: 'Microscope', category: 'Pharmacy & Lab', tags: ['pathology', 'lab', 'test', 'science'] },
  { name: 'Dna', category: 'Pharmacy & Lab', tags: ['genetics', 'biotech', 'lab', 'clinic'] },
  { name: 'Pill', category: 'Pharmacy & Lab', tags: ['pharmacy', 'chemist', 'medicine', 'tablet'] },
  { name: 'FlaskConical', category: 'Pharmacy & Lab', tags: ['lab', 'diagnostic', 'pathology', 'science'] },
  { name: 'Bandage', category: 'Doctor & Clinic', tags: ['care', 'aid', 'clinic', 'ortho'] },
  { name: 'Eye', category: 'Doctor & Clinic', tags: ['optical', 'eye', 'vision', 'ophthalmic'] },
  { name: 'Glasses', category: 'Doctor & Clinic', tags: ['optician', 'eyewear', 'specs', 'optical'] },
  { name: 'Ear', category: 'Doctor & Clinic', tags: ['ent', 'hearing', 'clinic'] },
  { name: 'Brain', category: 'Doctor & Clinic', tags: ['neuro', 'mind', 'mental', 'coaching'] },
  { name: 'Bone', category: 'Doctor & Clinic', tags: ['ortho', 'dental', 'physio'] },
  { name: 'Baby', category: 'Doctor & Clinic', tags: ['pediatric', 'kids', 'baby', 'maternity'] },
  { name: 'Heart', category: 'Doctor & Clinic', tags: ['care', 'health', 'wellness'] },

  // Advocate, Notary, CA & Finance
  { name: 'Scale', category: 'Advocate & Notary', tags: ['advocate', 'lawyer', 'justice', 'legal'] },
  { name: 'Gavel', category: 'Advocate & Notary', tags: ['judge', 'court', 'auction', 'law'] },
  { name: 'Landmark', category: 'Advocate & Notary', tags: ['court', 'bank', 'notary', 'gov'] },
  { name: 'ScrollText', category: 'Advocate & Notary', tags: ['deed', 'notary', 'contract', 'law'] },
  { name: 'BookMarked', category: 'Advocate & Notary', tags: ['constitution', 'register', 'law'] },
  { name: 'FileText', category: 'Advocate & Notary', tags: ['document', 'deed', 'stamp', 'paper'] },
  { name: 'PenLine', category: 'Advocate & Notary', tags: ['sign', 'signature', 'writer', 'author'] },
  { name: 'Signature', category: 'Advocate & Notary', tags: ['sign', 'autograph', 'authorized'] },
  { name: 'Library', category: 'Advocate & Notary', tags: ['archive', 'court', 'university', 'books'] },
  { name: 'University', category: 'Advocate & Notary', tags: ['college', 'institute', 'gov', 'bank'] },
  { name: 'ShieldAlert', category: 'Advocate & Notary', tags: ['caution', 'urgent', 'legal', 'security'] },
  { name: 'Calculator', category: 'CA, Tax & Finance', tags: ['ca', 'tax', 'gst', 'accounting'] },
  { name: 'BadgeCheck', category: 'CA, Tax & Finance', tags: ['verified', 'auditor', 'tax', 'approved'] },
  { name: 'Receipt', category: 'CA, Tax & Finance', tags: ['bill', 'invoice', 'gst', 'paid'] },
  { name: 'IndianRupee', category: 'CA, Tax & Finance', tags: ['rupee', 'inr', 'payment', 'paid', 'gst'] },
  { name: 'DollarSign', category: 'CA, Tax & Finance', tags: ['usd', 'export', 'finance', 'cash'] },
  { name: 'Euro', category: 'CA, Tax & Finance', tags: ['eur', 'import', 'forex'] },
  { name: 'Banknote', category: 'CA, Tax & Finance', tags: ['cash', 'paid', 'money', 'finance'] },
  { name: 'Coins', category: 'CA, Tax & Finance', tags: ['gold', 'savings', 'finance', 'bank'] },
  { name: 'Wallet', category: 'CA, Tax & Finance', tags: ['pay', 'finance', 'money'] },
  { name: 'CreditCard', category: 'CA, Tax & Finance', tags: ['card', 'bank', 'pos', 'pay'] },
  { name: 'PiggyBank', category: 'CA, Tax & Finance', tags: ['savings', 'chit', 'deposit', 'fund'] },
  { name: 'TrendingUp', category: 'CA, Tax & Finance', tags: ['growth', 'stocks', 'trading', 'profit'] },
  { name: 'Percent', category: 'CA, Tax & Finance', tags: ['tax', 'discount', 'offer', 'gst'] },
  { name: 'PieChart', category: 'CA, Tax & Finance', tags: ['analytics', 'audit', 'report'] },
  { name: 'BarChart3', category: 'CA, Tax & Finance', tags: ['finance', 'stats', 'report'] },

  // Retail, Shop, Kirana & Packaging
  { name: 'ShoppingBag', category: 'Shop & Retail', tags: ['shop', 'boutique', 'bag', 'store'] },
  { name: 'ShoppingBasket', category: 'Shop & Retail', tags: ['grocery', 'supermarket', 'mart'] },
  { name: 'Store', category: 'Shop & Retail', tags: ['store', 'kirana', 'shop', 'mart'] },
  { name: 'ShoppingCart', category: 'Shop & Retail', tags: ['supermarket', 'mart', 'retail'] },
  { name: 'Tag', category: 'Shop & Retail', tags: ['price', 'brand', 'merch', 'retail'] },
  { name: 'Tags', category: 'Shop & Retail', tags: ['wholesale', 'mrp', 'labels'] },
  { name: 'Barcode', category: 'Shop & Retail', tags: ['sku', 'product', 'billing'] },
  { name: 'QrCode', category: 'Shop & Retail', tags: ['upi', 'scan', 'pay', 'link'] },
  { name: 'Gift', category: 'Shop & Retail', tags: ['gift', 'hamper', 'novelty', 'event'] },
  { name: 'PercentCircle', category: 'Shop & Retail', tags: ['sale', 'offer', 'discount'] },
  { name: 'Ticket', category: 'Shop & Retail', tags: ['coupon', 'entry', 'pass', 'booking'] },
  { name: 'BellRing', category: 'Shop & Retail', tags: ['service', 'bell', 'alert', 'hotel'] },
  { name: 'PackageCheck', category: 'Shop & Retail', tags: ['qc', 'packed', 'checked', 'dispatch'] },

  // Cafe, Bakery, Restaurant & Food
  { name: 'Coffee', category: 'Cafe & Bakery', tags: ['cafe', 'coffee', 'tea', 'cup'] },
  { name: 'Croissant', category: 'Cafe & Bakery', tags: ['bakery', 'pastry', 'bread', 'cake'] },
  { name: 'CakeSlice', category: 'Cafe & Bakery', tags: ['cake', 'dessert', 'bakery', 'sweet'] },
  { name: 'Cookie', category: 'Cafe & Bakery', tags: ['biscuit', 'bakery', 'sweet', 'snacks'] },
  { name: 'Utensils', category: 'Cafe & Bakery', tags: ['restaurant', 'kitchen', 'hotel', 'food'] },
  { name: 'UtensilsCrossed', category: 'Cafe & Bakery', tags: ['dining', 'bistro', 'catering'] },
  { name: 'ChefHat', category: 'Cafe & Bakery', tags: ['chef', 'catering', 'kitchen', 'bakery'] },
  { name: 'Pizza', category: 'Cafe & Bakery', tags: ['pizza', 'fast food', 'cafe'] },
  { name: 'Sandwich', category: 'Cafe & Bakery', tags: ['burger', 'snack', 'cafe'] },
  { name: 'IceCreamCone', category: 'Cafe & Bakery', tags: ['gelato', 'dairy', 'dessert', 'parlor'] },
  { name: 'CupSoda', category: 'Cafe & Bakery', tags: ['juice', 'shake', 'beverage', 'tea'] },
  { name: 'Soup', category: 'Cafe & Bakery', tags: ['biryani', 'curry', 'mess', 'tiffin'] },
  { name: 'Wheat', category: 'Cafe & Bakery', tags: ['flour', 'grain', 'bakery', 'agro', 'mill'] },
  { name: 'Apple', category: 'Cafe & Bakery', tags: ['fruit', 'fresh', 'organic', 'diet'] },
  { name: 'Cherry', category: 'Cafe & Bakery', tags: ['fruit', 'sweet', 'bakery'] },
  { name: 'Citrus', category: 'Cafe & Bakery', tags: ['juice', 'fresh', 'lemon', 'organic'] },
  { name: 'Wine', category: 'Cafe & Bakery', tags: ['bar', 'lounge', 'drink'] },
  { name: 'Beer', category: 'Cafe & Bakery', tags: ['pub', 'brewery', 'craft'] },

  // Education, School & Academy
  { name: 'GraduationCap', category: 'School & Academy', tags: ['school', 'college', 'degree', 'academy'] },
  { name: 'School', category: 'School & Academy', tags: ['school', 'building', 'campus'] },
  { name: 'BookOpen', category: 'School & Academy', tags: ['library', 'books', 'coaching', 'study'] },
  { name: 'Book', category: 'School & Academy', tags: ['publisher', 'books', 'notebook'] },
  { name: 'NotebookPen', category: 'School & Academy', tags: ['tuition', 'exam', 'notes', 'classes'] },
  { name: 'Backpack', category: 'School & Academy', tags: ['students', 'kids', 'bags', 'school'] },
  { name: 'Pencil', category: 'School & Academy', tags: ['tuition', 'notes', 'craft', 'draw'] },
  { name: 'DraftingCompass', category: 'School & Academy', tags: ['geometry', 'architect', 'maths'] },
  { name: 'Languages', category: 'School & Academy', tags: ['translation', 'english', 'classes'] },
  { name: 'Palette', category: 'School & Academy', tags: ['art', 'paint', 'studio', 'kids'] },

  // Real Estate, Construction & Interiors
  { name: 'Home', category: 'Real Estate & Builders', tags: ['house', 'property', 'homes', 'villa'] },
  { name: 'Building', category: 'Real Estate & Builders', tags: ['apartment', 'flat', 'tower'] },
  { name: 'Castle', category: 'Real Estate & Builders', tags: ['heritage', 'estate', 'royal', 'palace'] },
  { name: 'Warehouse', category: 'Real Estate & Builders', tags: ['godown', 'factory', 'storage'] },
  { name: 'HardHat', category: 'Real Estate & Builders', tags: ['contractor', 'civil', 'construction'] },
  { name: 'BrickWall', category: 'Real Estate & Builders', tags: ['masonry', 'cement', 'builder'] },
  { name: 'Compass', category: 'Real Estate & Builders', tags: ['architect', 'survey', 'design'] },
  { name: 'Ruler', category: 'Real Estate & Builders', tags: ['builder', 'civil', 'interior', 'engineer'] },
  { name: 'Paintbrush', category: 'Real Estate & Builders', tags: ['interior', 'painter', 'decor'] },
  { name: 'PaintRoller', category: 'Real Estate & Builders', tags: ['painting', 'contractor', 'hardware'] },
  { name: 'BedDouble', category: 'Real Estate & Builders', tags: ['furniture', 'mattress', 'hotel', 'home'] },
  { name: 'Sofa', category: 'Real Estate & Builders', tags: ['furniture', 'interior', 'showroom'] },
  { name: 'Lamp', category: 'Real Estate & Builders', tags: ['lighting', 'electrical', 'decor'] },
  { name: 'DoorOpen', category: 'Real Estate & Builders', tags: ['doors', 'plywood', 'hardware', 'entry'] },
  { name: 'Fence', category: 'Real Estate & Builders', tags: ['farmhouse', 'plot', 'land', 'estate'] },
  { name: 'Drill', category: 'Real Estate & Builders', tags: ['tools', 'carpenter', 'fabrication'] },
  { name: 'Shovel', category: 'Real Estate & Builders', tags: ['landscape', 'garden', 'construction'] },

  // Logistics, Courier, Travel & Hotel
  { name: 'Truck', category: 'Logistics & Courier', tags: ['transport', 'courier', 'delivery', 'fleet'] },
  { name: 'Package', category: 'Logistics & Courier', tags: ['parcel', 'shipping', 'dispatch'] },
  { name: 'Box', category: 'Logistics & Courier', tags: ['carton', 'warehouse', 'packing'] },
  { name: 'Container', category: 'Logistics & Courier', tags: ['cargo', 'export', 'freight'] },
  { name: 'Globe', category: 'Logistics & Courier', tags: ['export', 'import', 'world', 'global'] },
  { name: 'Globe2', category: 'Logistics & Courier', tags: ['international', 'overseas', 'visa'] },
  { name: 'Plane', category: 'Hotel, Tour & Travel', tags: ['flight', 'travel', 'visa', 'airport'] },
  { name: 'Hotel', category: 'Hotel, Tour & Travel', tags: ['hotel', 'lodge', 'resort', 'stay'] },
  { name: 'Luggage', category: 'Hotel, Tour & Travel', tags: ['tours', 'travel', 'bag', 'trip'] },
  { name: 'Bus', category: 'Hotel, Tour & Travel', tags: ['bus', 'travels', 'transport', 'yatra'] },
  { name: 'TrainFront', category: 'Hotel, Tour & Travel', tags: ['rail', 'ticket', 'cargo'] },
  { name: 'Ship', category: 'Logistics & Courier', tags: ['marine', 'port', 'export', 'cargo'] },
  { name: 'Anchor', category: 'Logistics & Courier', tags: ['naval', 'marine', 'coastal', 'trust'] },
  { name: 'Map', category: 'Hotel, Tour & Travel', tags: ['tours', 'guide', 'route', 'survey'] },
  { name: 'Navigation', category: 'Logistics & Courier', tags: ['gps', 'express', 'delivery'] },
  { name: 'Route', category: 'Logistics & Courier', tags: ['roadways', 'fleet', 'courier'] },
  { name: 'Send', category: 'Logistics & Courier', tags: ['sent', 'dispatched', 'post', 'mail'] },
  { name: 'Rocket', category: 'Tech & IT', tags: ['startup', 'fast', 'express', 'launch'] },
  { name: 'Tent', category: 'Hotel, Tour & Travel', tags: ['camp', 'trek', 'events', 'outdoor'] },

  // Salon, Boutique, Jewelry & Fashion
  { name: 'Scissors', category: 'Salon & Boutique', tags: ['salon', 'barber', 'tailor', 'hair'] },
  { name: 'Shirt', category: 'Salon & Boutique', tags: ['apparel', 'garment', 'boutique', 'tailor'] },
  { name: 'Handbag', category: 'Salon & Boutique', tags: ['purse', 'fashion', 'ladies', 'boutique'] },
  { name: 'Footprints', category: 'Salon & Boutique', tags: ['footwear', 'shoes', 'spa', 'baby'] },
  { name: 'Watch', category: 'Jewelry & Gold', tags: ['watch', 'clock', 'luxury', 'service'] },
  { name: 'Umbrella', category: 'Salon & Boutique', tags: ['insurance', 'monsoon', 'protection'] },
  { name: 'Sparkles', category: 'Salon & Boutique', tags: ['beauty', 'studio', 'clean', 'spa'] },
  { name: 'Sparkle', category: 'Salon & Boutique', tags: ['shine', 'clean', 'cosmetics'] },
  { name: 'WandSparkles', category: 'Salon & Boutique', tags: ['makeup', 'bridal', 'magic', 'salon'] },
  { name: 'Flower', category: 'Salon & Boutique', tags: ['florist', 'spa', 'ayurveda', 'pooja'] },
  { name: 'Flower2', category: 'Salon & Boutique', tags: ['lotus', 'wellness', 'yoga', 'beauty'] },
  { name: 'HeartHandshake', category: 'Salon & Boutique', tags: ['ngo', 'trust', 'welfare', 'wedding'] },
  { name: 'Crown', category: 'Jewelry & Gold', tags: ['royal', 'jewelry', 'luxury', 'gold'] },
  { name: 'Gem', category: 'Jewelry & Gold', tags: ['diamond', 'jewel', 'gems', 'ring'] },
  { name: 'Diamond', category: 'Jewelry & Gold', tags: ['crystal', 'luxury', 'gold'] },
  { name: 'Star', category: 'Jewelry & Gold', tags: ['rating', 'quality', 'top'] },
  { name: 'Stars', category: 'Jewelry & Gold', tags: ['premium', 'celebration', 'sparkle'] },
  { name: 'Moon', category: 'Jewelry & Gold', tags: ['night', 'crescent', 'islam', 'calm'] },
  { name: 'MoonStar', category: 'Jewelry & Gold', tags: ['crescent', 'star', 'festival', 'royal'] },

  // Auto, Garage & Hardware
  { name: 'Wrench', category: 'Auto & Garage', tags: ['garage', 'repair', 'mechanic', 'tools'] },
  { name: 'Car', category: 'Auto & Garage', tags: ['motors', 'auto', 'vehicle', 'car'] },
  { name: 'Bike', category: 'Auto & Garage', tags: ['cycle', 'bike', 'delivery', 'sports'] },
  { name: 'Tractor', category: 'Auto & Garage', tags: ['farm', 'agro', 'machinery', 'tractor'] },
  { name: 'Cog', category: 'Auto & Garage', tags: ['machinery', 'engineering', 'parts'] },
  { name: 'Settings', category: 'Auto & Garage', tags: ['gear', 'spare', 'industrial', 'service'] },
  { name: 'Hammer', category: 'Auto & Garage', tags: ['hardware', 'carpenter', 'build'] },
  { name: 'Nut', category: 'Auto & Garage', tags: ['bolt', 'hardware', 'steel', 'fastener'] },
  { name: 'Gauge', category: 'Auto & Garage', tags: ['speed', 'pressure', 'service', 'meter'] },
  { name: 'Fuel', category: 'Auto & Garage', tags: ['petrol', 'diesel', 'pump', 'oil'] },
  { name: 'Plug', category: 'Auto & Garage', tags: ['electrical', 'wiring', 'power'] },
  { name: 'BatteryCharging', category: 'Auto & Garage', tags: ['inverter', 'ev', 'battery', 'solar'] },

  // Fitness, Gym & Sports
  { name: 'Dumbbell', category: 'Fitness & Sports', tags: ['gym', 'fitness', 'workout'] },
  { name: 'Trophy', category: 'Fitness & Sports', tags: ['sports', 'club', 'champion'] },
  { name: 'Flame', category: 'Fitness & Sports', tags: ['energy', 'hot', 'grill', 'fitness'] },
  { name: 'Timer', category: 'Fitness & Sports', tags: ['sprint', 'coach', 'express', 'time'] },
  { name: 'Target', category: 'Fitness & Sports', tags: ['archery', 'focus', 'goal', 'academy'] },
  { name: 'Swords', category: 'Fitness & Sports', tags: ['martial', 'karate', 'crest', 'sports'] },
  { name: 'Volleyball', category: 'Fitness & Sports', tags: ['sports', 'ball', 'club', 'school'] },
  { name: 'Mountain', category: 'Fitness & Sports', tags: ['trek', 'adventure', 'peak', 'water'] },
  { name: 'Waves', category: 'Fitness & Sports', tags: ['pool', 'swim', 'water', 'ro'] },

  // Photo, Media, Music & Events
  { name: 'Camera', category: 'Photo & Media', tags: ['photo', 'studio', 'wedding'] },
  { name: 'Aperture', category: 'Photo & Media', tags: ['lens', 'camera', 'creative'] },
  { name: 'Film', category: 'Photo & Media', tags: ['video', 'cinema', 'production'] },
  { name: 'Video', category: 'Photo & Media', tags: ['videography', 'reels', 'media'] },
  { name: 'Clapperboard', category: 'Music, Events & Decor', tags: ['cinema', 'film', 'events', 'shoot'] },
  { name: 'Mic', category: 'Music, Events & Decor', tags: ['podcast', 'singer', 'dj', 'audio'] },
  { name: 'Music', category: 'Music, Events & Decor', tags: ['music', 'class', 'band', 'dj'] },
  { name: 'Headphones', category: 'Music, Events & Decor', tags: ['audio', 'studio', 'sound'] },
  { name: 'Speaker', category: 'Music, Events & Decor', tags: ['dj', 'sound', 'rental', 'events'] },
  { name: 'PenTool', category: 'Photo & Media', tags: ['graphic', 'vector', 'design'] },
  { name: 'Brush', category: 'Photo & Media', tags: ['painting', 'art', 'print', 'flex'] },
  { name: 'Image', category: 'Photo & Media', tags: ['frame', 'gallery', 'print', 'photo'] },
  { name: 'Focus', category: 'Photo & Media', tags: ['target', 'lens', 'studio', 'cctv'] },

  // Tech, IT, Mobile & Electronics
  { name: 'Cpu', category: 'Tech & IT', tags: ['computer', 'hardware', 'tech', 'it'] },
  { name: 'CircuitBoard', category: 'Tech & IT', tags: ['pcb', 'electronics', 'repair'] },
  { name: 'Code', category: 'Tech & IT', tags: ['software', 'dev', 'web'] },
  { name: 'Wifi', category: 'Tech & IT', tags: ['network', 'isp', 'telecom'] },
  { name: 'Zap', category: 'Tech & IT', tags: ['electric', 'flash', 'fast', 'power'] },
  { name: 'Smartphone', category: 'Tech & IT', tags: ['mobile', 'repair', 'phone', 'store'] },
  { name: 'Laptop', category: 'Tech & IT', tags: ['computer', 'service', 'sales', 'it'] },
  { name: 'Monitor', category: 'Tech & IT', tags: ['display', 'cyber', 'office', 'it'] },
  { name: 'Printer', category: 'Tech & IT', tags: ['xerox', 'printing', 'press', 'stamp'] },
  { name: 'Server', category: 'Tech & IT', tags: ['hosting', 'cloud', 'data'] },
  { name: 'Database', category: 'Tech & IT', tags: ['software', 'erp', 'data'] },
  { name: 'Router', category: 'Tech & IT', tags: ['broadband', 'fiber', 'wifi'] },
  { name: 'Radio', category: 'Tech & IT', tags: ['broadcast', 'audio', 'telecom'] },
  { name: 'Satellite', category: 'Tech & IT', tags: ['dish', 'cable', 'gps', 'telecom'] },
  { name: 'Cable', category: 'Tech & IT', tags: ['wire', 'fiber', 'electric', 'repair'] },
  { name: 'Fingerprint', category: 'Tech & IT', tags: ['biometric', 'aadhaar', 'security', 'kyc'] },
  { name: 'ScanLine', category: 'Tech & IT', tags: ['scanner', 'barcode', 'xerox', 'lab'] },

  // Organic, Farm, Water & Eco
  { name: 'Leaf', category: 'Organic & Eco', tags: ['organic', 'ayurveda', 'tea', 'eco'] },
  { name: 'Sprout', category: 'Organic & Eco', tags: ['nursery', 'farm', 'agro', 'plant'] },
  { name: 'Trees', category: 'Organic & Eco', tags: ['timber', 'park', 'nature', 'farm'] },
  { name: 'TreePine', category: 'Organic & Eco', tags: ['resort', 'hills', 'wood', 'eco'] },
  { name: 'TreeDeciduous', category: 'Organic & Eco', tags: ['garden', 'nursery', 'green'] },
  { name: 'Sun', category: 'Organic & Eco', tags: ['solar', 'energy', 'morning', 'farm'] },
  { name: 'ThermometerSun', category: 'Organic & Eco', tags: ['solar', 'greenhouse', 'weather'] },
  { name: 'Droplet', category: 'Organic & Eco', tags: ['water', 'ro', 'oil', 'blood', 'dairy'] },
  { name: 'Droplets', category: 'Organic & Eco', tags: ['aqua', 'purifier', 'wash', 'water'] },
  { name: 'Wind', category: 'Organic & Eco', tags: ['ac', 'cooling', 'fan', 'energy'] },
  { name: 'CloudSun', category: 'Organic & Eco', tags: ['agro', 'solar', 'nature', 'weather'] },
  { name: 'Snowflake', category: 'Organic & Eco', tags: ['cold', 'ac', 'fridge', 'ice', 'dairy'] },
  { name: 'Recycle', category: 'Organic & Eco', tags: ['eco', 'scrap', 'plastic', 'green'] },

  // Pets, Veterinary & Wildlife
  { name: 'PawPrint', category: 'Pets, Vet & Dairy', tags: ['pet', 'vet', 'dog', 'cat', 'grooming'] },
  { name: 'Dog', category: 'Pets, Vet & Dairy', tags: ['kennel', 'dog', 'pet', 'vet'] },
  { name: 'Cat', category: 'Pets, Vet & Dairy', tags: ['cat', 'pet', 'clinic', 'grooming'] },
  { name: 'Fish', category: 'Pets, Vet & Dairy', tags: ['aquarium', 'seafood', 'fish', 'pets'] },
  { name: 'Bird', category: 'Pets, Vet & Dairy', tags: ['poultry', 'bird', 'pets', 'farm'] },
  { name: 'Bug', category: 'Pets, Vet & Dairy', tags: ['pest control', 'agri', 'spray'] }
];
