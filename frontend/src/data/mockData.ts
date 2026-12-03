import { Garment, Outfit, Recommendation, TryOnJob } from '../types';

export const MOCK_GARMENTS: Garment[] = [
  {
    id: 'garment-1',
    name: 'Structured Double-Breasted Wool Blazer',
    brand: 'Atelier Modern',
    category: 'outerwear',
    description:
      'Tailored from rich 100% virgin wool, featuring sharp padded shoulders, peaked lapels, and horn buttons. An enduring piece for deliberate layering.',
    material: '100% Virgin Wool, Cupro Lining',
    careInstructions: 'Dry clean only by luxury garment specialist.',
    price: 680,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-1-1', garmentId: 'garment-1', sku: 'BLZ-BLK-38', colorName: 'Obsidian Black', colorHex: '#18181b', size: '38R', stockQuantity: 6 },
      { id: 'v-1-2', garmentId: 'garment-1', sku: 'BLZ-BLK-40', colorName: 'Obsidian Black', colorHex: '#18181b', size: '40R', stockQuantity: 4 },
      { id: 'v-1-3', garmentId: 'garment-1', sku: 'BLZ-CAM-38', colorName: 'Camel Gold', colorHex: '#C9A96E', size: '38R', stockQuantity: 3 },
    ],
    tags: ['Tailored', 'Minimalist', 'Editorial', 'Outerwear'],
    styleCategories: ['Formal', 'Classic', 'Minimal'],
    seasons: ['Fall', 'Winter'],
    inStock: true,
    createdAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'garment-2',
    name: 'Silk Charmeuse Bias-Cut Slip Gown',
    brand: 'Maison Éthérée',
    category: 'dresses',
    description:
      'Cut on the bias for effortless drape across the torso and hips. Crafted in liquid silk charmeuse with delicate French seam construction and adjustable micro-straps.',
    material: '100% Mulberry Silk Charmeuse (19mm)',
    careInstructions: 'Hand wash cold with silk detergent or dry clean.',
    price: 495,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-2-1', garmentId: 'garment-2', sku: 'DRS-CHM-S', colorName: 'Rose Dust', colorHex: '#b76e79', size: 'S', stockQuantity: 8 },
      { id: 'v-2-2', garmentId: 'garment-2', sku: 'DRS-CHM-M', colorName: 'Rose Dust', colorHex: '#b76e79', size: 'M', stockQuantity: 12 },
      { id: 'v-2-3', garmentId: 'garment-2', sku: 'DRS-IVY-S', colorName: 'Champagne Ivory', colorHex: '#f5eedc', size: 'S', stockQuantity: 5 },
    ],
    tags: ['Silk', 'Evening', 'Minimalist', 'Slip Gown'],
    styleCategories: ['Formal', 'Bohemian', 'Minimal'],
    seasons: ['Spring', 'Summer', 'Fall'],
    inStock: true,
    createdAt: '2026-02-01T14:30:00Z',
  },
  {
    id: 'garment-3',
    name: 'Pleated High-Waisted Wide Leg Trousers',
    brand: 'Studio Drape',
    category: 'trousers',
    description:
      'Deep double front pleats create sculptural volume in motion. Finished with an extended tab waistband, side slip pockets, and full drape cuffs.',
    material: '70% Wool, 30% Mohair blend',
    careInstructions: 'Dry clean only.',
    price: 380,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-3-1', garmentId: 'garment-3', sku: 'TRS-NVY-30', colorName: 'Midnight Slate', colorHex: '#272733', size: '30', stockQuantity: 9 },
      { id: 'v-3-2', garmentId: 'garment-3', sku: 'TRS-NVY-32', colorName: 'Midnight Slate', colorHex: '#272733', size: '32', stockQuantity: 15 },
    ],
    tags: ['High-Waist', 'Pleated', 'Tailored', 'Sculptural'],
    styleCategories: ['Classic', 'Casual', 'Formal'],
    seasons: ['Fall', 'Winter', 'Spring'],
    inStock: true,
    createdAt: '2026-01-20T11:15:00Z',
  },
  {
    id: 'garment-4',
    name: 'Cashmere Ribbed Mockneck Sweater',
    brand: 'Nordic Contour',
    category: 'knitwear',
    description:
      'Spun from 7-gauge Grade-A Mongolian cashmere with tactile ottoman ribbing. Features dropped shoulders and extended ribbed cuffs designed to pool softly at the wrists.',
    material: '100% Grade-A Mongolian Cashmere',
    careInstructions: 'Hand wash cold or gentle wool cycle; dry flat.',
    price: 420,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-4-1', garmentId: 'garment-4', sku: 'KNT-OAT-S', colorName: 'Oatmeal Melange', colorHex: '#dfc491', size: 'S', stockQuantity: 10 },
      { id: 'v-4-2', garmentId: 'garment-4', sku: 'KNT-OAT-M', colorName: 'Oatmeal Melange', colorHex: '#dfc491', size: 'M', stockQuantity: 8 },
    ],
    tags: ['Cashmere', 'Knitwear', 'Cozy Luxury', 'Layering'],
    styleCategories: ['Minimal', 'Casual', 'Classic'],
    seasons: ['Fall', 'Winter'],
    inStock: true,
    createdAt: '2026-01-10T09:00:00Z',
  },
  {
    id: 'garment-5',
    name: 'Overdyed Raw Denim Carpenter Jacket',
    brand: 'Format Tokyo',
    category: 'jackets',
    description:
      'Constructed from 13.5oz Kurabo selvedge Japanese denim, dipped in natural botanical indigo. Reinforced triple-needle seams with antiqued copper rivets.',
    material: '100% Japanese Selvedge Cotton Denim',
    careInstructions: 'Cold soak inside out; hang dry in shade.',
    price: 360,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-5-1', garmentId: 'garment-5', sku: 'JKT-DNM-M', colorName: 'Indigo Raw', colorHex: '#1e293b', size: 'M', stockQuantity: 7 },
      { id: 'v-5-2', garmentId: 'garment-5', sku: 'JKT-DNM-L', colorName: 'Indigo Raw', colorHex: '#1e293b', size: 'L', stockQuantity: 5 },
    ],
    tags: ['Selvedge', 'Streetwear', 'Utilitarian', 'Denim'],
    styleCategories: ['Streetwear', 'Casual', 'Edgy'],
    seasons: ['Spring', 'Fall'],
    inStock: true,
    createdAt: '2026-02-12T16:00:00Z',
  },
  {
    id: 'garment-6',
    name: 'Asymmetric Pleated Poplin Shirtdress',
    brand: 'Studio Drape',
    category: 'dresses',
    description:
      'Crisp Egyptian cotton poplin cut with sharp asymmetrical hemline pleating, concealed button placket, and exaggerated cuffs.',
    material: '100% Giza Cotton Poplin',
    careInstructions: 'Machine wash warm, steam press.',
    price: 340,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-6-1', garmentId: 'garment-6', sku: 'DRS-POP-S', colorName: 'Pure Chalk', colorHex: '#f4f4f5', size: 'S', stockQuantity: 11 },
      { id: 'v-6-2', garmentId: 'garment-6', sku: 'DRS-POP-M', colorName: 'Pure Chalk', colorHex: '#f4f4f5', size: 'M', stockQuantity: 9 },
    ],
    tags: ['Poplin', 'Architectural', 'Crisp White', 'Shirtdress'],
    styleCategories: ['Minimal', 'Casual', 'Classic'],
    seasons: ['Spring', 'Summer'],
    inStock: true,
    createdAt: '2026-02-18T12:00:00Z',
  },
  {
    id: 'garment-7',
    name: 'Italian Virgin Wool Charcoal Tailored Suit',
    brand: 'Sartoria Milano',
    category: 'outerwear',
    description:
      'Impeccably tailored two-piece men\'s suit crafted from Super 130s Italian virgin wool. Features clean roped shoulders, half-canvas chest construction, and hand-stitched pick lapels.',
    material: '100% Super 130s Italian Virgin Wool, Cupro Bemberg Lining',
    careInstructions: 'Specialist dry clean only.',
    price: 1150,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-7-1', garmentId: 'garment-7', sku: 'SUT-CHR-38R', colorName: 'Charcoal Slate', colorHex: '#2b2d42', size: '38R', stockQuantity: 5 },
      { id: 'v-7-2', garmentId: 'garment-7', sku: 'SUT-CHR-40R', colorName: 'Charcoal Slate', colorHex: '#2b2d42', size: '40R', stockQuantity: 7 },
      { id: 'v-7-3', garmentId: 'garment-7', sku: 'SUT-CHR-42R', colorName: 'Charcoal Slate', colorHex: '#2b2d42', size: '42R', stockQuantity: 4 },
    ],
    tags: ['Tailored', 'Menswear', 'Formal', 'Italian Wool', 'Executive'],
    styleCategories: ['Formal', 'Classic'],
    seasons: ['Fall', 'Winter', 'Spring'],
    inStock: true,
    createdAt: '2026-02-20T10:00:00Z',
  },
  {
    id: 'garment-8',
    name: 'Raw Mulberry Silk Relaxed Overshirt',
    brand: 'Atelier Modern',
    category: 'tops',
    description:
      'Fluid relaxed-fit overshirt woven from slubbed raw mulberry silk. Designed with a structured camp collar, Mother of Pearl buttons, and relaxed French cuffs.',
    material: '100% Unbleached Raw Mulberry Silk',
    careInstructions: 'Hand wash cold or gentle dry clean.',
    price: 340,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-8-1', garmentId: 'garment-8', sku: 'SHT-RAW-M', colorName: 'Ecru Sand', colorHex: '#e6ded3', size: 'M', stockQuantity: 8 },
      { id: 'v-8-2', garmentId: 'garment-8', sku: 'SHT-RAW-L', colorName: 'Ecru Sand', colorHex: '#e6ded3', size: 'L', stockQuantity: 10 },
    ],
    tags: ['Menswear', 'Silk', 'Minimal', 'Resort', 'Layering'],
    styleCategories: ['Casual', 'Minimal', 'Classic'],
    seasons: ['Spring', 'Summer', 'Fall'],
    inStock: true,
    createdAt: '2026-02-21T11:30:00Z',
  },
  {
    id: 'garment-9',
    name: 'Double-Faced Cashmere Belted Trench',
    brand: 'Maison Éthérée',
    category: 'outerwear',
    description:
      'Iconic outerwear silhouette reimagined in double-faced unlined cashmere. Features storm flaps, a detachable self-belt with horn ring closure, and deep welt pockets.',
    material: '100% Grade-A Double-Faced Cashmere',
    careInstructions: 'Dry clean only by cashmere specialist.',
    price: 1280,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-9-1', garmentId: 'garment-9', sku: 'TRN-CAM-S', colorName: 'Warm Camel', colorHex: '#c19a6b', size: 'S', stockQuantity: 4 },
      { id: 'v-9-2', garmentId: 'garment-9', sku: 'TRN-CAM-M', colorName: 'Warm Camel', colorHex: '#c19a6b', size: 'M', stockQuantity: 6 },
    ],
    tags: ['Trench', 'Cashmere', 'Editorial', 'Unisex', 'Investment'],
    styleCategories: ['Formal', 'Classic', 'Minimal'],
    seasons: ['Fall', 'Winter', 'Spring'],
    inStock: true,
    createdAt: '2026-02-22T08:00:00Z',
  },
  {
    id: 'garment-10',
    name: 'Heavyweight Loopback French Terry Hoodie',
    brand: 'Format Tokyo',
    category: 'tops',
    description:
      'Sculpted streetwear staple knitted from 500gsm organic Japanese cotton. Double-layered hood, seamless raglan sleeves, and rib-knit gussets for architectural structure.',
    material: '100% Organic Japanese Cotton (500gsm)',
    careInstructions: 'Machine wash cold inside out, line dry.',
    price: 240,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-10-1', garmentId: 'garment-10', sku: 'HDY-VNT-M', colorName: 'Washed Ash', colorHex: '#4b5563', size: 'M', stockQuantity: 12 },
      { id: 'v-10-2', garmentId: 'garment-10', sku: 'HDY-VNT-L', colorName: 'Washed Ash', colorHex: '#4b5563', size: 'L', stockQuantity: 9 },
    ],
    tags: ['Streetwear', 'Menswear', 'Heavyweight', 'Contemporary'],
    styleCategories: ['Streetwear', 'Casual', 'Edgy'],
    seasons: ['All Season'],
    inStock: true,
    createdAt: '2026-02-23T15:00:00Z',
  },
  {
    id: 'garment-11',
    name: 'Emerald Silk Velvet Off-Shoulder Column Gown',
    brand: 'Maison Éthérée',
    category: 'dresses',
    description:
      'Sumptuous silk velvet sculpted into a dramatic off-the-shoulder column gown. Features integrated corset boning, subtle mermaid hip flare, and a concealed rear silk zipper.',
    material: '82% Viscose, 18% Mulberry Silk Velvet',
    careInstructions: 'Specialist velvet dry clean only.',
    price: 980,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-11-1', garmentId: 'garment-11', sku: 'DRS-VLV-S', colorName: 'Imperial Emerald', colorHex: '#064e3b', size: 'S', stockQuantity: 6 },
      { id: 'v-11-2', garmentId: 'garment-11', sku: 'DRS-VLV-M', colorName: 'Imperial Emerald', colorHex: '#064e3b', size: 'M', stockQuantity: 8 },
    ],
    tags: ['Haute Couture', 'Evening Dress', 'Silk Velvet', 'Gown'],
    styleCategories: ['Formal', 'Classic'],
    seasons: ['Fall', 'Winter'],
    inStock: true,
    createdAt: '2026-02-24T18:00:00Z',
  },
  {
    id: 'garment-12',
    name: 'Midnight Navy Silk Peak-Lapel Tuxedo',
    brand: 'Sartoria Milano',
    category: 'outerwear',
    description:
      'Black-tie perfection tailored in Super 150s midnight navy Tasmanian wool. Finished with wide silk grosgrain peak lapels, jetted pockets, and braided silk side-stripe trousers.',
    material: '100% Super 150s Tasmanian Wool with Pure Silk Lapels',
    careInstructions: 'Luxury dry clean only.',
    price: 1450,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-12-1', garmentId: 'garment-12', sku: 'TXD-NVY-38R', colorName: 'Midnight Navy', colorHex: '#0f172a', size: '38R', stockQuantity: 4 },
      { id: 'v-12-2', garmentId: 'garment-12', sku: 'TXD-NVY-40R', colorName: 'Midnight Navy', colorHex: '#0f172a', size: '40R', stockQuantity: 6 },
    ],
    tags: ['Tuxedo', 'Black Tie', 'Menswear', 'Formal', 'Silk Lapel'],
    styleCategories: ['Formal', 'Classic'],
    seasons: ['All Season'],
    inStock: true,
    createdAt: '2026-02-25T11:00:00Z',
  },
  {
    id: 'garment-13',
    name: 'Sculptural Draped Crepe Cocktail Dress',
    brand: 'Studio Drape',
    category: 'dresses',
    description:
      'Architectural high-neck midi dress cut in heavy Japanese crepe. Features deliberate asymmetric front draping that wraps softly around the natural waistline.',
    material: '100% Japanese Triacetate Crepe',
    careInstructions: 'Dry clean only.',
    price: 560,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-13-1', garmentId: 'garment-13', sku: 'DRS-CRP-S', colorName: 'Obsidian Noir', colorHex: '#18181b', size: 'S', stockQuantity: 9 },
      { id: 'v-13-2', garmentId: 'garment-13', sku: 'DRS-CRP-M', colorName: 'Obsidian Noir', colorHex: '#18181b', size: 'M', stockQuantity: 11 },
    ],
    tags: ['Crepe', 'Cocktail', 'Sculptural', 'Draped Dress'],
    styleCategories: ['Minimal', 'Formal', 'Classic'],
    seasons: ['Spring', 'Fall', 'Winter'],
    inStock: true,
    createdAt: '2026-02-26T09:30:00Z',
  },
  {
    id: 'garment-14',
    name: 'Pure Normandy Linen Camp-Collar Shirt',
    brand: 'Nordic Contour',
    category: 'tops',
    description:
      'Airy resort shirt woven from pre-washed French Normandy flax. Tailored with a relaxed Cuban collar, Mother of Pearl button closure, and straight vented hem.',
    material: '100% French Normandy Flax Linen',
    careInstructions: 'Machine wash gentle cold; air dry.',
    price: 220,
    currency: 'USD',
    primaryImageUrl:
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80',
    ],
    variants: [
      { id: 'v-14-1', garmentId: 'garment-14', sku: 'SHT-LNN-M', colorName: 'Champagne Flax', colorHex: '#f5eedc', size: 'M', stockQuantity: 14 },
      { id: 'v-14-2', garmentId: 'garment-14', sku: 'SHT-LNN-L', colorName: 'Champagne Flax', colorHex: '#f5eedc', size: 'L', stockQuantity: 10 },
    ],
    tags: ['Linen', 'Resort', 'Menswear', 'Summer', 'Relaxed'],
    styleCategories: ['Casual', 'Minimal'],
    seasons: ['Spring', 'Summer'],
    inStock: true,
    createdAt: '2026-02-27T14:15:00Z',
  },
];

