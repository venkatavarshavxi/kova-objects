import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  Copy,
  FileText,
  Heart,
  HelpCircle,
  LogOut,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  RotateCcw,
  Settings,
  ShieldCheck,
  Tag,
  User,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {CurrencyCode, DemoUser, ShippingAddress} from '../types/store';
import {formatCurrency} from '../utils/format';

export type SidebarSection = 'menu' | 'account' | 'coupons' | 'settings' | 'help' | 'terms';

interface SidebarSettings {
  orderAlerts: boolean;
  offerAlerts: boolean;
  preferredDelivery: 'standard' | 'express';
}

const SETTINGS_STORAGE_KEY = 'kova_demo_settings_v1';

interface AccountSidebarProps {
  open: boolean;
  initialSection?: SidebarSection;
  onClose: () => void;
  currentUser: DemoUser | null;
  defaultAddress: ShippingAddress | null;
  currency: CurrencyCode;
  promoCode: string;
  ordersCount: number;
  onOpenAuth: () => void;
  onOpenOrders: () => void;
  onOpenWishlist: () => void;
  onApplyPromo: (code: string) => void;
  onUpdateUserName: (fullName: string) => void;
  onSaveDefaultAddress: (address: ShippingAddress | null) => void;
  onLogout: () => void;
  onResetDemoData: () => void;
}

const COUPON_LIST = [
  {
    code: 'FIRST25',
    headline: '25% Off Your First Order',
    details: 'Welcome studio offer — get 25% off any showcase or catalog item on your first order.',
  },
  {
    code: 'DEMO10',
    headline: '10% Off Your Entire Bag',
    details: 'Valid on all lighting, audio, desk craft, and tableware objects. No minimum spend.',
  },
  {
    code: 'KOVA20',
    headline: 'Flat ₹300 Off Orders Over ₹1,500',
    details: 'Applies automatically once your bag subtotal reaches ₹1,500 or above.',
  },
  {
    code: 'FREESHIP',
    headline: 'Free Express Air Courier',
    details: 'Waives the ₹199 express courier fee (standard shipping is already free over ₹1,500).',
  },
];

