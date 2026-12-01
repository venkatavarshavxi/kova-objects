import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Facebook,
  Heart,
  Instagram,
  Lock,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Truck,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useEffect, useMemo, useState} from 'react';
import {AccountSidebar, type SidebarSection} from './components/AccountSidebar';
import {AuthModal} from './components/AuthModal';
import {CartDrawer} from './components/CartDrawer';
import {CheckoutModal} from './components/CheckoutModal';
import {FinishPreviewImage} from './components/FinishPreviewImage';
import {Header} from './components/Header';
import {KovaMark} from './components/KovaMark';
import {OrdersDrawer} from './components/OrdersDrawer';
import {ProductModal} from './components/ProductModal';
import {WishlistDrawer} from './components/WishlistDrawer';
import {
  DEMO_CATALOG,
  INITIAL_REVIEWS,
  evaluatePromoCode,
  getFirstOrderPriceCents,
} from './data/catalog';
import type {
  CartItem,
  CurrencyCode,
  DemoUser,
  OrderReceipt,
  OrderTrackingStep,
  PendingGateAction,
  Product,
  ProductCategory,
  ProductReview,
  ShippingAddress,
} from './types/store';
import {formatCurrency} from './utils/format';

const USER_STORAGE_KEY = 'kova_demo_user_v1';
const CART_STORAGE_KEY = 'kova_demo_cart_v2';
const WISHLIST_STORAGE_KEY = 'kova_demo_wishlist_v1';
const ORDERS_STORAGE_KEY = 'kova_demo_orders_v2';
const REVIEWS_STORAGE_KEY = 'kova_demo_reviews_v1';
const CURRENCY_STORAGE_KEY = 'kova_demo_currency_v1';
const DEFAULT_ADDRESS_STORAGE_KEY = 'kova_demo_default_address_v1';

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Lighting',
  'Audio',
  'Desk & Craft',
  'Tableware',
];

const TRACKING_SEQUENCE: OrderTrackingStep[] = ['confirmed', 'packed', 'shipped', 'delivered'];

const HERO_SLIDE_IDS = [
  'solis-desk-lamp',
  'planar-reference-headphones',
  'slate-belt-turntable',
  'linear-opal-pendant',
];

type PriceFilter = 'all' | 'under-1500' | '1500-4000' | 'over-4000';
type RatingFilter = 'all' | '4plus' | '5only';
type EditionFilter = 'all' | 'limited' | 'in-stock';

