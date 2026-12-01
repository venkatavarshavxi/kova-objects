import {ArrowLeft, ArrowRight, CheckCircle2, PackageCheck, X} from 'lucide-react';
import {useState} from 'react';
import type {CurrencyCode, OrderReceipt, OrderTrackingStep} from '../types/store';
import {formatCurrency} from '../utils/format';
import {OrderReceiptCard} from './OrderReceiptCard';

interface OrdersDrawerProps {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  orders: OrderReceipt[];
  currency: CurrencyCode;
  onAdvanceTracking: (orderId: string) => void;
}

const TRACKING_STEPS: Array<{key: OrderTrackingStep; label: string; detail: string}> = [
  {key: 'confirmed', label: 'Order Confirmed', detail: 'Payment verified & receipt issued'},
  {key: 'packed', label: 'Packed at Studio', detail: 'Quality inspected & cushioned'},
  {key: 'shipped', label: 'In Transit', detail: 'Dispatched with insured courier'},
  {key: 'delivered', label: 'Delivered', detail: 'Handed over to recipient'},
];

function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function OrdersDrawer({
  open,
  onClose,
  onBack,
  orders,
  currency,
  onAdvanceTracking,
}: OrdersDrawerProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  if (!open) return null;

  const activeOrder = orders.find((o) => o.orderId === selectedOrderId) ?? null;
  const activeStepIdx = activeOrder
    ? TRACKING_STEPS.findIndex((s) => s.key === activeOrder.trackingStatus)
    : -1;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Order History & Live Tracking"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-lg bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl"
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
            <PackageCheck className="w-4 h-4 text-slate-900" />
            <h2 className="text-base font-semibold text-slate-900">Orders &amp; Receipts</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close orders drawer"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f7f7f5]">
          {activeOrder ? (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
              >
                &larr; All Orders
              </button>

              {/* Live Tracking Card */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>Live Delivery Tracking</span>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 capitalize">
                    {activeOrder.trackingStatus}
                  </span>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-200">
                  {TRACKING_STEPS.map((step, idx) => {
                    const reached = idx <= activeStepIdx;
                    return (
                      <div key={step.key} className="flex items-start gap-3">
                        <div
                          className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${
                            reached ? 'bg-blue-700' : 'bg-slate-300'
                          }`}
                        />
                        <div>
                          <p
                            className={`text-xs font-medium ${
                              reached ? 'text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {step.label}
                          </p>
                          <p className="text-xs text-slate-500">{step.detail}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {activeOrder.trackingStatus !== 'delivered' && (
                  <button
                    type="button"
                    onClick={() => onAdvanceTracking(activeOrder.orderId)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-900 text-xs font-medium rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Simulate Next Delivery Step</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Official Tax Invoice & Itemized Receipt with Product Photos */}
              <OrderReceiptCard
                order={activeOrder}
                currency={currency}
                compact
                showPrintButton
              />
            </div>
          ) : (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Recent Orders ({orders.length})
              </h3>
              {orders.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 border border-dashed border-slate-200 bg-white rounded-xl text-center px-4">
                  Complete a demo checkout to inspect order photos, subtotals, live delivery
                  tracking, and digital receipts here.
                </p>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => {
                    const extraItems = Math.max(0, order.items.length - 3);
                    const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);
                    return (
                      <button
                        key={order.orderId}
                        type="button"
                        onClick={() => setSelectedOrderId(order.orderId)}
                        className="w-full p-4 text-left rounded-xl border border-slate-200 hover:border-slate-400 bg-white shadow-sm transition-all cursor-pointer space-y-3"
                      >
                        {/* Order Header Row */}
                        <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                          <div>
                            <p className="text-xs font-mono font-semibold text-slate-900">
                              {order.orderId}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {formatOrderDate(order.createdAt)} &middot; {totalQty}{' '}
                              {totalQty === 1 ? 'item' : 'items'}
                            </p>
                          </div>
                          <span className="text-[11px] font-semibold text-emerald-700 capitalize">
                            {order.trackingStatus}
                          </span>
                        </div>

                        {/* Ordered Product Photos & Item Names */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5 shrink-0">
                            {order.items.slice(0, 3).map((item, idx) => (
                              <div
                                key={`${item.productId}-${item.variantId}-${idx}`}
                                className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200"
                              >
                                <img
                                  src={item.imageUrl}
                                  alt={item.productName}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                            {extraItems > 0 && (
                              <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-mono font-semibold text-slate-700">
                                +{extraItems}
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-slate-900 truncate">
                              {order.items.map((i) => i.productName).join(', ')}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {order.items
                                .map((i) => `${i.quantity}× ${i.variantName}`)
                                .join(' · ')}
                            </p>
                          </div>
                        </div>

                        {/* Subtotal, Discount, Tax & Total Breakdown */}
                        <div className="pt-3 border-t border-slate-100 space-y-1 text-[11px]">
                          <div className="flex justify-between text-slate-500">
                            <span>Subtotal</span>
                            <span className="font-mono tabular-nums text-slate-700">
                              {formatCurrency(order.amounts.subtotalCents, currency)}
                            </span>
                          </div>
                          {order.amounts.discountCents > 0 && (
                            <div className="flex justify-between text-emerald-700 font-medium">
                              <span>
                                Discount{' '}
                                {order.amounts.promoCode ? `(${order.amounts.promoCode})` : ''}
                              </span>
                              <span className="font-mono tabular-nums">
                                -{formatCurrency(order.amounts.discountCents, currency)}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between text-slate-500">
                            <span>Shipping &amp; GST (3%)</span>
                            <span className="font-mono tabular-nums text-slate-700">
                              {formatCurrency(
                                order.amounts.shippingCents + order.amounts.taxCents,
                                currency,
                              )}
                            </span>
                          </div>
                          <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-900">
                            <span>Total</span>
                            <div className="flex items-center gap-2">
                              <span className="font-mono tabular-nums">
                                {formatCurrency(order.amounts.totalCents, currency)}
                              </span>
                              <span className="text-[11px] font-medium text-blue-700">
                                Receipt &rarr;
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
