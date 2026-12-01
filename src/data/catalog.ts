import type {Product, ProductReview, ShippingMethod} from '../types/store';

export const TAX_RATE = 0.03;
export const FIRST_ORDER_DISCOUNT_RATE = 0.25;

export function getFirstOrderPriceCents(priceCents: number): number {
  return priceCents - Math.round(priceCents * FIRST_ORDER_DISCOUNT_RATE);
}

export const DEMO_CATALOG: Product[] = [
  {
    id: 'solis-desk-lamp',
    slug: 'solis-architectural-lamp',
    name: 'Solis Architectural Desk Lamp',
    category: 'Lighting',
    priceCents: 249900,
    tagline: 'Precision-milled anodized aluminum task luminaire with stepless 2700K–4500K dimming.',
    description:
      'CNC-milled from solid 6061 aerospace aluminum with an internal friction-hinge arm that holds exact studio angles without exposed springs. High-CRI 97+ optical diffuser eliminates glare across drafting tables and monitors.',
    dimensions: '420 × 165 × 440 mm',
    materials: 'Bead-blasted 6061 aluminum, optical PMMA',
    warranty: '2-year studio hardware warranty',
    badge: 'Flagship Showcase',
    imageUrl: '/src/assets/images/product_solis_lamp_1796113146174.jpg',
    variants: [
      {id: 'solis-silver', name: 'Natural Anodized', finishHex: '#C7C9CC', sku: 'KV-LMP-01S', stock: 18, tone: 'default'},
      {
        id: 'solis-obsidian',
        name: 'Matte Obsidian',
        finishHex: '#232528',
        sku: 'KV-LMP-01B',
        stock: 11,
        tone: 'obsidian',
        imageUrl: '/src/assets/images/product_solis_lamp_obsidian_1796116857392.jpg',
      },
    ],
  },
  {
    id: 'monolith-studio-speaker',
    slug: 'monolith-acoustic-speaker',
    name: 'Monolith Acoustic Speaker',
    category: 'Audio',
    priceCents: 499900,
    tagline: 'Reference bookshelf wireless monitor with solid knurled aluminum rotary attenuator.',
    description:
      'Engineered inside a damped mineral-composite enclosure for low-resonance bass accuracy. Pairs lossless Wi-Fi AirPlay and Bluetooth 5.3 with a tactile stepped volume wheel machined from solid billet aluminum.',
    dimensions: '260 × 175 × 165 mm',
    materials: 'Mineral-filled enclosure, woven acoustic cloth, billet aluminum',
    warranty: '3-year acoustic warranty',
    badge: 'Limited Run',
    imageUrl: '/src/assets/images/product_monolith_speaker_1796113147265.jpg',
    variants: [
      {id: 'mono-charcoal', name: 'Slate Charcoal', finishHex: '#323539', sku: 'KV-AUD-02C', stock: 9, tone: 'default'},
      {
        id: 'mono-stone',
        name: 'Chalk Limestone',
        finishHex: '#E5E3DC',
        sku: 'KV-AUD-02L',
        stock: 6,
        tone: 'chalk',
        imageUrl: '/src/assets/images/product_monolith_speaker_chalk_1796116857522.jpg',
      },
    ],
  },
  {
    id: 'tactile-65-keyboard',
    slug: 'tactile-65-mechanical-keyboard',
    name: 'Kova 65 Mechanical Keyboard',
    category: 'Desk & Craft',
    priceCents: 349900,
    tagline: 'Gasket-mounted 65% mechanical keyboard with hot-swap PCB and rotary brass encoder.',
    description:
      'Machined unibody aluminum chassis weighing 1.6 kg for zero desk flex. Features double-shot PBT architectural keycaps, acoustic poron dampening, and QMK/VIA programmability over braided USB-C.',
    dimensions: '318 × 114 × 32 mm',
    materials: 'CNC 6063 aluminum, PBT keycaps, stainless steel weight',
    warranty: '2-year mechanical warranty',
    badge: 'In Stock',
    imageUrl: '/src/assets/images/product_tactile_keyboard_1796113146906.jpg',
    variants: [
      {id: 'kbd-silver', name: 'Raw Silver / Charcoal', finishHex: '#BFC4CA', sku: 'KV-DSK-03S', stock: 14, tone: 'default'},
      {id: 'kbd-graphite', name: 'Anodized Graphite', finishHex: '#3A3E44', sku: 'KV-DSK-03G', stock: 10, tone: 'slate'},
    ],
  },
  {
    id: 'kuro-pour-over-carafe',
    slug: 'kuro-stoneware-carafe',
    name: 'Kuro Stoneware Pour-Over Set',
    category: 'Tableware',
    priceCents: 129900,
    tagline: 'Kiln-fired matte black stoneware dripper paired with borosilicate carafe and walnut collar.',
    description:
      'Hand-finished ribbed stoneware cone maintains optimal thermal stability during extraction, resting neatly atop a laboratory-grade borosilicate vessel wrapped in oiled American black walnut.',
    dimensions: '132 × 132 × 215 mm (600 ml)',
    materials: 'High-fire stoneware, borosilicate glass, American walnut',
    warranty: '1-year craftsmanship guarantee',
    badge: 'Small Batch',
    imageUrl: '/src/assets/images/product_ceramic_carafe_1796113147051.jpg',
    variants: [
      {id: 'kuro-walnut', name: 'Matte Basalt / Walnut', finishHex: '#2B2B2A', sku: 'KV-TBL-04W', stock: 22, tone: 'default'},
      {id: 'kuro-ash', name: 'Raw Ash / White Oak', finishHex: '#A69D91', sku: 'KV-TBL-04O', stock: 15, tone: 'warm'},
    ],
  },
  {
    id: 'grade5-titanium-flask',
    slug: 'grade5-titanium-flask',
    name: 'Grade-5 Titanium Travel Flask',
    category: 'Tableware',
    priceCents: 99900,
    tagline: 'Double-wall vacuum insulated 480 ml vessel in pure bead-blasted titanium.',
    description:
      'Naturally flavor-neutral and half the weight of stainless steel. Features a precision-knurled leakproof cap with medical-grade silicone seal, engineered to keep beverages hot for 12 hours or chilled for 24.',
    dimensions: '72 × 72 × 210 mm (480 ml)',
    materials: 'Grade-5 titanium alloy, food-grade silicone gasket',
    warranty: 'Lifetime structural warranty',
    badge: 'In Stock',
    imageUrl: '/src/assets/images/product_titanium_flask_1796113147865.jpg',
    variants: [
      {id: 'ti-raw', name: 'Bead-Blasted Titanium', finishHex: '#9E9E98', sku: 'KV-TBL-05T', stock: 30, tone: 'default'},
      {id: 'ti-slate', name: 'DLC Smoked Slate', finishHex: '#46494E', sku: 'KV-TBL-05S', stock: 16, tone: 'slate'},
    ],
  },
  {
    id: 'atelier-merino-throw',
    slug: 'atelier-merino-wool-throw',
    name: 'Atelier Heavyweight Merino Throw',
    category: 'Desk & Craft',
    priceCents: 189900,
    tagline: 'Loomed from 100% extra-fine Australian merino wool with reinforced architectural rib border.',
    description:
      'Woven at 420 GSM for year-round studio warmth and crisp drape across reading chairs or benches. Finished with a subtle vegetable-tanned leather atelier tab and pre-washed for zero pilling.',
    dimensions: '1400 × 2000 mm',
    materials: '100% extra-fine merino wool (420 GSM)',
    warranty: '2-year textile care guarantee',
    badge: 'In Stock',
    imageUrl: '/src/assets/images/product_merino_throw_1796113148721.jpg',
    variants: [
      {id: 'wool-slate', name: 'Architectural Slate', finishHex: '#6F7378', sku: 'KV-HM-06S', stock: 12, tone: 'default'},
      {id: 'wool-oat', name: 'Undyed Oatmeal', finishHex: '#D7D2C8', sku: 'KV-HM-06O', stock: 8, tone: 'warm'},
    ],
  },
  {
    id: 'linear-opal-pendant',
    slug: 'linear-opal-pendant',
    name: 'Linea Brass & Opal Pendant',
    category: 'Lighting',
    priceCents: 549900,
    tagline: 'Five hand-blown matte opal glass spheres suspended along a solid brushed brass beam.',
    description:
      'Designed for dining tables, studio islands, and conference rooms. Features warm 2700K dimmable LED modules inside mouth-blown triplex opal glass diffusers for uniform, shadow-free illumination.',
    dimensions: '1320 × 140 × 650 mm (adjustable drop)',
    materials: 'Brushed architectural brass, mouth-blown opal glass',
    warranty: '3-year lighting warranty',
    badge: 'Studio Edition',
    imageUrl: '/src/assets/images/product_linear_pendant_1796115291212.jpg',
    variants: [
      {id: 'pendant-brass', name: 'Brushed Brass', finishHex: '#B89B5E', sku: 'KV-LMP-07B', stock: 7, tone: 'default'},
      {
        id: 'pendant-bronze',
        name: 'Aged Bronze',
        finishHex: '#4E4337',
        sku: 'KV-LMP-07Z',
        stock: 5,
        tone: 'bronze',
        imageUrl: '/src/assets/images/product_linear_pendant_bronze_1796116860926.jpg',
      },
    ],
  },
  {
    id: 'halo-wall-sconce',
    slug: 'halo-architectural-sconce',
    name: 'Halo Linear Wall Sconce',
    category: 'Lighting',
    priceCents: 199900,
    tagline: 'Indirect architectural wall bar casting an upward and downward ambient glow.',
    description:
      'Extruded aluminum profile engineered to wash textured plaster, hallways, or reading nooks in soft warm 2700K indirect illumination with zero visible hardware fasteners.',
    dimensions: '520 × 65 × 58 mm',
    materials: 'Powder-coated extruded aluminum, acrylic lens',
    warranty: '2-year studio hardware warranty',
    badge: 'In Stock',
    imageUrl: '/src/assets/images/product_prism_sconce_1796115291436.jpg',
    variants: [
      {id: 'sconce-charcoal', name: 'Matte Charcoal', finishHex: '#2C2E31', sku: 'KV-LMP-08C', stock: 16, tone: 'default'},
      {
        id: 'sconce-chalk',
        name: 'Chalk White',
        finishHex: '#ECEAE4',
        sku: 'KV-LMP-08W',
        stock: 14,
        tone: 'chalk',
        imageUrl: '/src/assets/images/product_prism_sconce_white_1796116858000.jpg',
      },
    ],
  },
  {
    id: 'planar-reference-headphones',
    slug: 'planar-reference-headphones',
    name: 'Auralis Planar Studio Headphones',
    category: 'Audio',
    priceCents: 649900,
    tagline: 'Open-back planar magnetic transducers housed in CNC-machined aluminum yokes.',
    description:
      'Tuned for critical studio listening with ultra-low distortion 100 mm planar drivers, perforated lambskin earpads, and a braided oxygen-free copper cable with dual mini-XLR connectors.',
    dimensions: '215 × 185 × 105 mm (410 g)',
    materials: 'CNC 6061 aluminum, lambskin leather, braided OFC cable',
    warranty: '3-year acoustic warranty',
    badge: 'Flagship Audio',
    imageUrl: '/src/assets/images/product_planar_headphones_1796115291793.jpg',
    variants: [
      {id: 'hp-silver', name: 'Obsidian / Silver', finishHex: '#26282B', sku: 'KV-AUD-09S', stock: 8, tone: 'default'},
      {
        id: 'hp-white',
        name: 'Chalk White',
        finishHex: '#F2F0EB',
        sku: 'KV-AUD-09W',
        stock: 10,
        tone: 'chalk',
        imageUrl: '/src/assets/images/product_headphones_white_1796116857242.jpg',
      },
    ],
  },
  {
    id: 'slate-belt-turntable',
    slug: 'slate-belt-turntable',
    name: 'Strata Belt-Drive Turntable',
    category: 'Audio',
    priceCents: 899900,
    tagline: 'High-mass mineral slate plinth paired with a machined aluminum platter and carbon tonearm.',
    description:
      'Built on a 9 kg vibration-damped composite slate base with optical speed stabilization (33⅓ and 45 RPM) and a factory-calibrated moving-magnet cartridge ready for immediate playback.',
    dimensions: '435 × 345 × 125 mm',
    materials: 'Composite slate plinth, 6061 aluminum platter, carbon fiber arm',
    warranty: '3-year mechanical & audio warranty',
    badge: 'Limited Run',
    imageUrl: '/src/assets/images/product_turntable_deck_1796115296976.jpg',
    variants: [
      {id: 'tt-slate', name: 'Basalt Slate / Silver', finishHex: '#35383D', sku: 'KV-AUD-10S', stock: 5, tone: 'default'},
      {
        id: 'tt-walnut',
        name: 'Smoked Walnut / Silver',
        finishHex: '#6E4B34',
        sku: 'KV-AUD-10W',
        stock: 4,
        tone: 'bronze',
        imageUrl: '/src/assets/images/product_turntable_walnut_1796116861134.jpg',
      },
    ],
  },
  {
    id: 'walnut-brass-valet',
    slug: 'walnut-brass-valet-system',
    name: 'Modular Walnut & Brass Desk Valet',
    category: 'Desk & Craft',
    priceCents: 149900,
    tagline: 'Precision-routed American walnut tray with anodized pen dock and solid brass catchall.',
    description:
      'Keeps daily tools, notebooks, watches, and fountain pens organized within recessed felt-lined compartments. Magnetic side rails let the brass valet dock flush on either side.',
    dimensions: '340 × 220 × 28 mm',
    materials: 'Solid American walnut, brushed brass, merino wool felt',
    warranty: '2-year craftsmanship guarantee',
    badge: 'In Stock',
    imageUrl: '/src/assets/images/product_valet_organizer_1796115292152.jpg',
    variants: [
      {id: 'valet-walnut', name: 'Walnut / Brushed Brass', finishHex: '#6E4B34', sku: 'KV-DSK-11W', stock: 19, tone: 'default'},
      {id: 'valet-ebony', name: 'Ebonized Ash / Steel', finishHex: '#2C2C2E', sku: 'KV-DSK-11E', stock: 13, tone: 'obsidian'},
    ],
  },
  {
    id: 'fluted-espresso-duo',
    slug: 'fluted-espresso-cup-duo',
    name: 'Fluted Stoneware Espresso Duo',
    category: 'Tableware',
    priceCents: 69900,
    tagline: 'Pair of ribbed matte basalt stoneware espresso cups with turned white oak saucers.',
    description:
      'Thick-walled 90 ml stoneware preserves espresso crema temperature while remaining comfortable in hand. Paired with CNC-turned solid white oak saucers sealed with food-safe beeswax.',
    dimensions: '68 × 68 × 62 mm (2 × 90 ml)',
    materials: 'Vitrified matte stoneware, solid white oak',
    warranty: '1-year tableware guarantee',
    badge: 'In Stock',
    imageUrl: '/src/assets/images/product_espresso_cups_1796115292851.jpg',
    variants: [
      {id: 'esp-basalt', name: 'Basalt / White Oak', finishHex: '#2E3033', sku: 'KV-TBL-12B', stock: 26, tone: 'default'},
      {id: 'esp-sand', name: 'Raw Sand / Walnut', finishHex: '#C2B7A8', sku: 'KV-TBL-12S', stock: 18, tone: 'warm'},
    ],
  },
];

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: 'rev-101',
    productId: 'solis-desk-lamp',
    authorName: 'Vikram Sharma',
    rating: 5,
    comment: 'Zero monitor glare and the hinge stays rock solid wherever I position it. Feels like a lab instrument.',
    createdAt: '2026-11-12T10:20:00Z',
    verifiedPurchase: true,
  },
  {
    id: 'rev-102',
    productId: 'solis-desk-lamp',
    authorName: 'Elena Rostova',
    rating: 5,
    comment: 'The natural anodized finish matches my studio setup perfectly. Worth every rupee.',
    createdAt: '2026-11-18T14:45:00Z',
    verifiedPurchase: true,
  },
  {
    id: 'rev-103',
    productId: 'monolith-studio-speaker',
    authorName: 'Rohan Mehta',
    rating: 5,
    comment: 'Clean midrange clarity and that machined aluminum volume dial is addictive to use.',
    createdAt: '2026-11-15T09:10:00Z',
    verifiedPurchase: true,
  },
  {
    id: 'rev-104',
    productId: 'tactile-65-keyboard',
    authorName: 'Ananya Nair',
    rating: 5,
    comment: 'Heavy aluminum body with a deep, muted sound profile right out of the box.',
    createdAt: '2026-11-20T16:00:00Z',
    verifiedPurchase: true,
  },
  {
    id: 'rev-105',
    productId: 'kuro-pour-over-carafe',
    authorName: 'Marcus Chen',
    rating: 4,
    comment: 'Beautiful pour-over ritual every morning. The walnut collar stays cool even with boiling water.',
    createdAt: '2026-11-10T08:30:00Z',
    verifiedPurchase: true,
  },
  {
    id: 'rev-106',
    productId: 'planar-reference-headphones',
    authorName: 'Siddharth Rao',
    rating: 5,
    comment: 'Incredible soundstage and separation for mixing and late-night listening.',
    createdAt: '2026-11-22T19:15:00Z',
    verifiedPurchase: true,
  },
];