export const MOCK_OUTFITS: Outfit[] = [
  {
    id: 'outfit-1',
    userId: 'user-default',
    name: 'Minimalist Autumn Tailoring',
    description: 'Double-breasted wool blazer grounded by pleated mohair trousers and ribbed cashmere knit.',
    occasionTag: 'Work & Evening',
    seasonTag: 'Fall / Winter',
    previewImageUrl:
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80',
    compatibilityScore: 96,
    isFavorite: true,
    items: [
      { layer: 'top', garmentId: 'garment-4', garment: MOCK_GARMENTS[3] },
      { layer: 'outerwear', garmentId: 'garment-1', garment: MOCK_GARMENTS[0] },
      { layer: 'bottom', garmentId: 'garment-3', garment: MOCK_GARMENTS[2] },
    ],
    createdAt: '2026-02-20T14:00:00Z',
    updatedAt: '2026-02-20T14:00:00Z',
  },
  {
    id: 'outfit-2',
    userId: 'user-default',
    name: 'Evening Silk Fluidity',
    description: 'Charmeuse bias slip dress paired with structured wool outerwear for tactile contrast.',
    occasionTag: 'Evening & Gala',
    seasonTag: 'All Season',
    previewImageUrl:
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80',
    compatibilityScore: 92,
    isFavorite: false,
    items: [
      { layer: 'base', garmentId: 'garment-2', garment: MOCK_GARMENTS[1] },
      { layer: 'outerwear', garmentId: 'garment-1', garment: MOCK_GARMENTS[0] },
    ],
    createdAt: '2026-02-22T19:30:00Z',
    updatedAt: '2026-02-22T19:30:00Z',
  },
];