export default function App() {
  const [products, setProducts] = useState<Product[]>(DEMO_CATALOG);
  const currency: CurrencyCode = 'INR';

  const [currentUser, setCurrentUser] = useState<DemoUser | null>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as DemoUser) : null;
    } catch {
      return null;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderReceipt[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderReceipt[]) : [];
    } catch {
      return [];
    }
  });

  const [reviews, setReviews] = useState<ProductReview[]>(() => {
    try {
      const saved = localStorage.getItem(REVIEWS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ProductReview[]) : INITIAL_REVIEWS;
    } catch {
      return INITIAL_REVIEWS;
    }
  });

  const [defaultAddress, setDefaultAddress] = useState<ShippingAddress | null>(() => {
    try {
      const saved = localStorage.getItem(DEFAULT_ADDRESS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ShippingAddress) : null;
    } catch {
      return null;
    }
  });

  const [activeCategory, setActiveCategory] = useState<'All' | ProductCategory>('All');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>('all');
  const [editionFilter, setEditionFilter] = useState<EditionFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const [promoCode, setPromoCode] = useState('');
  const [promoDescription, setPromoDescription] = useState('');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [showcaseVariantIdx, setShowcaseVariantIdx] = useState(0);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarSection, setSidebarSection] = useState<SidebarSection>('menu');
  const [drawerReturnToSidebar, setDrawerReturnToSidebar] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingGateAction | null>(null);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      if (defaultAddress) {
        localStorage.setItem(DEFAULT_ADDRESS_STORAGE_KEY, JSON.stringify(defaultAddress));
      } else {
        localStorage.removeItem(DEFAULT_ADDRESS_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [defaultAddress]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    } catch {
      // Ignore storage quota errors
    }
  }, [currency]);

  const heroSlides = useMemo(
    () =>
      HERO_SLIDE_IDS.map((id) => products.find((p) => p.id === id)).filter(
        (p): p is Product => Boolean(p),
      ),
    [products],
  );

  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
      setShowcaseVariantIdx(0);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [heroPaused, heroSlides.length]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCat = activeCategory === 'All' || p.category === activeCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.materials.toLowerCase().includes(q);

      let matchesPrice = true;
      if (priceFilter === 'under-1500') matchesPrice = p.priceCents < 150000;
      else if (priceFilter === '1500-4000')
        matchesPrice = p.priceCents >= 150000 && p.priceCents <= 400000;
      else if (priceFilter === 'over-4000') matchesPrice = p.priceCents > 400000;

      const prodReviews = reviews.filter((r) => r.productId === p.id);
      const avg =
        prodReviews.length > 0
          ? prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length
          : 0;

      let matchesRating = true;
      if (ratingFilter === '4plus') matchesRating = avg >= 4;
      else if (ratingFilter === '5only') matchesRating = avg >= 4.9;

      let matchesEdition = true;
      if (editionFilter === 'limited') {
        matchesEdition =
          p.badge === 'Limited Run' ||
          p.badge === 'Small Batch' ||
          p.badge === 'Studio Edition' ||
          p.badge === 'Flagship Showcase' ||
          p.badge === 'Flagship Audio';
      } else if (editionFilter === 'in-stock') {
        matchesEdition = p.variants.some((v) => v.stock >= 10);
      }

      return matchesCat && matchesQuery && matchesPrice && matchesRating && matchesEdition;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.priceCents - b.priceCents);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.priceCents - a.priceCents);
    }
    return list;
  }, [
    products,
    reviews,
    activeCategory,
    searchQuery,
    priceFilter,
    ratingFilter,
    editionFilter,
    sortBy,
  ]);

  const activeFilterCount =
    (activeCategory !== 'All' ? 1 : 0) +
    (priceFilter !== 'all' ? 1 : 0) +
    (ratingFilter !== 'all' ? 1 : 0) +
    (editionFilter !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const showcaseProduct = heroSlides[heroSlideIdx] ?? products[0];
  const showcaseVariant =
    showcaseProduct.variants[showcaseVariantIdx] ?? showcaseProduct.variants[0];
  const heroFirstOrderPriceCents = getFirstOrderPriceCents(showcaseProduct.priceCents);

  function commitAddToCart(productId: string, variantId: string, quantity = 1) {
    const product = products.find((p) => p.id === productId);
    const variant = product?.variants.find((v) => v.id === variantId);
    if (!product || !variant || variant.stock < 1) return;

    if (!promoCode && orders.length === 0) {
      setPromoCode('FIRST25');
      setPromoDescription('25% off first-order discount applied');
    }

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === productId && item.variantId === variantId,
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(variant.stock, next[idx].quantity + quantity),
        };
        return next;
      }
      return [...prev, {productId, variantId, quantity: Math.min(variant.stock, quantity)}];
    });

    setRecentlyAddedId(productId);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === productId ? null : curr));
    }, 1200);
  }

  function commitToggleWishlist(productId: string) {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  }

  function requestAddToCart(productId: string, variantId: string, quantity = 1) {
    if (!currentUser) {
      setPendingAction({type: 'cart', productId, variantId, quantity});
      setAuthOpen(true);
      return;
    }
    commitAddToCart(productId, variantId, quantity);
  }

  function requestToggleWishlist(productId: string) {
    if (!currentUser) {
      setPendingAction({type: 'wishlist', productId});
      setAuthOpen(true);
      return;
    }
    commitToggleWishlist(productId);
  }

  function handleAuthSuccess(user: DemoUser) {
    setCurrentUser(user);
    setAuthOpen(false);
    if (pendingAction) {
      if (pendingAction.type === 'cart') {
        commitAddToCart(
          pendingAction.productId,
          pendingAction.variantId,
          pendingAction.quantity,
        );
      } else if (pendingAction.type === 'wishlist') {
        commitToggleWishlist(pendingAction.productId);
      }
      setPendingAction(null);
    }
  }

  function handleUpdateQuantity(productId: string, variantId: string, quantity: number) {
    if (quantity <= 0) {
      handleRemoveItem(productId, variantId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variantId === variantId
          ? {...item, quantity}
          : item,
      ),
    );
  }

  function handleRemoveItem(productId: string, variantId: string) {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId)),
    );
  }

  function handleApplyPromo(code: string): {valid: boolean; description: string} {
    const subtotalCents = cart.reduce((sum, item) => {
      const p = products.find((prod) => prod.id === item.productId);
      return sum + (p?.priceCents ?? 0) * item.quantity;
    }, 0);
    const result = evaluatePromoCode(code, subtotalCents, 'standard');
    if (result.valid && result.code) {
      setPromoCode(result.code);
      setPromoDescription(result.description);
    }
    return {valid: result.valid, description: result.description};
  }

  function handleOrderComplete(order: OrderReceipt) {
    setProducts((prev) =>
      prev.map((prod) => ({
        ...prod,
        variants: prod.variants.map((variant) => {
          const orderedLine = order.items.find(
            (i) => i.productId === prod.id && i.variantId === variant.id,
          );
          if (!orderedLine) return variant;
          return {...variant, stock: Math.max(0, variant.stock - orderedLine.quantity)};
        }),
      })),
    );
    setCart([]);
    setPromoCode('');
    setPromoDescription('');
    setOrders((prev) => [order, ...prev]);
  }

  function handleAdvanceTracking(orderId: string) {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.orderId !== orderId) return order;
        const idx = TRACKING_SEQUENCE.indexOf(order.trackingStatus);
        const nextIdx = Math.min(TRACKING_SEQUENCE.length - 1, idx + 1);
        return {...order, trackingStatus: TRACKING_SEQUENCE[nextIdx]};
      }),
    );
  }

  function handleSubmitReview(
    productId: string,
    rating: number,
    comment: string,
    images?: string[],
  ) {
    const newReview: ProductReview = {
      id: `rev-${Date.now()}`,
      productId,
      authorName: currentUser?.fullName || 'Guest Reviewer',
      rating,
      comment,
      images,
      createdAt: new Date().toISOString(),
      verifiedPurchase: Boolean(currentUser),
    };
    setReviews((prev) => [newReview, ...prev]);
  }

  const [copiedOffer, setCopiedOffer] = useState<string | null>(null);

  function handleSelectHeroOffer(code: string) {
    setPromoCode(code);
    const res = evaluatePromoCode(code, 250000, 'standard');
    setPromoDescription(res.description);
    setCopiedOffer(code);
    window.setTimeout(() => {
      setCopiedOffer((curr) => (curr === code ? null : curr));
    }, 1500);
  }

  function openSidebar(section: SidebarSection = 'menu') {
    setSidebarSection(section);
    setSidebarOpen(true);
  }

  function handleUpdateUserName(fullName: string) {
    setCurrentUser((prev) => (prev ? {...prev, fullName} : prev));
  }

  function handleResetDemoData() {
    setCurrentUser(null);
    setDefaultAddress(null);
    setCart([]);
    setWishlistIds([]);
    setOrders([]);
    setPromoCode('');
    setPromoDescription('');
    setReviews(INITIAL_REVIEWS);
    setProducts(DEMO_CATALOG);
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#f7f7f5] text-slate-900">
      <Header
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        currentUser={currentUser}
        currency={currency}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => {
          setDrawerReturnToSidebar(false);
          setWishlistOpen(true);
        }}
        onOpenOrders={() => {
          setDrawerReturnToSidebar(false);
          setOrdersOpen(true);
        }}
        onOpenAuth={() => {
          setPendingAction(null);
          setAuthOpen(true);
        }}
        onOpenSidebar={() => openSidebar('menu')}
      />

      <main className="flex-1">
        {/* Section 1: Architectural Sliding Showcase Product Hero */}
        <section
          className="bg-white border-b border-slate-200/90"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
        >
          <div className="max-w-[1280px] mx-auto px-6 lg:px-8 pt-10 pb-8 lg:pt-14 lg:pb-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={showcaseProduct.id}
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -8}}
                    transition={{duration: 0.32, ease: [0.16, 1, 0.3, 1]}}
                  >
                    <p className="text-xs uppercase tracking-[0.16em] text-slate-500 font-medium">
                      0{heroSlideIdx + 1} / 0{heroSlides.length} &middot; {showcaseProduct.category}
                    </p>

                    <div className="relative mt-3">
                      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08] [text-wrap:balance] hero-shimmer-text">
                        {showcaseProduct.name}
                      </h1>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="w-3.5 h-3.5 text-slate-400 absolute -top-2 right-6 hero-glint-dot pointer-events-none"
                      >
                        <path
                          fill="currentColor"
                          d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z"
                        />
                      </svg>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="w-2.5 h-2.5 text-blue-600/70 absolute bottom-1 right-24 hero-glint-dot pointer-events-none"
                        style={{animationDelay: '1.1s'}}
                      >
                        <path
                          fill="currentColor"
                          d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z"
                        />
                      </svg>
                    </div>

                    <p className="mt-4 text-[15px] text-slate-600 leading-relaxed max-w-xl">
                      {showcaseProduct.description}
                    </p>

                    <div className="mt-6 space-y-3.5">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="text-3xl font-semibold text-slate-900 font-mono tabular-nums tracking-tight">
                          {formatCurrency(heroFirstOrderPriceCents, currency)}
                        </span>
                        <span className="text-base sm:text-lg text-slate-400 line-through font-mono tabular-nums">
                          {formatCurrency(showcaseProduct.priceCents, currency)}
                        </span>
                        <span className="text-xs font-semibold text-emerald-700">
                          25% OFF First Order &middot; Code <span className="font-mono">FIRST25</span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                          <span
                            className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                            style={{backgroundColor: showcaseVariant.finishHex}}
                          />
                          <span>
                            Finish:{' '}
                            <span className="text-slate-900 font-medium">{showcaseVariant.name}</span>
                          </span>
                        </span>
                        <div className="flex items-center gap-2">
                          {showcaseProduct.variants.map((variant, idx) => (
                            <button
                              key={variant.id}
                              type="button"
                              aria-label={`Select ${variant.name}`}
                              title={variant.name}
                              onClick={() => setShowcaseVariantIdx(idx)}
                              className={`w-6 h-6 rounded-full border cursor-pointer transition-transform ${
                                idx === showcaseVariantIdx
                                  ? 'ring-2 ring-blue-700 ring-offset-2 border-slate-900 scale-105'
                                  : 'border-slate-300 hover:scale-105'
                              }`}
                              style={{backgroundColor: variant.finishHex}}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!promoCode && orders.length === 0) {
                        handleSelectHeroOffer('FIRST25');
                      }
                      requestAddToCart(showcaseProduct.id, showcaseVariant.id, 1);
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer shadow-sm"
                  >
                    <span>
                      {recentlyAddedId === showcaseProduct.id ? 'Added to Bag' : 'Add Flagship to Bag'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => requestToggleWishlist(showcaseProduct.id)}
                    className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      wishlistIds.includes(showcaseProduct.id)
                        ? 'border-rose-200 bg-rose-50 text-rose-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        wishlistIds.includes(showcaseProduct.id) ? 'fill-rose-600 text-rose-600' : ''
                      }`}
                    />
                    <span>
                      {wishlistIds.includes(showcaseProduct.id) ? 'Saved' : 'Wishlist'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedProduct(showcaseProduct)}
                    className="px-3.5 py-3 text-sm font-medium text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  >
                    Specs &amp; Reviews
                  </button>
                </div>

                {/* Storefront Offers & Free Delivery Callout */}
                <div className="mt-7 pt-5 border-t border-slate-200/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900 inline-flex items-center gap-2">
                      <Truck className="w-4 h-4 text-blue-700" />
                      <span>
                        Free delivery on orders over{' '}
                        <span className="font-mono">{formatCurrency(150000, currency)}</span>
                      </span>
                    </span>
                    <span className="text-slate-500">Tap an offer to apply to bag</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        code: 'FIRST25',
                        title: '25% Off First Order',
                        sub: 'Instant bag savings',
                      },
                      {
                        code: 'KOVA20',
                        title: `${formatCurrency(30000, currency)} Off`,
                        sub: `Orders over ${formatCurrency(150000, currency)}`,
                      },
                      {
                        code: 'FREESHIP',
                        title: 'Free Express',
                        sub: 'Air courier delivery',
                      },
                    ].map((offer) => {
                      const active = promoCode === offer.code || copiedOffer === offer.code;
                      return (
                        <button
                          key={offer.code}
                          type="button"
                          onClick={() => handleSelectHeroOffer(offer.code)}
                          className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-blue-700 bg-blue-50/70'
                              : 'border-slate-200 bg-[#fafaf8] hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-slate-900">
                              {offer.code}
                            </span>
                            <span className="text-xs font-medium text-blue-700">
                              {active ? 'Applied' : 'Apply'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-slate-800">{offer.title}</p>
                          <p className="text-xs text-slate-500">{offer.sub}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-[4/3] lg:h-full w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/90 shadow-sm relative group">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(showcaseProduct)}
                    aria-label={`Inspect ${showcaseProduct.name}`}
                    className="w-full h-full block text-left cursor-pointer relative overflow-hidden"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${showcaseProduct.id}:${showcaseVariant.id}`}
                        initial={{opacity: 0, scale: 1.03}}
                        animate={{opacity: 1, scale: 1}}
                        exit={{opacity: 0}}
                        transition={{duration: 0.42, ease: [0.16, 1, 0.3, 1]}}
                        className="w-full h-full"
                      >
                        <FinishPreviewImage
                          src={showcaseProduct.imageUrl}
                          alt={showcaseProduct.name}
                          category={showcaseProduct.category}
                          variant={showcaseVariant}
                        />
                      </motion.div>
                    </AnimatePresence>
                  </button>

                  <div className="absolute top-4 right-4 flex items-center gap-1.5 z-10">
                    <button
                      type="button"
                      onClick={() => {
                        setHeroSlideIdx(
                          (prev) => (prev - 1 + heroSlides.length) % heroSlides.length,
                        );
                        setShowcaseVariantIdx(0);
                      }}
                      aria-label="Previous showcase slide"
                      className="w-9 h-9 rounded-lg bg-white/90 backdrop-blur-sm hover:bg-white text-slate-900 border border-slate-200/80 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
                        setShowcaseVariantIdx(0);
                      }}
                      aria-label="Next showcase slide"
                      className="w-9 h-9 rounded-lg bg-white/90 backdrop-blur-sm hover:bg-white text-slate-900 border border-slate-200/80 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent text-white space-y-2 pointer-events-none">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-200 inline-flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/50 shrink-0"
                            style={{backgroundColor: showcaseVariant.finishHex}}
                          />
                          <span className="font-medium text-white">{showcaseVariant.name}</span>
                          <span aria-hidden="true">&middot;</span>
                          <span>{showcaseVariant.stock} in stock</span>
                        </p>
                        <p className="text-sm font-semibold mt-0.5">{showcaseProduct.dimensions}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(showcaseProduct)}
                        className="text-xs font-medium text-white hover:underline underline-offset-4 pointer-events-auto cursor-pointer whitespace-nowrap"
                      >
                        Inspect Object &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Flagship Slide Filmstrip */}
            <div className="mt-8 pt-6 border-t border-slate-200/80 grid grid-cols-2 lg:grid-cols-4 gap-3">
              {heroSlides.map((slide, idx) => {
                const isActive = idx === heroSlideIdx;
                const slideDiscounted = getFirstOrderPriceCents(slide.priceCents);
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      setHeroSlideIdx(idx);
                      setShowcaseVariantIdx(0);
                    }}
                    className={`relative p-3 rounded-xl border text-left transition-all cursor-pointer overflow-hidden flex items-center gap-3 ${
                      isActive
                        ? 'border-slate-900 bg-[#fafaf8] shadow-sm'
                        : 'border-slate-200/80 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0">
                      <img
                        src={slide.imageUrl}
                        alt={slide.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-mono text-slate-400">
                        0{idx + 1} &middot; {slide.category}
                      </p>
                      <p className="text-xs font-semibold text-slate-900 truncate mt-0.5">
                        {slide.name}
                      </p>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="text-xs font-mono font-semibold text-slate-900 tabular-nums">
                          {formatCurrency(slideDiscounted, currency)}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 line-through tabular-nums">
                          {formatCurrency(slide.priceCents, currency)}
                        </span>
                      </div>
                    </div>

                    {isActive && (
                      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-slate-200">
                        <div
                          key={`${slide.id}-${heroPaused ? 'paused' : 'run'}`}
                          className={`h-full bg-slate-900 ${
                            heroPaused ? 'w-full' : 'hero-slide-progress'
                          }`}
                        />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 2: Expanded 12-Product Catalog */}
        <section id="catalog" className="max-w-[1280px] mx-auto px-6 lg:px-8 py-14 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                Complete Studio Catalog
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Twelve architectural essentials across lighting, audio, desk craft, and tableware.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search objects..."
                  aria-label="Search catalog"
                  className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
                }
                aria-label="Sort products"
                className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700 text-slate-700"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>

            </div>
          </div>

          <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit">
              {CATEGORIES.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters:</span>
              </span>

              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
                aria-label="Filter by price range"
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-700"
              >
                <option value="all">Price: Any</option>
                <option value="under-1500">
                  Under {formatCurrency(150000, currency)}
                </option>
                <option value="1500-4000">
                  {formatCurrency(150000, currency)} &ndash; {formatCurrency(400000, currency)}
                </option>
                <option value="over-4000">
                  Over {formatCurrency(400000, currency)}
                </option>
              </select>

              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value as RatingFilter)}
                aria-label="Filter by customer rating"
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-700"
              >
                <option value="all">Rating: Any</option>
                <option value="4plus">4★ &amp; Up</option>
                <option value="5only">5★ Top Rated</option>
              </select>

              <select
                value={editionFilter}
                onChange={(e) => setEditionFilter(e.target.value as EditionFilter)}
                aria-label="Filter by edition or availability"
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-700"
              >
                <option value="all">Availability: All</option>
                <option value="in-stock">Ready to Ship (10+ units)</option>
                <option value="limited">Flagship &amp; Limited Editions</option>
              </select>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('All');
                    setPriceFilter('all');
                    setRatingFilter('all');
                    setEditionFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Clear ({activeFilterCount})
                </button>
              )}

              <span className="text-xs text-slate-500 tabular-nums ml-1">
                {filteredProducts.length} of {products.length}
              </span>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-8 p-12 bg-white border border-slate-200 rounded-xl text-center">
              <p className="text-sm font-medium text-slate-900">No matching objects found</p>
              <p className="mt-1 text-xs text-slate-500">
                Clear your search or active filters to browse all 12 studio objects.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setPriceFilter('all');
                  setRatingFilter('all');
                  setEditionFilter('all');
                  setSearchQuery('');
                }}
                className="mt-4 px-4 py-2 text-xs font-medium text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((product) => {
                const activeVariantId = selectedVariants[product.id] ?? product.variants[0]?.id;
                const activeVariant =
                  product.variants.find((v) => v.id === activeVariantId) ?? product.variants[0];
                const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
                const isAdded = recentlyAddedId === product.id;
                const isWishlisted = wishlistIds.includes(product.id);
                const productReviews = reviews.filter((r) => r.productId === product.id);
                const avgRating =
                  productReviews.length > 0
                    ? (
                        productReviews.reduce((sum, r) => sum + r.rating, 0) /
                        productReviews.length
                      ).toFixed(1)
                    : null;

                return (
                  <article
                    key={product.id}
                    className="group bg-white border border-slate-200/90 hover:border-slate-300 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg relative"
                  >
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="aspect-[4/3] w-full overflow-hidden bg-slate-100 block text-left cursor-pointer"
                      >
                        <FinishPreviewImage
                          src={product.imageUrl}
                          alt={product.name}
                          category={product.category}
                          variant={activeVariant}
                          className="group-hover:scale-[1.03]"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => requestToggleWishlist(product.id)}
                        aria-label={
                          isWishlisted
                            ? `Remove ${product.name} from wishlist`
                            : `Save ${product.name} to wishlist`
                        }
                        className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center border shadow-sm transition-colors cursor-pointer ${
                          isWishlisted
                            ? 'bg-rose-50 border-rose-200 text-rose-600'
                            : 'bg-white/95 backdrop-blur-sm border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-600' : ''}`} />
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="uppercase tracking-wider font-medium">
                            {product.category}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            {avgRating && (
                              <span className="inline-flex items-center gap-0.5 text-slate-700 font-medium tabular-nums">
                                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                {avgRating}
                              </span>
                            )}
                            {avgRating && <span aria-hidden="true">&middot;</span>}
                            <span>
                              {totalStock > 0 ? product.badge || 'In Stock' : 'Sold Out'}
                            </span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="mt-1.5 text-left block w-full cursor-pointer"
                        >
                          <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                            {product.name}
                          </h3>
                        </button>

                        <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {product.tagline}
                        </p>

                        <div className="mt-3.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            {product.variants.map((variant) => {
                              const isSelected = variant.id === activeVariant?.id;
                              return (
                                <button
                                  key={variant.id}
                                  type="button"
                                  aria-label={`Select ${variant.name} colour for ${product.name}`}
                                  title={variant.name}
                                  onClick={() =>
                                    setSelectedVariants((prev) => ({
                                      ...prev,
                                      [product.id]: variant.id,
                                    }))
                                  }
                                  className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                                    isSelected
                                      ? 'ring-2 ring-blue-700 ring-offset-1 border-slate-900 scale-105'
                                      : 'border-slate-300 hover:scale-105'
                                  }`}
                                  style={{backgroundColor: variant.finishHex}}
                                />
                              );
                            })}
                          </div>
                          <span className="text-xs text-slate-700 font-medium truncate inline-flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 rounded-full border border-black/15 shrink-0"
                              style={{backgroundColor: activeVariant?.finishHex}}
                            />
                            <span className="truncate">{activeVariant?.name}</span>
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-[15px] font-semibold text-slate-900 font-mono tabular-nums">
                              {formatCurrency(getFirstOrderPriceCents(product.priceCents), currency)}
                            </span>
                            <span className="text-xs text-slate-400 line-through font-mono tabular-nums">
                              {formatCurrency(product.priceCents, currency)}
                            </span>
                          </div>
                          <span className="block text-[11px] font-semibold text-emerald-700">
                            25% off 1st order
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            disabled={!activeVariant || activeVariant.stock < 1}
                            onClick={() =>
                              activeVariant &&
                              requestAddToCart(product.id, activeVariant.id, 1)
                            }
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                              isAdded
                                ? 'bg-emerald-700 text-white'
                                : 'bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-300'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add to Bag</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 3: Craftsmanship & Payment Gateway Architecture */}
        <section id="craftsmanship" className="bg-white border-t border-b border-slate-200">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-14 lg:py-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  Account-Gated Bag &amp; Wishlist
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Guests can freely browse, filter, and read reviews; adding to Wishlist or Bag
                  prompts seamless sign-in or registration before syncing locally.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  Card 3DS2, UPI &amp; COD Checkout
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Interactive payment gateway demo supporting Luhn card validation, 6-digit OTP
                  authentication, UPI instant pay, and Cash on Delivery.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  Live Order Tracking &amp; Free Delivery
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  All prices shown in Indian Rupees (₹) with free delivery on orders over ₹1,500
                  and live milestones from Confirmed to Delivered.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Section 4: Complete Storefront Footer & Contact Bar */}
      <footer id="support" className="bg-slate-900 text-slate-300 border-t border-slate-800">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-white">
                <KovaMark className="w-7 h-7 text-white shrink-0" />
                <span>KOVA</span>
              </span>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                Architectural lighting, studio audio, desk objects, and tableware. Free delivery across India on orders over {formatCurrency(150000, currency)}.
              </p>
              <div className="pt-1 flex items-center gap-2 text-xs text-slate-300">
                <Lock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>Visa &middot; Mastercard &middot; Amex &middot; UPI &middot; COD</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-wider font-semibold text-white">
                Contact Us
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li>
                  <a
                    href="mailto:support@kovaobjects.in"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>support@kovaobjects.in</span>
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+918041298840"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors font-mono"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>+91 80 4129 8840</span>
                  </a>
                </li>
                <li className="flex items-start gap-2 text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>42, 100ft Road, Indiranagar, Bengaluru 560038 &middot; Mon&ndash;Sat, 10 AM &ndash; 7 PM</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-wider font-semibold text-white">
                Customer Care
              </h3>
              <ul className="space-y-2 text-xs text-slate-300">
                <li>
                  <button
                    type="button"
                    onClick={() => openSidebar('account')}
                    className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                  >
                    Account &amp; Profile
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setOrdersOpen(true)}
                    className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                  >
                    Track Orders
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openSidebar('coupons')}
                    className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                  >
                    Coupons &amp; Offers
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openSidebar('help')}
                    className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                  >
                    Help &amp; FAQ
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openSidebar('terms')}
                    className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-wider font-semibold text-white">
                Follow KOVA
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                New studio editions, finish notes, and seasonal coupon drops.
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-xs text-slate-200 hover:text-white transition-colors w-fit"
                >
                  <span className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
                    <Instagram className="w-3.5 h-3.5" />
                  </span>
                  <span>Instagram &middot; @kova.studio</span>
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-xs text-slate-200 hover:text-white transition-colors w-fit"
                >
                  <span className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
                    <Facebook className="w-3.5 h-3.5" />
                  </span>
                  <span>Facebook &middot; /kovaobjects</span>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p>&copy; {new Date().getFullYear()} KOVA Objects Studio Pvt. Ltd. All prices in INR (₹).</p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => openSidebar('terms')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
              <span aria-hidden="true">&middot;</span>
              <button
                type="button"
                onClick={() => openSidebar('help')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Support
              </button>
              <span aria-hidden="true">&middot;</span>
              <button
                type="button"
                onClick={() => openSidebar('settings')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Settings
              </button>
            </div>
          </div>
        </div>
      </footer>

      <ProductModal
        product={selectedProduct}
        initialVariantId={
          selectedProduct
            ? selectedProduct.id === showcaseProduct.id
              ? showcaseVariant.id
              : selectedVariants[selectedProduct.id]
            : undefined
        }
        currency={currency}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        reviews={
          selectedProduct ? reviews.filter((r) => r.productId === selectedProduct.id) : []
        }
        currentUser={currentUser}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={requestAddToCart}
        onToggleWishlist={requestToggleWishlist}
        onSubmitReview={handleSubmitReview}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        products={products}
        currency={currency}
        promoCode={promoCode}
        promoDescription={promoDescription}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onApplyPromo={handleApplyPromo}
        onClearPromo={() => {
          setPromoCode('');
          setPromoDescription('');
        }}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => {
          setWishlistOpen(false);
          setDrawerReturnToSidebar(false);
        }}
        onBack={
          drawerReturnToSidebar
            ? () => {
                setWishlistOpen(false);
                setDrawerReturnToSidebar(false);
                openSidebar('menu');
              }
            : undefined
        }
        wishlistIds={wishlistIds}
        products={products}
        currency={currency}
        onRemoveFromWishlist={(productId) => commitToggleWishlist(productId)}
        onMoveToCart={(product) => {
          const defaultVariant = product.variants[0];
          if (defaultVariant) {
            requestAddToCart(product.id, defaultVariant.id, 1);
            setWishlistOpen(false);
            setDrawerReturnToSidebar(false);
            setCartOpen(true);
          }
        }}
        onInspectProduct={(product) => setSelectedProduct(product)}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={cart}
        products={products}
        currency={currency}
        promoCode={promoCode}
        currentUser={currentUser}
        defaultAddress={defaultAddress}
        onSaveDefaultAddress={setDefaultAddress}
        onOrderComplete={handleOrderComplete}
      />

      <OrdersDrawer
        open={ordersOpen}
        onClose={() => {
          setOrdersOpen(false);
          setDrawerReturnToSidebar(false);
        }}
        onBack={
          drawerReturnToSidebar
            ? () => {
                setOrdersOpen(false);
                setDrawerReturnToSidebar(false);
                openSidebar('menu');
              }
            : undefined
        }
        orders={orders}
        currency={currency}
        onAdvanceTracking={handleAdvanceTracking}
      />

      <AccountSidebar
        open={sidebarOpen}
        initialSection={sidebarSection}
        onClose={() => setSidebarOpen(false)}
        currentUser={currentUser}
        defaultAddress={defaultAddress}
        currency={currency}
        promoCode={promoCode}
        ordersCount={orders.length}
        onOpenAuth={() => {
          setPendingAction(null);
          setAuthOpen(true);
        }}
        onOpenOrders={() => {
          setDrawerReturnToSidebar(true);
          setOrdersOpen(true);
        }}
        onOpenWishlist={() => {
          setDrawerReturnToSidebar(true);
          setWishlistOpen(true);
        }}
        onApplyPromo={(code) => handleSelectHeroOffer(code)}
        onUpdateUserName={handleUpdateUserName}
        onSaveDefaultAddress={setDefaultAddress}
        onLogout={() => setCurrentUser(null)}
        onResetDemoData={handleResetDemoData}
      />

      <AuthModal
        open={authOpen}
        onClose={() => {
          setAuthOpen(false);
          setPendingAction(null);
        }}
        currentUser={currentUser}
        pendingAction={pendingAction}
        onAuthSuccess={handleAuthSuccess}
        onLogout={() => {
          setCurrentUser(null);
        }}
      />
    </div>
  );
}