export function evaluatePromoCode(
  rawCode: string,
  subtotalCents: number,
  shippingMethod: ShippingMethod,
): {
  valid: boolean;
  code: string | null;
  discountCents: number;
  freeShipping: boolean;
  description: string;
} {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return {valid: false, code: null, discountCents: 0, freeShipping: false, description: ''};
  }
  if (code === 'FIRST25') {
    return {
      valid: true,
      code,
      discountCents: Math.round(subtotalCents * 0.25),
      freeShipping: false,
      description: '25% off first-order discount applied',
    };
  }
  if (code === 'DEMO10') {
    return {
      valid: true,
      code,
      discountCents: Math.round(subtotalCents * 0.1),
      freeShipping: false,
      description: '10% off studio catalog applied',
    };
  }
  if (code === 'KOVA20') {
    if (subtotalCents >= 150000) {
      return {
        valid: true,
        code,
        discountCents: 30000,
        freeShipping: false,
        description: 'Instant ₹300 order discount applied',
      };
    }
    return {
      valid: false,
      code: null,
      discountCents: 0,
      freeShipping: false,
      description: 'KOVA20 requires a minimum order of ₹1,500',
    };
  }
  if (code === 'FREESHIP') {
    return {
      valid: true,
      code,
      discountCents: 0,
      freeShipping: true,
      description:
        shippingMethod === 'express'
          ? 'Complimentary express courier shipping applied'
          : 'Complimentary standard courier shipping applied',
    };
  }
  return {
    valid: false,
    code: null,
    discountCents: 0,
    freeShipping: false,
    description: 'Promo code not recognized (try FIRST25, DEMO10, KOVA20, or FREESHIP)',
  };
}
