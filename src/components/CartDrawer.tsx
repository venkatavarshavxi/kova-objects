import {Lock, Minus, Plus, ShoppingBag, Tag, Trash2, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {evaluatePromoCode} from '../data/catalog';
import type {CartItem, CurrencyCode, Product} from '../types/store';
import {formatCurrency} from '../utils/format';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  products: Product[];
  currency: CurrencyCode;
  promoCode: string;
  promoDescription: string;
  onUpdateQuantity: (productId: string, variantId: string, quantity: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onApplyPromo: (code: string) => {valid: boolean; description: string};
  onClearPromo: () => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  products,
  currency,
  promoCode,
  promoDescription,
  onUpdateQuantity,
  onRemoveItem,
  onApplyPromo,
  onClearPromo,
  onProceedToCheckout,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoStatus, setPromoStatus] = useState<{ok: boolean; msg: string} | null>(null);

  useEffect(() => {
    setPromoInput(promoCode);
    if (!promoCode) {
      setPromoStatus(null);
    }
  }, [promoCode]);

  if (!open) return null;

  const resolvedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.id === item.variantId);
      if (!product || !variant) return null;
      const unitCents = product.priceCents + (variant.priceDeltaCents ?? 0);
      return {
        ...item,
        product,
        variant,
        unitCents,
        lineCents: unitCents * item.quantity,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotalCents = resolvedItems.reduce((sum, entry) => sum + entry.lineCents, 0);
  const promoEval = evaluatePromoCode(promoCode, subtotalCents, 'standard');
  const discountCents = promoEval.valid ? promoEval.discountCents : 0;
  const discountedSubtotalCents = Math.max(0, subtotalCents - discountCents);
  const freeShippingThresholdCents = 150000;
  const remainingForFreeShipping = Math.max(0, freeShippingThresholdCents - subtotalCents);
  const progressPct = Math.min(100, Math.round((subtotalCents / freeShippingThresholdCents) * 100));

  function handlePromoSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = promoInput.trim();
    if (!cleaned) return;
    const result = onApplyPromo(cleaned);
    setPromoStatus({ok: result.valid, msg: result.description});
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-slate-900" />
            <h2 className="text-base font-semibold text-slate-900">
              Shopping Bag{' '}
              <span className="text-slate-500 font-normal tabular-nums">
                ({resolvedItems.reduce((acc, i) => acc + i.quantity, 0)})
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {resolvedItems.length > 0 && (
          <div className="px-6 py-3 bg-slate-50 border-b border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-700 mb-1.5">
              {remainingForFreeShipping === 0 ? (
                <span className="font-medium text-slate-900">
                  Unlocked free delivery on this order
                </span>
              ) : (
                <span>
                  Add{' '}
                  <span className="font-mono font-medium">
                    {formatCurrency(remainingForFreeShipping, currency)}
                  </span>{' '}
                  more for free delivery (orders over {formatCurrency(freeShippingThresholdCents, currency)})
                </span>
              )}
              <span className="font-mono text-slate-500 tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-700 transition-all duration-200"
                style={{width: `${progressPct}%`}}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-slate-200">
          {resolvedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-900">Your shopping bag is empty</p>
              <p className="mt-1 text-xs text-slate-500 max-w-xs">
                Explore the catalog and add architectural lighting, audio, or studio hardware.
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
            resolvedItems.map((entry) => (
              <div
                key={`${entry.productId}:${entry.variantId}`}
                className="py-4 first:pt-0 last:pb-0 flex gap-4"
              >
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  <img
                    src={entry.variant.imageUrl ?? entry.product.imageUrl}
                    alt={`${entry.product.name} — ${entry.variant.name}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-medium text-slate-900 truncate">
                      {entry.product.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(entry.productId, entry.variantId)}
                      aria-label={`Remove ${entry.product.name}`}
                      className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                      style={{backgroundColor: entry.variant.finishHex}}
                    />
                    <span>{entry.variant.name}</span>
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-slate-200 rounded-md">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(entry.productId, entry.variantId, entry.quantity - 1)
                        }
                        aria-label="Decrease item quantity"
                        className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium tabular-nums text-slate-900">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(entry.productId, entry.variantId, entry.quantity + 1)
                        }
                        aria-label="Increase item quantity"
                        disabled={entry.quantity >= entry.variant.stock}
                        className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-medium text-slate-900 tabular-nums">
                      {formatCurrency(entry.lineCents, currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {resolvedItems.length > 0 && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-4">
            <form onSubmit={handlePromoSubmit} className="space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Promo code (try DEMO10)"
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700 font-mono uppercase"
                  />
                </div>
                {promoCode ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClearPromo();
                      setPromoInput('');
                      setPromoStatus(null);
                    }}
                    className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!promoInput.trim()}
                    className="px-3.5 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    Apply
                  </button>
                )}
              </div>

              {(promoCode || promoStatus) && (
                <p
                  className={`text-xs ${
                    promoEval.valid || promoStatus?.ok ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {promoCode
                    ? `${promoCode}: ${promoEval.description || promoDescription}`
                    : promoStatus?.msg}
                </p>
              )}
            </form>

            <div className="space-y-1.5 text-sm pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-medium text-slate-900 tabular-nums">
                  {formatCurrency(subtotalCents, currency)}
                </span>
              </div>

              {discountCents > 0 && (
                <div className="flex items-center justify-between text-emerald-700 text-xs font-medium">
                  <span>Discount ({promoEval.code})</span>
                  <span className="font-mono tabular-nums">
                    -{formatCurrency(discountCents, currency)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Delivery</span>
                <span>
                  {promoEval.freeShipping || remainingForFreeShipping === 0
                    ? 'Free'
                    : `${formatCurrency(9900, currency)} (Free over ${formatCurrency(150000, currency)})`}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-baseline justify-between">
                <span className="font-semibold text-slate-900">
                  {discountCents > 0 ? 'Discounted Bag Total' : 'Bag Total'}
                </span>
                <div className="flex items-baseline gap-2">
                  {discountCents > 0 && (
                    <span className="text-xs text-slate-400 line-through font-mono tabular-nums">
                      {formatCurrency(subtotalCents, currency)}
                    </span>
                  )}
                  <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(discountedSubtotalCents, currency)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3 px-4 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Proceed to Secure Checkout</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
