import {Heart, Menu, PackageCheck, ShoppingBag, User, X} from 'lucide-react';
import {useState} from 'react';
import type {CurrencyCode, DemoUser} from '../types/store';
import {formatCurrency} from '../utils/format';
import {KovaMark} from './KovaMark';

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  currentUser: DemoUser | null;
  currency: CurrencyCode;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenOrders: () => void;
  onOpenAuth: () => void;
  onOpenSidebar: () => void;
}

export function Header({
  cartCount,
  wishlistCount,
  currentUser,
  currency,
  onOpenCart,
  onOpenWishlist,
  onOpenOrders,
  onOpenAuth,
  onOpenSidebar,
}: HeaderProps) {
  const [bannerVisible, setBannerVisible] = useState(true);

  const accountLabel = currentUser
    ? currentUser.fullName.split(' ')[0]
    : 'Sign In';

  return (
    <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      {bannerVisible && (
        <div className="bg-slate-900 text-slate-100 h-9 px-4 flex items-center justify-center relative text-xs tracking-wide">
          <p className="truncate pr-8">
            Free delivery on orders over{' '}
            <span className="font-mono font-medium text-white">
              {formatCurrency(150000, currency)}
            </span>{' '}
            &middot; Use code <span className="font-mono font-medium text-white">FIRST25</span> for
            25% off first order
          </p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="max-w-[1280px] mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          <KovaMark className="w-7 h-7 text-slate-900 shrink-0" />
          <span>KOVA</span>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a
            href="#catalog"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Catalog
          </a>
          <button
            type="button"
            onClick={onOpenWishlist}
            className="inline-flex items-center gap-1.5 hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <Heart
              className={`w-4 h-4 ${
                wishlistCount > 0 ? 'fill-rose-600 text-rose-600' : 'text-slate-500'
              }`}
            />
            <span>Wishlist</span>
          </button>
          <button
            type="button"
            onClick={onOpenOrders}
            className="inline-flex items-center gap-1.5 hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PackageCheck className="w-4 h-4 text-slate-500" />
            <span>Orders</span>
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-1.5 hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer max-w-[130px]"
          >
            <User className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="truncate">{accountLabel}</span>
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label="Open wishlist"
            className="md:hidden inline-flex items-center justify-center p-2 text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 ${
                wishlistCount > 0 ? 'fill-rose-600 text-rose-600' : 'text-slate-600'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open store menu sidebar"
            title="Menu (Account, Orders, Coupons, Settings, Help)"
            className="inline-flex items-center justify-center w-10 h-10 text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </header>
    </div>
  );
}