export function AccountSidebar({
  open,
  initialSection = 'menu',
  onClose,
  currentUser,
  defaultAddress,
  currency,
  promoCode,
  ordersCount,
  onOpenAuth,
  onOpenOrders,
  onOpenWishlist,
  onApplyPromo,
  onUpdateUserName,
  onSaveDefaultAddress,
  onLogout,
  onResetDemoData,
}: AccountSidebarProps) {
  const [section, setSection] = useState<SidebarSection>(initialSection);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [nameSaved, setNameSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);
  const [addressDraft, setAddressDraft] = useState<ShippingAddress>({
    fullName: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [addressError, setAddressError] = useState<string | null>(null);

  const [settings, setSettings] = useState<SidebarSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return saved
        ? (JSON.parse(saved) as SidebarSettings)
        : {orderAlerts: true, offerAlerts: true, preferredDelivery: 'standard'};
    } catch {
      return {orderAlerts: true, offerAlerts: true, preferredDelivery: 'standard'};
    }
  });

  useEffect(() => {
    if (open) {
      setSection(initialSection);
      setConfirmReset(false);
      setNameSaved(false);
      setEditingName(currentUser?.fullName ?? '');
      setEditingAddress(false);
      setAddressError(null);
    }
  }, [open, initialSection, currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const sectionTitles: Record<SidebarSection, string> = {
    menu: 'Menu',
    account: 'Account',
    coupons: 'Coupons & Offers',
    settings: 'Settings',
    help: 'Help & Support',
    terms: 'Terms & Conditions',
  };

  function handleCopyCode(code: string) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    window.setTimeout(() => {
      setCopiedCode((curr) => (curr === code ? null : curr));
    }, 1500);
  }

  function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = editingName.trim();
    if (trimmed.length < 2) return;
    onUpdateUserName(trimmed);
    setNameSaved(true);
    window.setTimeout(() => setNameSaved(false), 1800);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Store Menu Sidebar"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {section !== 'menu' && (
              <button
                type="button"
                onClick={() => setSection('menu')}
                aria-label="Back to menu"
                className="p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="text-base font-semibold text-slate-900">{sectionTitles[section]}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {section === 'menu' && (
            <div className="space-y-6">
              {/* Customer Card */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-semibold shrink-0">
                    {currentUser ? currentUser.fullName.slice(0, 1).toUpperCase() : <User className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {currentUser ? currentUser.fullName : 'Guest Visitor'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {currentUser ? currentUser.email : 'Sign in to sync wishlist & orders'}
                    </p>
                  </div>
                </div>

                {!currentUser && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAuth();
                    }}
                    className="px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sign In
                  </button>
                )}
              </div>

              {/* Primary Navigation Options */}
              <nav aria-label="Customer menu" className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden bg-white">
                <button
                  type="button"
                  onClick={() => {
                    if (currentUser) {
                      setSection('account');
                    } else {
                      onClose();
                      onOpenAuth();
                    }
                  }}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <User className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-medium text-slate-900">Account</span>
                  </span>
                  <span className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{currentUser ? 'Profile' : 'Sign In'}</span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOrders();
                  }}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <PackageCheck className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-medium text-slate-900">Orders</span>
                  </span>
                  <span className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                    {ordersCount > 0 && <span>{ordersCount} placed</span>}
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWishlist();
                  }}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Heart className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-medium text-slate-900">Wishlist</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => setSection('coupons')}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Tag className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-medium text-slate-900">Coupons</span>
                  </span>
                  <span className="flex items-center gap-2 text-xs text-blue-700 font-medium">
                    <span>{promoCode ? promoCode : `${COUPON_LIST.length} active`}</span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSection('settings')}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Settings className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-medium text-slate-900">Settings</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => setSection('help')}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-medium text-slate-900">Help</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => setSection('terms')}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-medium text-slate-900">Terms &amp; Conditions</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              </nav>

              {/* Logout — visible ONLY if person is logged in */}
              {currentUser && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full py-3 px-4 border border-rose-200 bg-rose-50/70 hover:bg-rose-100/80 text-rose-700 text-sm font-medium rounded-xl inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              )}

              {/* Store Info Strip */}
              <div className="pt-2 text-xs text-slate-500 space-y-1">
                <p className="font-medium text-slate-700">KOVA Objects Studio</p>
                <p>Free delivery on orders over {formatCurrency(150000, currency)} across India.</p>
              </div>
            </div>
          )}

          {section === 'account' && !currentUser && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center mx-auto">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Not signed in</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Sign in or create a demo account to save items to your wishlist, bag, and order history.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  className="w-full py-2.5 px-4 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Sign In / Create Account
                </button>
              </div>
            </div>
          )}

          {section === 'account' && currentUser && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center text-base font-semibold shrink-0">
                  {currentUser.fullName.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{currentUser.fullName}</p>
                  <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Member since {new Date(currentUser.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveName} className="space-y-3">
                <label className="block text-xs font-medium text-slate-700">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                />
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Save Profile
                  </button>
                  {nameSaved && (
                    <span className="text-xs text-emerald-700 inline-flex items-center gap-1 font-medium">
                      <Check className="w-3.5 h-3.5" />
                      Updated
                    </span>
                  )}
                </div>
              </form>

              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900">Default Delivery Address</p>
                  <div className="flex items-center gap-3">
                    {!editingAddress && (
                      <button
                        type="button"
                        onClick={() => {
                          setAddressDraft(
                            defaultAddress ?? {
                              fullName: currentUser?.fullName ?? '',
                              email: currentUser?.email ?? '',
                              phone: '',
                              street: '',
                              city: '',
                              state: '',
                              postalCode: '',
                              country: 'India',
                            },
                          );
                          setAddressError(null);
                          setEditingAddress(true);
                        }}
                        className="text-[11px] font-medium text-blue-700 hover:underline cursor-pointer"
                      >
                        {defaultAddress ? 'Edit' : '+ Add Address'}
                      </button>
                    )}
                    {defaultAddress && !editingAddress && (
                      <button
                        type="button"
                        onClick={() => onSaveDefaultAddress(null)}
                        className="text-[11px] font-medium text-rose-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                {editingAddress ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (
                        addressDraft.fullName.trim().length < 2 ||
                        addressDraft.phone.replace(/\D/g, '').length < 7 ||
                        addressDraft.street.trim().length < 4 ||
                        addressDraft.city.trim().length < 2 ||
                        addressDraft.postalCode.trim().length < 3
                      ) {
                        setAddressError('Please fill in all address fields and a valid phone.');
                        return;
                      }
                      onSaveDefaultAddress({
                        ...addressDraft,
                        email: addressDraft.email.trim() || currentUser?.email || '',
                        country: 'India',
                      });
                      setEditingAddress(false);
                      setAddressError(null);
                    }}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    {addressError && (
                      <p className="text-[11px] text-rose-600 font-medium">{addressError}</p>
                    )}
                    <input
                      type="text"
                      required
                      value={addressDraft.fullName}
                      onChange={(e) =>
                        setAddressDraft({...addressDraft, fullName: e.target.value})
                      }
                      placeholder="Full Name"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-700"
                    />
                    <input
                      type="tel"
                      required
                      value={addressDraft.phone}
                      onChange={(e) => setAddressDraft({...addressDraft, phone: e.target.value})}
                      placeholder="Phone Number (+91 ...)"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-700"
                    />
                    <input
                      type="text"
                      required
                      value={addressDraft.street}
                      onChange={(e) => setAddressDraft({...addressDraft, street: e.target.value})}
                      placeholder="Street Address"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-700"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        value={addressDraft.city}
                        onChange={(e) => setAddressDraft({...addressDraft, city: e.target.value})}
                        placeholder="City"
                        className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-700"
                      />
                      <input
                        type="text"
                        value={addressDraft.state}
                        onChange={(e) => setAddressDraft({...addressDraft, state: e.target.value})}
                        placeholder="State"
                        className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-700"
                      />
                      <input
                        type="text"
                        required
                        value={addressDraft.postalCode}
                        onChange={(e) =>
                          setAddressDraft({...addressDraft, postalCode: e.target.value})
                        }
                        placeholder="PIN"
                        className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-700 font-mono"
                      />
                    </div>
                    <p className="text-[11px] font-medium text-slate-700 pt-1">
                      Save this as your default delivery address?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2 px-3 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 cursor-pointer"
                      >
                        Yes, Set as Default
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAddress(false);
                          setAddressError(null);
                        }}
                        className="py-2 px-3 bg-white border border-slate-200 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-100 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : defaultAddress ? (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                    <p className="font-semibold text-slate-900">{defaultAddress.fullName}</p>
                    <p>{defaultAddress.street}</p>
                    <p>
                      {defaultAddress.city}, {defaultAddress.state} {defaultAddress.postalCode}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">{defaultAddress.phone}</p>
                  </div>
                ) : (
                  <p className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                    No default address saved yet. Add one here or choose &ldquo;Yes, Set as Default&rdquo; when entering address details at checkout.
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOrders();
                  }}
                  className="w-full py-2.5 px-4 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                >
                  <span>View Order History</span>
                  <span className="font-mono text-slate-500 tabular-nums">{ordersCount}</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full py-2.5 px-4 border border-rose-200 bg-rose-50/70 hover:bg-rose-100/80 text-rose-700 text-xs font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}

          {section === 'coupons' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Apply any active studio code below to discount your shopping bag or unlock complimentary express shipping.
              </p>

              <div className="space-y-3">
                {COUPON_LIST.map((coupon) => {
                  const isApplied = promoCode === coupon.code;
                  const isCopied = copiedCode === coupon.code;
                  return (
                    <div
                      key={coupon.code}
                      className={`p-4 rounded-xl border transition-colors ${
                        isApplied
                          ? 'border-blue-700 bg-blue-50/50'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-semibold text-slate-900 tracking-wide">
                          {coupon.code}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyCode(coupon.code)}
                            className="px-2.5 py-1 text-xs font-medium text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-700" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onApplyPromo(coupon.code)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                              isApplied
                                ? 'bg-blue-700 text-white'
                                : 'bg-slate-900 text-white hover:bg-slate-800'
                            }`}
                          >
                            {isApplied ? 'Applied' : 'Apply'}
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 text-xs font-semibold text-slate-800">{coupon.headline}</p>
                      <p className="mt-1 text-xs text-slate-500 leading-relaxed">{coupon.details}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {section === 'settings' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-500">
                  Notifications
                </h3>

                <label className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Order &amp; Delivery Updates</p>
                    <p className="text-xs text-slate-500">Alerts for dispatch and delivery steps</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.orderAlerts}
                    onChange={(e) =>
                      setSettings((s) => ({...s, orderAlerts: e.target.checked}))
                    }
                    className="w-4 h-4 accent-slate-900"
                  />
                </label>

                <label className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Coupon &amp; Release Alerts</p>
                    <p className="text-xs text-slate-500">Seasonal codes and small-batch drops</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.offerAlerts}
                    onChange={(e) =>
                      setSettings((s) => ({...s, offerAlerts: e.target.checked}))
                    }
                    className="w-4 h-4 accent-slate-900"
                  />
                </label>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-500">
                  Storefront Preferences
                </h3>

                <div className="p-3.5 rounded-xl border border-slate-200 space-y-2">
                  <p className="text-sm font-medium text-slate-900">Default Delivery Method</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSettings((s) => ({...s, preferredDelivery: 'standard'}))
                      }
                      className={`py-2 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        settings.preferredDelivery === 'standard'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Standard (Free ₹1,500+)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSettings((s) => ({...s, preferredDelivery: 'express'}))
                      }
                      className={`py-2 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        settings.preferredDelivery === 'express'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Express Air (₹199)
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">Region &amp; Currency</span>
                  <span className="font-mono font-semibold text-slate-900">India &middot; INR (₹)</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-500">
                  Demo Storage
                </h3>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full py-2.5 px-4 border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Local Demo Session</span>
                  </button>
                ) : (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5">
                    <p className="text-xs text-amber-900">
                      Clear saved bag, wishlist, demo orders, and sign out?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetDemoData();
                          setConfirmReset(false);
                          setSection('menu');
                        }}
                        className="flex-1 py-2 px-3 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 cursor-pointer"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="flex-1 py-2 px-3 bg-white border border-slate-200 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {section === 'help' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <p className="text-xs uppercase tracking-wider font-semibold text-slate-500">
                  Customer Care
                </p>
                <div className="space-y-2 text-xs text-slate-700">
                  <a
                    href="tel:+918041298840"
                    className="flex items-center gap-2.5 hover:text-blue-700"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="font-mono">+91 80 4129 8840</span>
                  </a>
                  <a
                    href="mailto:support@kovaobjects.in"
                    className="flex items-center gap-2.5 hover:text-blue-700"
                  >
                    <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>support@kovaobjects.in</span>
                  </a>
                  <p className="flex items-center gap-2.5 text-slate-600">
                    <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>Mon &ndash; Sat, 10:00 AM &ndash; 7:00 PM IST</span>
                  </p>
                  <p className="flex items-start gap-2.5 text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                    <span>42, 100ft Road, Indiranagar, Bengaluru 560038</span>
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-500">
                  Frequently Asked Questions
                </h3>
                {[
                  {
                    q: 'When is delivery free?',
                    a: 'Standard delivery across India is complimentary on all orders over ₹1,500. Orders under ₹1,500 carry a flat ₹99 shipping fee.',
                  },
                  {
                    q: 'Which payment methods are supported?',
                    a: 'You can test Credit/Debit cards with 3DS2 OTP verification, instant UPI ID / QR simulation, and Cash on Delivery (COD).',
                  },
                  {
                    q: 'How do returns and warranty work?',
                    a: 'All lighting, audio, and machined desk objects carry a 2-year studio warranty and a 14-day unused return window.',
                  },
                ].map((faq) => (
                  <div key={faq.q} className="p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <p className="text-xs font-semibold text-slate-900">{faq.q}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'terms' && (
            <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <p className="text-slate-700">
                  KOVA Objects Studio is a frontend e-commerce demonstration storefront. No real charges or live courier dispatches occur.
                </p>
              </div>

              <section className="space-y-1">
                <h3 className="text-xs font-semibold text-slate-900">1. Pricing &amp; Taxes</h3>
                <p>
                  All catalog prices are displayed in Indian Rupees (₹ INR). Applicable GST (3%) is itemized transparently before order confirmation.
                </p>
              </section>

              <section className="space-y-1">
                <h3 className="text-xs font-semibold text-slate-900">2. Shipping &amp; Free Delivery</h3>
                <p>
                  Orders totaling ₹1,500 or above qualify automatically for Free Standard Delivery. Express Air Courier is available for ₹199 or free with code FREESHIP.
                </p>
              </section>

              <section className="space-y-1">
                <h3 className="text-xs font-semibold text-slate-900">3. Customer Accounts &amp; Privacy</h3>
                <p>
                  Demo accounts, saved wishlists, bag items, and receipts remain stored locally inside your browser&apos;s localStorage and are never transmitted to an external server.
                </p>
              </section>

              <section className="space-y-1">
                <h3 className="text-xs font-semibold text-slate-900">4. Returns &amp; Warranty</h3>
                <p>
                  All hardware objects include a 2-year manufacturing warranty covering electrical, acoustic, and finish defects under normal indoor use.
                </p>
              </section>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