export const MOCK_RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'rec-1',
    type: 'garment',
    score: 98,
    headline: 'Harmonious Architectural Contrast',
    narrative:
      'The Structured Double-Breasted Wool Blazer enhances your shoulder contour and aligns with your preference for timeless tailoring.',
    garment: MOCK_GARMENTS[0],
    relatedCategory: 'Outerwear',
  },
  {
    id: 'rec-2',
    type: 'outfit',
    score: 94,
    headline: 'Curated Capsule Composition',
    narrative:
      'Combining soft cashmere texture against crisp wool pleats creates an effortless luxury balance for both creative work environments and dinner reservations.',
    outfit: MOCK_OUTFITS[0],
  },
  {
    id: 'rec-3',
    type: 'garment',
    score: 91,
    headline: 'Fluid Evening Essential',
    narrative:
      'Silk Charmeuse in Rose Dust balances warmth and elegance, specifically complementary to subtle earthy color palettes.',
    garment: MOCK_GARMENTS[1],
    relatedCategory: 'Dresses',
  },
];

export const MOCK_TRY_ON_HISTORY: TryOnJob[] = [
  {
    id: 'job-101',
    userId: 'user-default',
    mode: 'PHOTO',
    status: 'COMPLETED',
    progressPercent: 100,
    garmentId: 'garment-1',
    garment: MOCK_GARMENTS[0],
    userImageUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    resultImageUrl:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    createdAt: '2026-02-25T11:20:00Z',
    completedAt: '2026-02-25T11:20:14Z',
    processingTimeMs: 14200,
  },
  {
    id: 'job-102',
    userId: 'user-default',
    mode: 'PHOTO',
    status: 'COMPLETED',
    progressPercent: 100,
    garmentId: 'garment-2',
    garment: MOCK_GARMENTS[1],
    userImageUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    resultImageUrl:
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',
    createdAt: '2026-02-24T16:45:00Z',
    completedAt: '2026-02-24T16:45:11Z',
    processingTimeMs: 11800,
  },
];
