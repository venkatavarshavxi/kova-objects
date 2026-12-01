import {ArrowLeft, Heart, ShoppingBag, Trash2, X} from 'lucide-react';
import {getFirstOrderPriceCents} from '../data/catalog';
import type {CurrencyCode, Product} from '../types/store';
import {formatCurrency} from '../utils/format';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  wishlistIds: string[];
  products: Product[];
  currency: CurrencyCode;
  onRemoveFromWishlist: (productId: string) => void;
  onMoveToCart: (product: Product) => void;
  onInspectProduct: (product: Product) => void;
}

export function WishlistDrawer({
  open,
  onClose,
  onBack,
  wishlistIds,
  products,
  currency,
  onRemoveFromWishlist,
  onMoveToCart,
  onInspectProduct,
}: WishlistDrawerProps) {
  if (!open) return null;

  const savedProducts = wishlistIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Back to menu"
                className="inline-flex items-center gap-1 px-2 py-1.5 -ml-2 text-xs font-medium text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}
            <Heart className="w-4 h-4 text-slate-900" />
            <h2 className="text-base font-semibold text-slate-900">Wishlist</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-slate-200">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                <Heart className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-900">Your wishlist is empty</p>
              <p className="mt-1 text-xs text-slate-500 max-w-xs">
                Tap the heart icon on any studio object to save it here for quick comparison.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            savedProducts.map((product) => (
              <div key={product.id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInspectProduct(product);
                  }}
                  className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 cursor-pointer"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInspectProduct(product);
                      }}
                      className="text-sm font-medium text-slate-900 hover:text-blue-700 truncate text-left cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFromWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{product.category}</p>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                          {formatCurrency(getFirstOrderPriceCents(product.priceCents), currency)}
                        </span>
                        <span className="text-xs text-slate-400 line-through font-mono tabular-nums">
                          {formatCurrency(product.priceCents, currency)}
                        </span>
                      </div>
                      <span className="block text-[11px] font-medium text-emerald-700">
                        25% off 1st order
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onMoveToCart(product)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Move to Bag</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
